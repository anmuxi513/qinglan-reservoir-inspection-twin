-- ============================================================================
-- 平台 · 水利工程智能巡检与数字孪生平台
-- 文件：data/schema.sql
-- 数据库：MySQL 8.0+（InnoDB / utf8mb4）
-- 说明：MVP 生产化建库脚本，共 12 张业务/权限表；字段与 server（Spring Boot）
--       的 JSON 接口一一对应，映射关系见 data/README.md。
-- 警告：脚本含 DROP TABLE，仅用于开发/测试环境重建；生产执行前请删除 DROP 段或
--       改为 CREATE TABLE IF NOT EXISTS，并先备份。
-- 编码：UTF-8（无 BOM），中文注释，导入时加 --default-character-set=utf8mb4
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+08:00';
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS hydro_inspect
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
USE hydro_inspect;

-- 反向依赖顺序删除，便于重复导入
DROP TABLE IF EXISTS sys_user_role;
DROP TABLE IF EXISTS sys_role;
DROP TABLE IF EXISTS sys_user;
DROP TABLE IF EXISTS work_order;
DROP TABLE IF EXISTS alarm;
DROP TABLE IF EXISTS defect_geo3d;
DROP TABLE IF EXISTS defect;
DROP TABLE IF EXISTS ai_job;
DROP TABLE IF EXISTS image;
DROP TABLE IF EXISTS inspection_task;
DROP TABLE IF EXISTS landmark;
DROP TABLE IF EXISTS project;

-- ----------------------------------------------------------------------------
-- 1. 工程（对应 server Project）
-- ----------------------------------------------------------------------------
CREATE TABLE project (
  id              BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  code            VARCHAR(32)   NOT NULL COMMENT '工程编码，如 QLSK',
  name            VARCHAR(100)  NOT NULL COMMENT '工程名称',
  type            VARCHAR(32)   NOT NULL DEFAULT '均质土坝' COMMENT '坝型/工程类型',
  total_capacity  DECIMAL(12,4) NOT NULL DEFAULT 0 COMMENT '总库容，亿 m³（与 server/前端口径一致；docs/08 为万 m³）',
  dam_height      DECIMAL(8,2)  DEFAULT NULL COMMENT '最大坝高，m',
  dam_length      DECIMAL(8,2)  DEFAULT NULL COMMENT '坝长，m',
  normal_level    DECIMAL(9,3)  DEFAULT NULL COMMENT '正常蓄水位，m（1985 基准）',
  current_level   DECIMAL(9,3)  DEFAULT NULL COMMENT '当前库水位，m（1985 基准）',
  lon             DECIMAL(12,9) DEFAULT NULL COMMENT '工程中心经度（CGCS2000）',
  lat             DECIMAL(12,9) DEFAULT NULL COMMENT '工程中心纬度（CGCS2000）',
  origin_lon      DECIMAL(12,9) DEFAULT NULL COMMENT 'ENU 坐标原点经度（坝轴线 0+000 与坝顶交点）',
  origin_lat      DECIMAL(12,9) DEFAULT NULL COMMENT 'ENU 坐标原点纬度',
  origin_elev     DECIMAL(9,3)  DEFAULT NULL COMMENT 'ENU 坐标原点高程，m（1985）',
  status          TINYINT       NOT NULL DEFAULT 1 COMMENT '状态：1 正常 0 停用',
  create_time     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  update_time     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_project_code (code),
  KEY idx_project_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='工程';

-- ----------------------------------------------------------------------------
-- 2. 地标（对应 server Landmark）
-- ----------------------------------------------------------------------------
CREATE TABLE landmark (
  id          BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  project_id  BIGINT        NOT NULL COMMENT '所属工程',
  code        VARCHAR(32)   NOT NULL COMMENT '地标编码，如 LM-QH-DB-01',
  name        VARCHAR(100)  NOT NULL COMMENT '地标名称',
  category    VARCHAR(30)   NOT NULL COMMENT '类别：大坝/溢洪道/闸门/输水/电站/房建/水文/道路/监测',
  lon         DECIMAL(12,9) NOT NULL COMMENT '经度（CGCS2000）',
  lat         DECIMAL(12,9) NOT NULL COMMENT '纬度（CGCS2000）',
  elev        DECIMAL(9,3)  DEFAULT NULL COMMENT '高程，m（1985）',
  status      VARCHAR(20)   NOT NULL DEFAULT 'NORMAL' COMMENT '状态：NORMAL/WATCH/ALARM/OFFLINE',
  model_type  VARCHAR(20)   NOT NULL DEFAULT 'OBLIQUE' COMMENT '建模方式：BIM/OBLIQUE/POINT_CLOUD/WHITE_MODEL/SYMBOL',
  sort_no     INT           NOT NULL DEFAULT 0 COMMENT '排序',
  create_time DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_landmark_code (code),
  KEY idx_landmark_project (project_id, category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='地标';

-- ----------------------------------------------------------------------------
-- 3. 巡检任务（对应 server InspectTask）
-- ----------------------------------------------------------------------------
CREATE TABLE inspection_task (
  id           BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
  project_id   BIGINT       NOT NULL COMMENT '所属工程',
  code         VARCHAR(40)  NOT NULL COMMENT '任务编号，如 TK-2026-001',
  name         VARCHAR(120) NOT NULL COMMENT '任务名称',
  type         VARCHAR(20)  NOT NULL COMMENT '类型：日常巡检/汛前检查/汛后检查/专项检查/应急巡检',
  status       VARCHAR(20)  NOT NULL DEFAULT 'PENDING' COMMENT '状态：PENDING/RUNNING/REVIEWING/DONE',
  progress     TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '进度 0-100',
  image_count  INT          NOT NULL DEFAULT 0 COMMENT '影像数',
  defect_count INT          NOT NULL DEFAULT 0 COMMENT '病害数',
  assignee     VARCHAR(50)  DEFAULT NULL COMMENT '执行人/飞手',
  plan_date    DATE         DEFAULT NULL COMMENT '计划日期',
  create_time  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  update_time  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_task_code (code),
  KEY idx_task_project_status (project_id, status, plan_date),
  KEY idx_task_assignee (assignee, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='巡检任务';

-- ----------------------------------------------------------------------------
-- 4. 影像（对应 server InspectImage）
-- ----------------------------------------------------------------------------
CREATE TABLE image (
  id           BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
  project_id   BIGINT       NOT NULL COMMENT '所属工程',
  task_id      BIGINT       DEFAULT NULL COMMENT '来源巡检任务',
  name         VARCHAR(160) NOT NULL COMMENT '原始文件名',
  url          VARCHAR(512) NOT NULL COMMENT '访问地址（MVP 为 /uploads/...；生产为 MinIO object key/预签名）',
  status       VARCHAR(20)  NOT NULL DEFAULT 'UPLOADED' COMMENT '状态：UPLOADED/RECOGNIZED/FAILED',
  sha256       CHAR(64)     NOT NULL COMMENT '原始文件 SHA-256（工程内去重）',
  gsd_mm       DECIMAL(8,3) DEFAULT NULL COMMENT '地面分辨率，mm/px',
  camera_model VARCHAR(64)  DEFAULT NULL COMMENT '相机/载荷型号，如 M3E/P1',
  shot_time    DATETIME     DEFAULT NULL COMMENT '拍摄时间',
  quality      VARCHAR(20)  NOT NULL DEFAULT 'PASS' COMMENT '质量：PASS/BLUR/OVEREXPOSED/NO_GPS/DUPLICATE',
  create_time  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_image_sha (project_id, sha256),
  KEY idx_image_task (task_id),
  KEY idx_image_shot_time (project_id, shot_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='巡检影像元数据';

-- ----------------------------------------------------------------------------
-- 5. AI 识别任务（对应 server AiJob）
-- ----------------------------------------------------------------------------
CREATE TABLE ai_job (
  id            BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
  project_id    BIGINT       NOT NULL COMMENT '所属工程',
  task_id       BIGINT       NOT NULL COMMENT '关联巡检任务',
  status        VARCHAR(20)  NOT NULL DEFAULT 'RUNNING' COMMENT '状态：RUNNING/SUCCESS/FAILED',
  progress      TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT '进度 0-100',
  total         INT          NOT NULL DEFAULT 0 COMMENT '影像总数',
  done          INT          NOT NULL DEFAULT 0 COMMENT '已处理影像数',
  defect_count  INT          NOT NULL DEFAULT 0 COMMENT '累计病害数',
  model_version VARCHAR(40)  DEFAULT NULL COMMENT '识别模型版本，如 v0.1.0-mock',
  error_msg     VARCHAR(500) DEFAULT NULL COMMENT '失败原因',
  started_at    DATETIME     DEFAULT NULL COMMENT '开始时间',
  finished_at   DATETIME     DEFAULT NULL COMMENT '结束时间',
  create_time   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_job_task (task_id, status),
  KEY idx_job_project_time (project_id, create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='AI 识别任务';

-- ----------------------------------------------------------------------------
-- 6. 病害台账（对应 server Defect；size 内嵌字段展开为列）
-- ----------------------------------------------------------------------------
CREATE TABLE defect (
  id               BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  code             VARCHAR(40)   NOT NULL COMMENT '病害编号，如 QLSK-CR-2026-9001',
  project_id       BIGINT        NOT NULL COMMENT '所属工程',
  landmark_id      BIGINT        DEFAULT NULL COMMENT '地标主键（server landmarkPk）',
  landmark_code    VARCHAR(32)   NOT NULL COMMENT '地标编码，如 LM-QH-DB-01',
  category         VARCHAR(10)   NOT NULL COMMENT '类别：CR/SP/CS/SL/MS/JT/BI/DF',
  category_name    VARCHAR(50)   NOT NULL COMMENT '类别中文名',
  level            VARCHAR(4)    NOT NULL COMMENT '等级：Ⅰ/Ⅱ/Ⅲ/Ⅳ（与 server JSON 一致）',
  level_value      TINYINT       NOT NULL COMMENT '等级数值 1-4（便于图表与排序）',
  status           VARCHAR(20)   NOT NULL DEFAULT 'PENDING_REVIEW' COMMENT '状态：PENDING_REVIEW/TODO/PROCESSING/CLOSED',
  confidence       DECIMAL(5,4)  DEFAULT NULL COMMENT 'AI 置信度 0-1',
  part             VARCHAR(50)   DEFAULT NULL COMMENT '部位：坝顶/上游坝坡/下游坝坡/坝脚/护坡/排水设施/溢洪道/输水洞进口',
  station          VARCHAR(30)   DEFAULT NULL COMMENT '桩号，如 K0+320',
  length_mm        DECIMAL(12,3) DEFAULT NULL COMMENT '长度，mm（面状病害为 0）',
  width_mm         DECIMAL(10,3) DEFAULT NULL COMMENT '平均宽度，mm（无宽度为 0）',
  area_m2          DECIMAL(12,4) DEFAULT NULL COMMENT '面积，m²',
  found_time       DATETIME      DEFAULT NULL COMMENT '发现时间',
  image_id         BIGINT        DEFAULT NULL COMMENT '主证据影像',
  image_url        VARCHAR(512)  DEFAULT NULL COMMENT '主图地址（冗余，便于列表直出）',
  ai_advice        VARCHAR(500)  DEFAULT NULL COMMENT 'AI 处置建议',
  ai_job_id        BIGINT        DEFAULT NULL COMMENT '来源 AI 任务',
  ai_model_version VARCHAR(40)   DEFAULT NULL COMMENT '识别模型版本',
  create_time      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  update_time      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_defect_code (code),
  KEY idx_defect_landmark_status (landmark_code, status),
  KEY idx_defect_category_level (category, level, found_time),
  KEY idx_defect_image (image_id),
  KEY idx_defect_job (ai_job_id),
  KEY idx_defect_found_time (project_id, found_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='病害台账';

-- ----------------------------------------------------------------------------
-- 7. 病害三维落点（对应 server DefectGeo，与 defect 1:1）
-- ----------------------------------------------------------------------------
CREATE TABLE defect_geo3d (
  id              BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  defect_id       BIGINT        NOT NULL COMMENT '病害 ID（1:1）',
  project_id      BIGINT        NOT NULL COMMENT '所属工程',
  landmark_code   VARCHAR(32)   NOT NULL COMMENT '地标编码',
  part            VARCHAR(50)   DEFAULT NULL COMMENT '部位',
  lon             DECIMAL(12,9) NOT NULL COMMENT '经度（CGCS2000）',
  lat             DECIMAL(12,9) NOT NULL COMMENT '纬度（CGCS2000）',
  elev            DECIMAL(9,3)  NOT NULL COMMENT '高程，m（1985）',
  enu_x           DECIMAL(12,4) NOT NULL DEFAULT 0 COMMENT '工程局部坐标 E，m',
  enu_y           DECIMAL(12,4) NOT NULL DEFAULT 0 COMMENT '工程局部坐标 N，m',
  enu_z           DECIMAL(12,4) NOT NULL DEFAULT 0 COMMENT '工程局部坐标 U，m',
  normal_x        DECIMAL(8,4)  NOT NULL DEFAULT 0 COMMENT '法向 nx',
  normal_y        DECIMAL(8,4)  NOT NULL DEFAULT 0 COMMENT '法向 ny',
  normal_z        DECIMAL(8,4)  NOT NULL DEFAULT 1 COMMENT '法向 nz',
  decal_width     DECIMAL(8,4)  DEFAULT NULL COMMENT '贴花宽，m',
  decal_height    DECIMAL(8,4)  DEFAULT NULL COMMENT '贴花高，m',
  decal_rotation  DECIMAL(8,3)  DEFAULT NULL COMMENT '贴花旋转角，度',
  locator_method  VARCHAR(20)   NOT NULL DEFAULT 'MOCK' COMMENT '落点方法：RAY_MESH/ORTHO_DSM/GCP/MANUAL/MOCK',
  accuracy_class  VARCHAR(20)   NOT NULL DEFAULT 'B' COMMENT '精度等级：A 精查/B 面域/C 估算/D 待定位（docs/06 8.8）',
  model_version   VARCHAR(32)   DEFAULT NULL COMMENT '场景模型版本',
  create_time     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  update_time     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_geo_defect (defect_id),
  KEY idx_geo_landmark (landmark_code),
  KEY idx_geo_model_version (model_version)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='病害三维落点';

-- ----------------------------------------------------------------------------
-- 8. 告警（对应 server Alarm）
-- ----------------------------------------------------------------------------
CREATE TABLE alarm (
  id          BIGINT        NOT NULL AUTO_INCREMENT COMMENT '主键',
  project_id  BIGINT        NOT NULL COMMENT '所属工程',
  level       VARCHAR(10)   NOT NULL COMMENT '等级：BLUE/YELLOW/ORANGE/RED',
  level_name  VARCHAR(10)   NOT NULL COMMENT '等级中文：蓝/黄/橙/红',
  title       VARCHAR(200)  NOT NULL COMMENT '告警标题',
  content     VARCHAR(1000) DEFAULT NULL COMMENT '告警内容',
  alarm_time  DATETIME      NOT NULL COMMENT '告警时间（server JSON 字段 time）',
  status      VARCHAR(10)   NOT NULL DEFAULT 'ACTIVE' COMMENT '状态：ACTIVE/ACKED',
  status_name VARCHAR(10)   NOT NULL DEFAULT '未确认' COMMENT '状态中文：未确认/已确认',
  sensor      VARCHAR(100)  DEFAULT NULL COMMENT '关联测点/设备',
  create_time DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  KEY idx_alarm_project_time (project_id, alarm_time),
  KEY idx_alarm_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='监测告警';

-- ----------------------------------------------------------------------------
-- 9. 工单（对应 server WorkOrder）
-- ----------------------------------------------------------------------------
CREATE TABLE work_order (
  id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
  project_id  BIGINT       NOT NULL COMMENT '所属工程',
  code        VARCHAR(40)  NOT NULL COMMENT '工单号，如 WO-QLSK-2026-0801',
  defect_id   BIGINT       DEFAULT NULL COMMENT '关联病害 ID',
  defect_code VARCHAR(40)  DEFAULT NULL COMMENT '关联病害编号（冗余）',
  category    VARCHAR(10)  DEFAULT NULL COMMENT '病害类别（冗余）',
  level       VARCHAR(4)   DEFAULT NULL COMMENT '病害等级（冗余）',
  assignee    VARCHAR(50)  DEFAULT NULL COMMENT '处置人',
  deadline    DATE         DEFAULT NULL COMMENT '处置时限',
  status      VARCHAR(20)  NOT NULL DEFAULT 'PENDING' COMMENT '状态：PENDING/PROCESSING/DONE',
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_order_code (code),
  KEY idx_order_defect (defect_id),
  KEY idx_order_status (status, deadline)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='工单';

-- ----------------------------------------------------------------------------
-- 10. 用户（对应 server User；MVP 明文密码仅演示，生产改 BCrypt）
-- ----------------------------------------------------------------------------
CREATE TABLE sys_user (
  id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
  username    VARCHAR(50)  NOT NULL COMMENT '登录账号',
  password    VARCHAR(100) NOT NULL COMMENT '密码（MVP 明文演示；生产 BCrypt，禁止入库明文）',
  name        VARCHAR(50)  NOT NULL COMMENT '姓名',
  role_code   VARCHAR(32)  NOT NULL COMMENT '角色编码：SUPER_ADMIN/PROJECT_ADMIN/INSPECTOR/DUTY_DISPATCHER/UNIT_LEADER/READONLY_EXPERT',
  role_name   VARCHAR(50)  NOT NULL COMMENT '角色中文名',
  dept        VARCHAR(50)  DEFAULT NULL COMMENT '部门',
  status      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1 启用 0 停用',
  last_login  DATETIME     DEFAULT NULL COMMENT '最后登录时间',
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_username (username),
  KEY idx_user_role (role_code),
  KEY idx_user_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='平台用户';

-- ----------------------------------------------------------------------------
-- 11. 角色
-- ----------------------------------------------------------------------------
CREATE TABLE sys_role (
  id          BIGINT       NOT NULL AUTO_INCREMENT COMMENT '主键',
  code        VARCHAR(32)  NOT NULL COMMENT '角色编码',
  name        VARCHAR(50)  NOT NULL COMMENT '角色名称',
  sort_no     INT          NOT NULL DEFAULT 0 COMMENT '排序',
  status      TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1 启用 0 停用',
  remark      VARCHAR(200) DEFAULT NULL COMMENT '说明',
  create_time DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_role_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='角色';

-- ----------------------------------------------------------------------------
-- 12. 用户-角色关联
-- ----------------------------------------------------------------------------
CREATE TABLE sys_user_role (
  id          BIGINT   NOT NULL AUTO_INCREMENT COMMENT '主键',
  user_id     BIGINT   NOT NULL COMMENT '用户 ID',
  role_id     BIGINT   NOT NULL COMMENT '角色 ID',
  create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_role (user_id, role_id),
  KEY idx_ur_role (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户角色关联';

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- 导入后自检（期望值）：project 1、landmark 12、inspection_task 3、image 5、
-- defect 8、defect_geo3d 8、alarm 3、work_order 2、sys_user 6、sys_role 6、
-- sys_user_role 6、ai_job 0。详见 data/README.md 第 5 节。
-- ============================================================================
