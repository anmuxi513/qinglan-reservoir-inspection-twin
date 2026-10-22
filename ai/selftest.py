#!/usr/bin/env python3
"""AI 推理服务自测（零第三方依赖，仅标准库 urllib）。

覆盖：
1. GET /health 结构固定；
2. GET /v1/models 返回激活模型与版本列表；
3. POST /v1/infer 返回 1-3 条病害，字段/范围符合契约；
4. 相同入参两次调用结果完全一致（确定性）；
5. 缺参返回 code=40001。

用法：
    python ai/selftest.py
    python ai/selftest.py http://127.0.0.1:8101
退出码 0 = 全部通过。
"""
from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request

BASE = sys.argv[1].rstrip("/") if len(sys.argv) > 1 else "http://127.0.0.1:8100"

RESULTS = []


def call(method: str, path: str, body: dict | None = None):
    payload = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
    request = urllib.request.Request(
        BASE + path,
        data=payload,
        method=method,
        headers={"Content-Type": "application/json; charset=utf-8"},
    )
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            return response.status, json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        return exc.code, json.loads(exc.read().decode("utf-8"))


def check(name: str, condition: bool, detail: str = "") -> None:
    RESULTS.append(condition)
    line = ("[OK] " if condition else "[FAIL] ") + name
    if detail:
        line += " | " + detail
    print(line)


def main() -> int:
    print("测试目标:", BASE)

    status, health = call("GET", "/health")
    check("GET /health 返回 200", status == 200, "status=" + str(status))
    check(
        "GET /health 结构固定",
        health == {"status": "UP", "service": "hydro-ai", "version": "0.1.0"},
        json.dumps(health, ensure_ascii=False),
    )

    status, models = call("GET", "/v1/models")
    check("GET /v1/models 返回 200 且 code=0", status == 200 and models.get("code") == 0)
    data = models.get("data") or {}
    model_list = data.get("models") or []
    check("模型列表非空且含 active", bool(data.get("active")) and len(model_list) > 0,
          "active=" + str(data.get("active")) + ", count=" + str(len(model_list)))
    check("激活模型 loaded=true", any(m.get("version") == data.get("active") and m.get("loaded") for m in model_list))

    body = {"taskId": "TK-2026-001", "imageId": "3001", "imageUrl": "/uploads/sample_crack.svg"}
    status1, first = call("POST", "/v1/infer", body)
    status2, second = call("POST", "/v1/infer", body)
    check("POST /v1/infer 返回 200", status1 == 200, "status=" + str(status1))
    check("统一响应 code=0 / msg=success", first.get("code") == 0 and first.get("msg") == "success")
    first_data = first.get("data") or {}
    second_data = second.get("data") or {}
    check("两次调用结果完全一致（确定性）",
          status1 == status2 and first_data.get("defects") == second_data.get("defects"))

    defects = first_data.get("defects") or []
    check("病害数量 1-3 条", 1 <= len(defects) <= 3, "count=" + str(len(defects)))
    check("返回 detector 元数据", first_data.get("detector") in {"mock", "opencv-cv"},
          "detector=" + str(first_data.get("detector")) + ", imageWidth=" + str(first_data.get("imageWidth")))
    categories = {"CR", "SP", "CS", "SL", "MS", "JT", "BI"}
    all_ok = True
    for index, defect in enumerate(defects):
        prefix = "defect[" + str(index) + "]"
        confidence = defect.get("confidence", 0)
        bbox = defect.get("bbox") or []
        size = defect.get("size") or {}
        geo = defect.get("geo") or {}
        normal = geo.get("normal") or []
        decal = geo.get("decal") or {}
        ok = (
            defect.get("category") in categories
            and defect.get("level") in {"Ⅰ", "Ⅱ", "Ⅲ", "Ⅳ"}
            and 0.72 <= confidence <= 0.97
            and len(bbox) == 4
            and defect.get("part")
            and str(defect.get("station", "")).startswith("K0+")
            and {"lengthMm", "widthMm", "areaM2"} <= set(size)
            and {"lon", "lat", "elev"} <= set(geo)
            and len(geo.get("enu") or []) == 3
            and len(normal) == 3
            and {"width", "height", "rotation"} <= set(decal)
        )
        all_ok = all_ok and ok
        check(prefix + " 字段/范围符合契约", bool(ok), json.dumps(defect, ensure_ascii=False)[:160])
    check("全部病害字段合法", all_ok)

    status3, invalid = call("POST", "/v1/infer", {"taskId": "T1", "imageId": "I1"})
    check("缺 imageUrl 返回 code=40001", invalid.get("code") == 40001,
          "http=" + str(status3) + ", code=" + str(invalid.get("code")))

    passed = sum(1 for item in RESULTS if item)
    print("")
    print("结果: {}/{} 项通过".format(passed, len(RESULTS)))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    sys.exit(main())
