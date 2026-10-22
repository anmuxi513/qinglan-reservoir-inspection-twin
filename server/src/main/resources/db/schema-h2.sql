-- ============================================================================
-- H2 数据库建表脚本（MODE=MySQL，默认 profile）
-- 对应 server 内存模型；与 schema-mysql.sql / data/schema.sql 表与列名对齐。
-- 说明：H2 不支持的 MySQL 语法（ENGINE/COMMENT/UNSIGNED/ON UPDATE）已简化；
--       索引使用独立 CREATE INDEX IF NOT EXISTS，可重复执行。
-- ============================================================================

CREATE TABLE IF NOT EXISTS project (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  code            VARCHAR(32)   NOT NULL,
  name            VARCHAR(100)  NOT NULL,
  type            VARCHAR(32)   NOT NULL DEFAULT '均质土坝',
  total_capacity  DECIMAL(12,4) NOT NULL DEFAULT 0,
  dam_height      DECIMAL(8,2),
  dam_length      DECIMAL(8,2),
  normal_level    DECIMAL(9,3),
  current_level   DECIMAL(9,3),
  lon             DECIMAL(12,9),
  lat             DECIMAL(12,9),
  origin_lon      DECIMAL(12,9),
  origin_lat      DECIMAL(12,9),
  origin_elev     DECIMAL(9,3),
  status          TINYINT       NOT NULL DEFAULT 1,
  create_time     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  update_time     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_project_code ON project(code);

CREATE TABLE IF NOT EXISTS landmark (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  project_id  BIGINT        NOT NULL,
  code        VARCHAR(32)   NOT NULL,
  name        VARCHAR(100)  NOT NULL,
  category    VARCHAR(30)   NOT NULL,
  lon         DECIMAL(12,9) NOT NULL,
  lat         DECIMAL(12,9) NOT NULL,
  elev        DECIMAL(9,3),
  status      VARCHAR(20)   NOT NULL DEFAULT 'NORMAL',
  model_type  VARCHAR(20)   NOT NULL DEFAULT 'OBLIQUE',
  sort_no     INT           NOT NULL DEFAULT 0,
  create_time TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_landmark_code ON landmark(code);
CREATE INDEX IF NOT EXISTS idx_landmark_project ON landmark(project_id, category);

CREATE TABLE IF NOT EXISTS inspection_task (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  project_id   BIGINT        NOT NULL,
  code         VARCHAR(40)   NOT NULL,
  name         VARCHAR(120)  NOT NULL,
  type         VARCHAR(20)   NOT NULL,
  status       VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
  progress     INT           NOT NULL DEFAULT 0,
  image_count  INT           NOT NULL DEFAULT 0,
  defect_count INT           NOT NULL DEFAULT 0,
  assignee     VARCHAR(50),
  plan_date    DATE,
  create_time  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  update_time  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_task_code ON inspection_task(code);
CREATE INDEX IF NOT EXISTS idx_task_project_status ON inspection_task(project_id, status, plan_date);

CREATE TABLE IF NOT EXISTS image (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  project_id   BIGINT        NOT NULL,
  task_id      BIGINT,
  name         VARCHAR(160)  NOT NULL,
  url          VARCHAR(512)  NOT NULL,
  status       VARCHAR(20)   NOT NULL DEFAULT 'UPLOADED',
  sha256       CHAR(64)      NOT NULL,
  gsd_mm       DECIMAL(8,3),
  camera_model VARCHAR(64),
  shot_time    TIMESTAMP,
  quality      VARCHAR(20)   NOT NULL DEFAULT 'PASS',
  create_time  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_image_sha ON image(project_id, sha256);
CREATE INDEX IF NOT EXISTS idx_image_task ON image(task_id);

CREATE TABLE IF NOT EXISTS ai_job (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  project_id    BIGINT        NOT NULL,
  task_id       BIGINT        NOT NULL,
  status        VARCHAR(20)   NOT NULL DEFAULT 'RUNNING',
  progress      INT           NOT NULL DEFAULT 0,
  total         INT           NOT NULL DEFAULT 0,
  done          INT           NOT NULL DEFAULT 0,
  defect_count  INT           NOT NULL DEFAULT 0,
  model_version VARCHAR(40),
  error_msg     VARCHAR(500),
  started_at    TIMESTAMP,
  finished_at   TIMESTAMP,
  create_time   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_job_task ON ai_job(task_id, status);

CREATE TABLE IF NOT EXISTS defect (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  code             VARCHAR(40)   NOT NULL,
  project_id       BIGINT        NOT NULL,
  landmark_id      BIGINT,
  landmark_code    VARCHAR(32)   NOT NULL,
  category         VARCHAR(10)   NOT NULL,
  category_name    VARCHAR(50)   NOT NULL,
  level            VARCHAR(4)    NOT NULL,
  level_value      INT           NOT NULL,
  status           VARCHAR(20)   NOT NULL DEFAULT 'PENDING_REVIEW',
  confidence       DECIMAL(5,4),
  part             VARCHAR(50),
  station          VARCHAR(30),
  length_mm        DECIMAL(12,3) NOT NULL DEFAULT 0,
  width_mm         DECIMAL(10,3) NOT NULL DEFAULT 0,
  area_m2          DECIMAL(12,4) NOT NULL DEFAULT 0,
  found_time       TIMESTAMP,
  image_id         BIGINT,
  image_url        VARCHAR(512),
  ai_advice        VARCHAR(500),
  ai_job_id        BIGINT,
  ai_model_version VARCHAR(40),
  create_time      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  update_time      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_defect_code ON defect(code);
CREATE INDEX IF NOT EXISTS idx_defect_landmark_status ON defect(landmark_code, status);
CREATE INDEX IF NOT EXISTS idx_defect_category_level ON defect(category, level, found_time);
CREATE INDEX IF NOT EXISTS idx_defect_image ON defect(image_id);

CREATE TABLE IF NOT EXISTS defect_geo3d (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  defect_id      BIGINT        NOT NULL,
  project_id     BIGINT        NOT NULL,
  landmark_code  VARCHAR(32)   NOT NULL,
  part           VARCHAR(50),
  lon            DECIMAL(12,9) NOT NULL,
  lat            DECIMAL(12,9) NOT NULL,
  elev           DECIMAL(9,3)  NOT NULL,
  enu_x          DECIMAL(12,4) NOT NULL DEFAULT 0,
  enu_y          DECIMAL(12,4) NOT NULL DEFAULT 0,
  enu_z          DECIMAL(12,4) NOT NULL DEFAULT 0,
  normal_x       DECIMAL(8,4)  NOT NULL DEFAULT 0,
  normal_y       DECIMAL(8,4)  NOT NULL DEFAULT 0,
  normal_z       DECIMAL(8,4)  NOT NULL DEFAULT 1,
  decal_width    DECIMAL(8,4),
  decal_height   DECIMAL(8,4),
  decal_rotation DECIMAL(8,3),
  locator_method VARCHAR(20)   NOT NULL DEFAULT 'MOCK',
  accuracy_class VARCHAR(20)   NOT NULL DEFAULT 'B',
  model_version  VARCHAR(32),
  create_time    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  update_time    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_geo_defect ON defect_geo3d(defect_id);

CREATE TABLE IF NOT EXISTS alarm (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  project_id  BIGINT        NOT NULL,
  level       VARCHAR(10)   NOT NULL,
  level_name  VARCHAR(10)   NOT NULL,
  title       VARCHAR(200)  NOT NULL,
  content     VARCHAR(1000),
  alarm_time  TIMESTAMP     NOT NULL,
  status      VARCHAR(10)   NOT NULL DEFAULT 'ACTIVE',
  status_name VARCHAR(10)   NOT NULL DEFAULT '未确认',
  sensor      VARCHAR(100),
  create_time TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_alarm_project_time ON alarm(project_id, alarm_time);
CREATE INDEX IF NOT EXISTS idx_alarm_status ON alarm(status);

CREATE TABLE IF NOT EXISTS work_order (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  project_id  BIGINT       NOT NULL,
  code        VARCHAR(40)  NOT NULL,
  defect_id   BIGINT,
  defect_code VARCHAR(40),
  category    VARCHAR(10),
  level       VARCHAR(4),
  assignee    VARCHAR(50),
  deadline    DATE,
  status      VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
  create_time TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_order_code ON work_order(code);
CREATE INDEX IF NOT EXISTS idx_order_defect ON work_order(defect_id);
CREATE INDEX IF NOT EXISTS idx_order_status ON work_order(status, deadline);

CREATE TABLE IF NOT EXISTS sys_user (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  username    VARCHAR(50)  NOT NULL,
  password    VARCHAR(100) NOT NULL,
  name        VARCHAR(50)  NOT NULL,
  role_code   VARCHAR(32)  NOT NULL,
  role_name   VARCHAR(50)  NOT NULL,
  dept        VARCHAR(50),
  status      TINYINT      NOT NULL DEFAULT 1,
  last_login  TIMESTAMP,
  create_time TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_user_username ON sys_user(username);
CREATE INDEX IF NOT EXISTS idx_user_role ON sys_user(role_code);
CREATE INDEX IF NOT EXISTS idx_user_status ON sys_user(status);

CREATE TABLE IF NOT EXISTS sys_role (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  code        VARCHAR(32)  NOT NULL,
  name        VARCHAR(50)  NOT NULL,
  sort_no     INT          NOT NULL DEFAULT 0,
  status      TINYINT      NOT NULL DEFAULT 1,
  remark      VARCHAR(200),
  create_time TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_role_code ON sys_role(code);

CREATE TABLE IF NOT EXISTS sys_user_role (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT NOT NULL,
  role_id     BIGINT NOT NULL,
  create_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS uk_user_role ON sys_user_role(user_id, role_id);
