# 平台 · 数据库模块（data/）

> MySQL 8 建库脚本与演示种子数据。MVP 阶段 server 使用内存数据（ConcurrentHashMap），本模块是**生产切换 MySQL 的建库基线与数据契约**；种子数据与 server 完全对齐，可直接用于联调、演示与验收回归。

## 1 文件与职责

| 文件 | 说明 |
| --- | --- |
| `schema.sql` | MySQL 8 建库脚本：12 张表，含主键、唯一键、普通索引、中文注释、`ENGINE=InnoDB` / `utf8mb4` |
| `seed.sql` | 演示种子数据：青岚水库 1 座、地标 12 个、巡检任务 3 个、影像 5 张、病害 8 条、三维落点 8 条、告警 3 条、工单 2 个、用户 6 个、角色 6 个 |
| `check_sql.py` | SQL 静态自检（无需 MySQL）：编码/BOM、引号括号、分号、必需表、种子行数 |
| `README.md` | 本文：导入方式、与 server 模型映射、生产切换步骤、差异说明 |

## 2 快速导入

### 2.1 前置条件

- MySQL **8.0+**（InnoDB、`utf8mb4`、`utf8mb4_0900_ai_ci`）
- 账号具备 `CREATE DATABASE / CREATE TABLE / INSERT` 权限
- 客户端字符集 `utf8mb4`（否则中文注释与数据会乱码）
- 端口/账号按现场环境替换，以下示例用 `127.0.0.1:3306 root`

### 2.2 命令行导入（推荐 PowerShell 用 cmd 重定向，避免 PS 管道加 BOM）

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检

# 1) 建库建表（含 DROP，仅开发/测试环境）
cmd /c "mysql -h 127.0.0.1 -P 3306 -u root -p --default-character-set=utf8mb4 < data\schema.sql"

# 2) 导入种子数据
cmd /c "mysql -h 127.0.0.1 -P 3306 -u root -p --default-character-set=utf8mb4 < data\seed.sql"

# 3) 校验
mysql -h 127.0.0.1 -P 3306 -u root -p --default-character-set=utf8mb4 -e "USE hydro_inspect; SHOW TABLES;"
```

Linux/macOS：

```bash
mysql -h 127.0.0.1 -P 3306 -u root -p --default-character-set=utf8mb4 < data/schema.sql
mysql -h 127.0.0.1 -P 3306 -u root -p --default-character-set=utf8mb4 < data/seed.sql
```

### 2.3 Docker 导入（无本地 MySQL 时）

```powershell
docker run -d --name hydro-mysql -p 3306:3306 -e MYSQL_ROOT_PASSWORD=hydro123 -e MYSQL_DATABASE=hydro_inspect mysql:8.0 --character-set-server=utf8mb4 --collation-server=utf8mb4_0900_ai_ci

Start-Sleep -Seconds 8
cmd /c "docker exec -i hydro-mysql mysql -uroot -phydro123 --default-character-set=utf8mb4 < data\schema.sql"
cmd /c "docker exec -i hydro-mysql mysql -uroot -phydro123 --default-character-set=utf8mb4 < data\seed.sql"
docker exec -it hydro-mysql mysql -uroot -phydro123 -e "USE hydro_inspect; SELECT COUNT(*) AS defect_total FROM defect;"
```

> 注意：不要用 PowerShell 的 `Get-Content | docker exec` 管道直接喂 SQL，Windows PowerShell 5.1 可能带 BOM 或改编码；用 `cmd /c "... < file"` 或 `mysql --default-character-set=utf8mb4` 更可靠。

## 3 数据模型与 server 映射

### 3.1 表清单

| # | 表 | 中文 | 对应 server 对象 | 说明 |
| --- | --- | --- | --- | --- |
| 1 | project | 工程 | Project | 工程参数与 ENU 基准 |
| 2 | landmark | 地标 | Landmark | 12 个地标与模型类型 |
| 3 | inspection_task | 巡检任务 | InspectTask | 任务状态/进度/统计 |
| 4 | image | 影像元数据 | InspectImage | 文件地址、哈希、GSD |
| 5 | ai_job | AI 识别任务 | AiJob | 进度、总数、病害数 |
| 6 | defect | 病害台账 | Defect | 类别/等级/量化/建议 |
| 7 | defect_geo3d | 三维落点 | DefectGeo | ENU/经纬高/法向/贴花 |
| 8 | alarm | 监测告警 | Alarm | 蓝/黄/橙/红四级 |
| 9 | work_order | 工单 | WorkOrder | 病害处置闭环 |
| 10 | sys_user | 用户 | User | 6 个演示账号 |
| 11 | sys_role | 角色 | role/roleName | 6 个角色 |
| 12 | sys_user_role | 用户角色关联 | — | 一人一角色（MVP） |

### 3.2 JSON 字段 → 表字段映射

**project**：`totalCapacity → total_capacity`、`damHeight → dam_height`、`damLength → dam_length`、`normalLevel → normal_level`、`currentLevel → current_level`；`lon/lat` 为工程中心，`origin_lon/origin_lat/origin_elev` 为 ENU 原点（坝轴线 0+000 与坝顶交点）。

**landmark**：`id/code/name/category/lon/lat/elev/status/modelType` → 同名列（`modelType → model_type`）。

**inspection_task**：`code/name/type/status/progress/imageCount/defectCount/assignee/planDate/createTime` → 同名列。

**image**：`taskId → task_id`、`name/url/status` 同名列；生产建议把 `url` 换成 MinIO `object_key` + 预签名访问（docs/08）。

**ai_job**：`taskId → task_id`、`defectCount → defect_count`、`modelVersion → model_version`、其余同名列。

**defect**：`code/category/categoryName/level/levelValue/status/confidence/part/station/foundTime/imageId/imageUrl/landmarkId/landmarkCode/aiAdvice` → 同名列；`size.lengthMm/widthMm/areaM2 → length_mm/width_mm/area_m2`。
- `level` 存罗马数字（Ⅰ/Ⅱ/Ⅲ/Ⅳ），与 server JSON 一致；`level_value` 存 1-4，供图表与排序；docs/08 的 `level tinyint` 对应 `level_value`，切换时二选一或双列并存。

**defect_geo3d**：`defectId → defect_id`（唯一，1:1）、`enu[0..2] → enu_x/enu_y/enu_z`、`normal[0..2] → normal_x/normal_y/normal_z`、`decal.width/height/rotation → decal_width/decal_height/decal_rotation`、`locatorMethod/accuracyClass/modelVersion` → 同名列（snake_case）。

**alarm**：`time → alarm_time`（`time` 是类型名，避免歧义）、`statusName → status_name`、其余同名列。

**work_order**：`code/defectId/defectCode/category/level/assignee/deadline/status/createTime` → 同名列（`deadline` 用 DATE）。

**sys_user**：`username/password/name/dept/status/lastLogin` → 同名列；`role → role_code`、`roleName → role_name`；角色的权威来源是 `sys_user_role + sys_role`，`role_code/role_name` 为 MVP 冗余列（便于单表查询），生产以关联表为准。

### 3.3 关系与约束

- 逻辑关系：`project 1-N landmark / inspection_task / image / alarm / work_order`；`inspection_task 1-N image`；`image 1-N defect`；`defect 1-1 defect_geo3d`；`defect 1-N work_order`；`sys_user N-N sys_role（sys_user_role）`。
- **不建外键**（与 docs/08 一致）：由应用层保证一致性，便于分库、归档与批量导入；如甲方要求强约束，可在外键列建唯一/普通索引后补 `FOREIGN KEY`。
- 主键统一 `BIGINT AUTO_INCREMENT`；编码类字段（project.code、landmark.code、defect.code、work_order.code）建唯一键。
- 所有表 `utf8mb4 / utf8mb4_0900_ai_ci`，支持中文、罗马数字与 emoji 级字符；时间字段使用 `DATETIME`（无时区），统一按 Asia/Shanghai 存储（与 server JSON 字符串一致）。

## 4 种子数据清单

| 表 | 行数 | ID 范围 / 说明 |
| --- | --- | --- |
| project | 1 | id=1，QLSK 青岚水库 |
| landmark | 12 | 101-112，主坝/副坝/溢洪道/闸门/输水洞进出口/电站/管理房/水文站/量水堰/坝顶道路/监测设施 |
| inspection_task | 3 | 201-203，汛后检查 DONE、日常巡检 REVIEWING、溢洪道专项 PENDING |
| image | 5 | 3001-3005，示例 SVG 影像 |
| ai_job | 0 | server 运行时生成，seed 不预置 |
| defect | 8 | 9001-9008，CR/SP/CS/SL/MS/JT/BI/DF 各 1 条 |
| defect_geo3d | 8 | 1-8，与 defect 9001-9008 一一对应 |
| alarm | 3 | 701 橙（ACTIVE）、702 黄（ACTIVE）、703 蓝（ACKED） |
| work_order | 2 | 801 PROCESSING、802 PENDING |
| sys_user | 6 | 1001-1006，admin/manager/inspector/duty/leader/expert |
| sys_role | 6 | 1-6，SUPER_ADMIN…READONLY_EXPERT |
| sys_user_role | 6 | 一人一角色 |

## 5 导入后校验

```sql
USE hydro_inspect;

SELECT 'project' AS table_name, COUNT(*) AS rows_count FROM project
UNION ALL SELECT 'landmark', COUNT(*) FROM landmark
UNION ALL SELECT 'inspection_task', COUNT(*) FROM inspection_task
UNION ALL SELECT 'image', COUNT(*) FROM image
UNION ALL SELECT 'ai_job', COUNT(*) FROM ai_job
UNION ALL SELECT 'defect', COUNT(*) FROM defect
UNION ALL SELECT 'defect_geo3d', COUNT(*) FROM defect_geo3d
UNION ALL SELECT 'alarm', COUNT(*) FROM alarm
UNION ALL SELECT 'work_order', COUNT(*) FROM work_order
UNION ALL SELECT 'sys_user', COUNT(*) FROM sys_user
UNION ALL SELECT 'sys_role', COUNT(*) FROM sys_role
UNION ALL SELECT 'sys_user_role', COUNT(*) FROM sys_user_role;

-- 与 server dashboard 对齐：defectTotal=8、pendingReview=3、taskTotal=3、alarmUnread=2
SELECT COUNT(*) AS defect_total,
       SUM(status = 'PENDING_REVIEW') AS pending_review
FROM defect;
SELECT COUNT(*) AS task_total FROM inspection_task;
SELECT COUNT(*) AS alarm_total, SUM(status = 'ACTIVE') AS alarm_unread FROM alarm;

-- 落点完整性：应为 0（每条病害都有落点）
SELECT COUNT(*) AS missing_geo
FROM defect d LEFT JOIN defect_geo3d g ON g.defect_id = d.id
WHERE g.id IS NULL;

-- 编码重复检查：应为 0
SELECT COUNT(*) AS dup_landmark FROM (SELECT code FROM landmark GROUP BY code HAVING COUNT(*) > 1) t;
```

期望：`project=1 / landmark=12 / inspection_task=3 / image=5 / ai_job=0 / defect=8 / defect_geo3d=8 / alarm=3 / work_order=2 / sys_user=6 / sys_role=6 / sys_user_role=6`；dashboard 口径 `8 / 3 / 3 / 3 / 2`。

## 6 生产切换 MySQL 步骤

1. **准备实例**：MySQL 8.0+（建议 8C/32G、SSD、主从或每日备份），初始化字符集 `utf8mb4`，时区 `+08:00`，创建业务账号（只授予业务库 DML 权限，DDL 走运维账号）。
2. **建库**：执行 `schema.sql`（生产去掉 `DROP TABLE` 段）；基线只导入 project/landmark/sys_role/sys_user/sys_user_role 等主数据，**不导入演示病害/告警/工单**。
3. **依赖改造**：server `pom.xml` 增加 `mybatis-plus-boot-starter`（或 spring-boot-starter-jdbc）+ 连接池 HikariCP；驱动 `mysql-connector-j`。
4. **数据源**：`application.yml` 配置 datasource（`jdbc:mysql://127.0.0.1:3306/hydro_inspect?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai&useSSL=false`），账号密码走环境变量/配置中心，不入库仓。
5. **实体与 Mapper**：按表建 `@TableName` 实体（字段与第 3.2 节映射），Mapper 继承 `BaseMapper`；开启 `map-underscore-to-camel-case: true`；复杂统计用 XML 或 `QueryWrapper`。
6. **Repository 替换**：把 `DataStore` 的 9 个 Map 访问改为 Repository 接口；建议定义 `StorageService` 接口，提供 `memory` / `mysql` 两个实现，用 `app.storage` 配置切换，先双写/只读灰度，保留 1 个版本回退能力。
7. **ID 与事务**：保留现有种子 ID（AUTO_INCREMENT 从 1000/3001/9001 等之后继续），接口 bigint 不变；写操作加 `@Transactional`，病害复核/工单状态变更加乐观锁 `version`（可按需新增列）。
8. **迁移与切换**：内存快照导出 → 按 project→landmark→inspection_task→image→ai_job→defect→defect_geo3d→alarm→work_order 顺序导入 → 停写窗口内切开关 → 跑 `server/selftest.ps1` 与 `contracttest.ps1` → 观察 1 天后回收内存实现。
9. **回滚**：开关切回 `memory`，保留 MySQL 数据；若已写入新数据，按 ID 回灌内存或接受短时双轨。
10. **安全与运维**：密码改 BCrypt（`password` 列扩到 100 已预留）；最小权限、慢查询日志、备份恢复演练（每半年）、审计日志表（按 docs/08 §3.2 追加 sys_operate_log）。

## 7 与 server / docs 08 的差异说明（必须知悉）

| # | 差异 | 原因 | 建议 |
| --- | --- | --- | --- |
| 1 | `project.total_capacity` 单位为**亿 m³**（1.28） | server/前端与 PRD 均按亿 m³ 展示 | docs/08 为万 m³；生产若按 docs/08 建库，导入时 ×10000 并同步改 API 单位 |
| 2 | `defect.level` 存罗马数字 + `level_value` 数值 | server JSON 直接输出罗马数字 | docs/08 用 tinyint；两者通过 `level_value` 对齐，无需改前端 |
| 3 | `sys_user.password` 为 MVP 明文 | server 内存版即明文演示 | 生产必须 BCrypt；seed 仅限本地演示，禁止用于公网/生产 |
| 4 | 不建外键 | 与 docs/08 一致，便于归档/分库 | 需要强约束时再补 FK |
| 5 | work_order 801/802 的 `defect_id=3002/3004`、冗余字段为空 | 与 server 内存种子逐字段一致（server 种子历史值） | server 修复为 9002/9004 后，执行 `UPDATE work_order SET defect_id=..., defect_code=... WHERE id IN (801,802)` |
| 6 | defect 9006/9007 的 `image_id=3006/3007` 在 image 表无对应行 | 与 server 内存种子一致（server 中对应影像不存在，imageUrl 走兜底） | 生产建议置 NULL 或补录真实影像；不影响 API 字段结构 |
| 7 | ai_job 无种子 | server 运行时才产生识别任务 | 联调时调用 recognize 后自然产生 |
| 8 | 时间按 Asia/Shanghai 本地时间存 DATETIME | server JSON 为本地时间字符串 | docs/08 建议 UTC；生产可改 `DATETIME(3)`+UTC 并在 API 层转换 |
| 9 | 本模块 12 张表，docs/08 规划 24 张 | MVP 只覆盖当前接口所需 | part/model_asset/defect_review/monitor_point/sys_operate_log 等按 docs/08 在二期补齐 |

## 8 SQL 自检脚本

无需 MySQL，直接用 Python 做静态检查（编码/BOM、括号与引号闭合、语句分号、必需表、种子行数）：

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检
python data\check_sql.py
# [OK] data/schema.sql: 12 张表, 30 条语句, 括号/引号闭合
# [OK] data/seed.sql: 11 张表有种子, 行数符合预期（project=1, landmark=12, ...）
# [OK] 全部检查通过
```

脚本退出码 0 表示通过，非 0 会打印具体错误（缺表、括号不配平、seed 行数不符等）。

## 9 已知限制与安全

- 种子数据为**虚构演示例题**（青岚水库），不含真实工程敏感信息；对外演示可整包使用。
- 生产环境禁止保留 `admin/admin123` 等演示口令；上线前强制改密并删除演示账号。
- schema 含 `DROP TABLE`，生产执行前务必删除该段并备份；建议用 Flyway/Liquibase 管理版本（V1__schema.sql、V2__seed.sql）。
- 大表（image/defect/defect_geo3d）按时间或工程分区、冷数据归档；查询必带 project_id/时间范围。
- 数据库连接使用专用账号，禁止 root；开启慢查询与审计；备份保留 ≥30 天并做恢复演练。

## 10 变更记录

| 版本 | 日期 | 内容 |
| --- | --- | --- |
| 1.0 | 2026-10-21 | 首版：12 张表 DDL + 与 server 对齐的 seed + 映射/切换/差异说明 + SQL 自检脚本 |
