#!/usr/bin/env python3
"""SQL 静态自检（不依赖 MySQL）。

检查项：
1. 文件存在、UTF-8 可解码、无 BOM；
2. 引号/括号闭合、语句以分号结束（按 MySQL 语法做静态扫描）；
3. schema.sql 必需表齐全，且每张表为 InnoDB + utf8mb4 + 含 COMMENT；
4. seed.sql 每张表的 INSERT 行数与预期一致（与 server 内存种子对齐）；
5. 关键字段存在性（project.total_capacity、defect.level_value、defect_geo3d.defect_id）。

用法：
    python data/check_sql.py
退出码 0 = 全部通过；非 0 = 存在错误（逐条打印）。
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

try:  # Windows 控制台默认 GBK，强制 UTF-8 输出，避免中文乱码
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
except Exception:  # pragma: no cover - 老版本 Python/重定向场景忽略
    pass

BASE = Path(__file__).resolve().parent
SCHEMA_PATH = BASE / "schema.sql"
SEED_PATH = BASE / "seed.sql"

REQUIRED_TABLES = [
    "project", "landmark", "inspection_task", "image", "ai_job",
    "defect", "defect_geo3d", "alarm", "work_order",
    "sys_user", "sys_role", "sys_user_role",
]

EXPECTED_ROWS = {
    "project": 1,
    "landmark": 12,
    "inspection_task": 3,
    "image": 5,
    "ai_job": 0,
    "defect": 8,
    "defect_geo3d": 8,
    "alarm": 3,
    "work_order": 2,
    "sys_user": 6,
    "sys_role": 6,
    "sys_user_role": 6,
}

ALLOWED_STATEMENTS = (
    "SET", "CREATE", "DROP", "USE", "INSERT", "TRUNCATE",
    "UPDATE", "DELETE", "ALTER", "SELECT",
)

ERRORS = []


def fail(message: str) -> None:
    ERRORS.append(message)


def read_text(path: Path) -> str:
    if not path.exists():
        fail("缺少文件：" + path.name)
        return ""
    raw = path.read_bytes()
    if raw.startswith(b"\xef\xbb\xbf"):
        fail(path.name + " 含 UTF-8 BOM，请保存为无 BOM 的 UTF-8")
    try:
        return raw.decode("utf-8")
    except UnicodeDecodeError as exc:
        fail(path.name + " 不是合法 UTF-8：" + str(exc))
        return ""


def strip_comments(sql: str) -> str:
    """移除 -- 行注释与 /* */ 块注释，保留字符串内的内容。"""
    out = []
    i, n = 0, len(sql)
    state = None
    while i < n:
        ch = sql[i]
        if state is not None:
            out.append(ch)
            if ch == "\\" and i + 1 < n:
                out.append(sql[i + 1])
                i += 2
                continue
            if ch == state:
                state = None
            i += 1
            continue
        if ch in ("'", '"'):
            state = ch
            out.append(ch)
            i += 1
            continue
        if ch == "-" and i + 1 < n and sql[i + 1] == "-":
            j = sql.find("\n", i)
            i = n if j < 0 else j
            out.append("\n")
            continue
        if ch == "/" and i + 1 < n and sql[i + 1] == "*":
            j = sql.find("*/", i + 2)
            i = n if j < 0 else j + 2
            out.append(" ")
            continue
        out.append(ch)
        i += 1
    if state is not None:
        fail("存在未闭合的字符串引号")
    return "".join(out)


def split_statements(sql: str) -> list:
    statements = []
    buf = []
    state = None
    i, n = 0, len(sql)
    while i < n:
        ch = sql[i]
        if state is not None:
            buf.append(ch)
            if ch == "\\" and i + 1 < n:
                buf.append(sql[i + 1])
                i += 2
                continue
            if ch == state:
                state = None
            i += 1
            continue
        if ch in ("'", '"'):
            state = ch
            buf.append(ch)
            i += 1
            continue
        if ch == ";":
            text = "".join(buf).strip()
            if text:
                statements.append(text)
            buf = []
            i += 1
            continue
        buf.append(ch)
        i += 1
    tail = "".join(buf).strip()
    if tail:
        fail("最后一条语句缺少分号：" + tail[:60])
    if state is not None:
        fail("存在未闭合的字符串引号")
    return statements


def check_balance(statements: list) -> None:
    for index, statement in enumerate(statements, start=1):
        depth = 0
        state = None
        for ch in statement:
            if state is not None:
                if ch == state:
                    state = None
                continue
            if ch in ("'", '"'):
                state = ch
            elif ch == "(":
                depth += 1
            elif ch == ")":
                depth -= 1
                if depth < 0:
                    fail("第 {} 条语句括号提前闭合：{}".format(index, statement[:60]))
                    break
        if depth != 0:
            fail("第 {} 条语句括号不配平（depth={}）：{}".format(index, depth, statement[:60]))


def check_statement_keywords(statements: list, file_name: str) -> None:
    for index, statement in enumerate(statements, start=1):
        head = statement.lstrip().split(None, 1)[0].upper() if statement.strip() else ""
        if head not in ALLOWED_STATEMENTS:
            fail("{} 第 {} 条语句以未知关键字开头：{}".format(file_name, index, head))


def parse_create_tables(sql: str) -> dict:
    """返回 {表名: 建表语句全文}。"""
    tables = {}
    pattern = re.compile(
        r"CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z_]\w*)(.*?)(?=CREATE\s+TABLE|\Z)",
        re.IGNORECASE | re.DOTALL,
    )
    for match in pattern.finditer(sql):
        tables[match.group(1).lower()] = "CREATE TABLE " + match.group(1) + match.group(2)
    return tables


def check_schema() -> None:
    sql = read_text(SCHEMA_PATH)
    if not sql:
        return
    cleaned = strip_comments(sql)
    statements = split_statements(cleaned)
    check_balance(statements)
    check_statement_keywords(statements, SCHEMA_PATH.name)

    tables = parse_create_tables(cleaned)
    missing = [name for name in REQUIRED_TABLES if name not in tables]
    if missing:
        fail("schema.sql 缺少表：" + ", ".join(missing))

    for name in REQUIRED_TABLES:
        if name not in tables:
            continue
        body = tables[name]
        if "ENGINE=InnoDB" not in body.replace(" ", ""):
            fail("{} 未使用 InnoDB".format(name))
        if "utf8mb4" not in body:
            fail("{} 未声明 utf8mb4".format(name))
        if "COMMENT='" not in body and 'COMMENT="' not in body:
            fail("{} 缺少表注释 COMMENT".format(name))
        if "PRIMARY KEY" not in body:
            fail("{} 缺少主键".format(name))

    # 关键字段抽查（防止字段名与 server 契约漂移）
    required_columns = {
        "project": ["total_capacity", "origin_lon", "origin_lat", "origin_elev"],
        "landmark": ["code", "model_type", "status"],
        "inspection_task": ["code", "status", "progress", "image_count", "defect_count"],
        "image": ["sha256", "url", "gsd_mm"],
        "ai_job": ["task_id", "defect_count", "model_version"],
        "defect": ["level", "level_value", "length_mm", "width_mm", "area_m2", "landmark_code"],
        "defect_geo3d": ["defect_id", "enu_x", "enu_y", "enu_z", "normal_x", "decal_width"],
        "alarm": ["level", "status_name", "alarm_time"],
        "work_order": ["defect_id", "defect_code", "deadline"],
        "sys_user": ["username", "role_code", "role_name"],
        "sys_role": ["code", "name"],
        "sys_user_role": ["user_id", "role_id"],
    }
    for table, columns in required_columns.items():
        body = tables.get(table, "")
        for column in columns:
            if column not in body:
                fail("{} 缺少字段 {}".format(table, column))

    print("[OK] {}: {} 张表, {} 条语句, 括号/引号闭合, InnoDB/utf8mb4/COMMENT 齐全".format(
        SCHEMA_PATH.name, len(tables), len(statements)))


def count_insert_rows(values_sql: str) -> int:
    """统计 VALUES 之后的顶层元组数量（忽略字符串内括号）。"""
    count = 0
    depth = 0
    state = None
    i, n = 0, len(values_sql)
    while i < n:
        ch = values_sql[i]
        if state is not None:
            if ch == "\\" and i + 1 < n:
                i += 2
                continue
            if ch == state:
                state = None
            i += 1
            continue
        if ch in ("'", '"'):
            state = ch
        elif ch == "(":
            if depth == 0:
                count += 1
            depth += 1
        elif ch == ")":
            depth -= 1
        i += 1
    if depth != 0:
        fail("INSERT 值列表括号不配平")
    return count


def check_seed() -> None:
    sql = read_text(SEED_PATH)
    if not sql:
        return
    cleaned = strip_comments(sql)
    statements = split_statements(cleaned)
    check_balance(statements)
    check_statement_keywords(statements, SEED_PATH.name)

    rows = {}
    pattern = re.compile(
        r"INSERT\s+INTO\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*VALUES\s*(.*)",
        re.IGNORECASE | re.DOTALL,
    )
    for statement in statements:
        match = pattern.match(statement.strip())
        if not match:
            continue
        table = match.group(1).lower()
        rows[table] = rows.get(table, 0) + count_insert_rows(match.group(3))
        columns = [item.strip() for item in match.group(2).split(",") if item.strip()]
        if len(columns) < 2:
            fail("{} 的 INSERT 列数异常".format(table))

    for table, expect in EXPECTED_ROWS.items():
        actual = rows.get(table, 0)
        if actual != expect:
            fail("种子行数不符：{} 期望 {} 行，实际 {} 行".format(table, expect, actual))

    seeded = {name: rows.get(name, 0) for name in REQUIRED_TABLES}
    print("[OK] {}: {} 张表有种子, 行数符合预期（{}）".format(
        SEED_PATH.name,
        sum(1 for value in seeded.values() if value > 0),
        ", ".join("{}={}".format(name, seeded[name]) for name in REQUIRED_TABLES),
    ))


def main() -> int:
    check_schema()
    check_seed()
    if ERRORS:
        print("[FAIL] 共 {} 项问题：".format(len(ERRORS)))
        for message in ERRORS:
            print("  - " + message)
        return 1
    print("[OK] 全部检查通过")
    return 0


if __name__ == "__main__":
    sys.exit(main())
