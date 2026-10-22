# 平台 · AI 推理服务（ai/）

> FastAPI + uvicorn，默认端口 **8100**。v0.2.0 起接入 **OpenCV 真实图像检测**（黑帽+自适应阈值+Canny+轮廓），真实 JPG/PNG 输出 CR/SP/CS 候选；SVG/下载失败/非位图自动回退确定性 mock。接口契约与训练模型一致，替换检测内核不改 server/前端。

## 1 定位与边界

| 维度 | 说明 |
| --- | --- |
| 职责 | 接收影像 URL，输出病害类别、等级、置信度、检测框、部位、桩号、量化尺寸与三维落点参数 |
| 当前检测器 | **opencv-cv**：OpenCV 传统 CV，真实位图生效 |
| 兜底 | **mock**：SVG/下载失败/非位图/OpenCV 不可用时按 SHA-256 确定性生成 1-3 条 |
| 上游 | server（Spring Boot）按影像调用；或前端联调直连 |
| 下游 | server 病害台账 / 复核工作台 / 三维孪生（Cesium + Three.js） |
| 非目标 | 不替代 YOLOv8-seg 训练模型精度；不做影像存储；不做任务编排 |
| 关联文档 | docs/06 7/8/9 章、docs/08 接口契约、docs/02/04 精度口径 |

## 2 目录结构

```text
ai/
├─ main.py                 # FastAPI 入口：/health、/v1/models、/v1/infer、CORS、异常处理
├─ app/
│  ├─ schemas.py           # Pydantic 契约（含 detector/耗时元数据）
│  ├─ geo.py               # 青岚水库 ENU 与经纬高、部位/桩号换算
│  ├─ cv_detector.py       # 真实图像检测：拉图 → OpenCV 管线 → 分类/量化 → geo
│  └─ model_service.py     # 模型注册表、CV 编排、mock 兜底、真实模型接入点
├─ make_test_images.py     # 生成裂缝/空白/渗水三张测试 JPG
├─ test_cv.py              # 真实图像检测集成测试
├─ selftest.py             # 接口契约/确定性自测（零第三方依赖）
├─ start-ai.ps1            # Windows 一键启动（-Detached/-Port/-Reload）
├─ requirements.txt
├─ samples/                # crack_test.jpg / blank_test.jpg / seepage_test.jpg
└─ README.md
```

## 3 快速启动

环境：Python 3.10+（已在 3.12.10 验证）；依赖 fastapi / uvicorn / pydantic / opencv-python-headless / numpy / pillow / requests；无需 GPU。

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检\ai
python -m pip install -r requirements.txt
.\start-ai.ps1 -Detached       # 后台启动并轮询 /health；前台启动去掉 -Detached
```

手动：`python -m uvicorn main:app --host 127.0.0.1 --port 8100`（或 `python main.py`）。
说明：`start-ai.ps1` 为 UTF-8 带 BOM（Windows PowerShell 5.1 解析中文脚本必需）。

## 4 接口

### 4.1 GET /health

```json
{ "status": "UP", "service": "hydro-ai", "version": "0.1.0" }
```

### 4.2 GET /v1/models

返回激活检测器与版本列表（CV=ACTIVE、mock=FALLBACK、训练模型=PLANNED）：`data.active` 默认 `v0.2.0-opencv-cv`，`loaded` 表示进程内可用。

### 4.3 POST /v1/infer

请求：`{ "taskId": "TK-2026-001", "imageId": "3001", "imageUrl": "/uploads/sample_crack.jpg" }`
- `imageUrl` 支持 http/https；相对路径自动补全 `AI_SERVER_BASE_URL`（默认 `http://127.0.0.1:8080`）；本地文件路径仅测试便利。
- 超大图缩放检测，bbox 按原图坐标返回。

响应示例（1280×960 裂缝图，实测）：

```json
{
  "code": 0,
  "msg": "success",
  "data": {
    "defects": [{
      "category": "CR", "level": "Ⅱ", "confidence": 0.97,
      "bbox": [58.0, 177.0, 1164.0, 586.0],
      "part": "上游坝坡", "station": "K0+260",
      "size": {"lengthMm": 1622.9, "widthMm": 7.43, "areaM2": 0.0121},
      "geo": {"lon": 118.64127, "lat": 30.213866, "elev": 117.83,
              "enu": [0.0, 0.63, -15.37], "normal": [0.0, -0.87, 0.5],
              "decal": {"width": 2.4, "height": 0.4, "rotation": 123.0}},
      "aiAdvice": "传统CV检出线状裂缝（宽度估算7.43mm），建议现场用标定板复核宽度后处置"
    }],
    "detector": "opencv-cv", "inferenceMs": 109.5,
    "imageWidth": 1280, "imageHeight": 960, "imageFormat": "jpeg",
    "fetchMs": 24.0, "resolvedUrl": "C:/.../ai/samples/crack_test.jpg",
    "modelVersion": "v0.2.0-opencv-cv"
  }
}
```

字段：category（CR/SP/CS；训练模型覆盖 8 类）、level（Ⅰ-Ⅳ）、confidence（0-1）、bbox[x,y,w,h]、part/station、size（未标定，仅参考）、geo（经纬高/ENU/法向/贴花）、`detector`（opencv-cv/mock）、`inferenceMs`/`fetchMs`、`imageWidth`/`imageHeight`、`modelVersion`。
错误码：0 成功；40001 参数校验（HTTP 200）；50301 模型未加载（503）；50000 内部错误（500）。

## 5 真实图像检测（OpenCV）

### 5.1 链路

```text
imageUrl → requests 拉取（2s 连接/6s 读取，≤48MB）或本地读取
→ cv2.imdecode（JPG/PNG/BMP/WebP/TIFF）
→ 灰度 → CLAHE → 高斯(5×5)
→ 黑帽形态学(15×15) → 自适应阈值(31×31, C=-5)
→ 形态学闭(3×3, 2 次) → Canny(50/150) → 轮廓 + Otsu 深色区域补充
→ 面积/长宽比/细长度/填充率过滤 → minAreaRect 取主轴与角度
→ 分类：细长/低填充率 → CR；深色块 → SP；其余 → CS
→ 置信度（对比度/面积/连续性）→ 最多 3 条（IoU 去重）
→ 像素中心映射到青岚水库 ENU/经纬高/部位/桩号/贴花
```

### 5.2 分类与置信度

| 类别 | 判定 | 置信度构成 |
| --- | --- | --- |
| CR 裂缝 | 长宽比 ≥4，或填充率 ≤0.22 且主轴 ≥60px；填充率 ≤0.65 | 0.58 + 对比度 0.18 + 面积 0.12 + 连续性 0.10 |
| SP 渗漏 | 内部暗于周边 ≥10 灰度、长宽比 <3.5、面积达标 | 0.55 + 暗区对比 0.25 + 面积 0.10 + 连续性 0.05 |
| CS 剥落 | 其余有效轮廓（对比度 <11 丢弃） | 0.50 + 对比度 0.18 + 面积 0.12 + 连续性 0.08 |

过滤：最小面积 `max(120, 0.025%×W×H)`（1280×960 约 307px）；最大 12%；短边 ≥1.2px；对比度 <7 丢弃；空白场景通常 0 条。

### 5.3 尺寸与限制

- GSD 优先 `AI_CV_GSD_MM`；否则按 `AI_CV_COVERAGE_M`（默认 3m 横向覆盖）反算 `gsd=3000/W`。
- 裂缝长度 = 主轴 × gsd × 0.55；平均带宽 =（轮廓面积/主轴）× gsd × 0.30；面积 = 长×宽。
- **未使用标定板、未做相机标定**：尺寸仅作分级参考，不进入 docs/04 精度验收；正式量化须按 docs/06 7.4 在 GSD ≤1mm、标定板同框、垂直坡面条件下执行。
- 传统 CV 对光照/阴影/接缝敏感，低对比度细裂缝召回有限，是可运行基线而非验收模型。

### 5.4 回退规则

SVG/非位图（imdecode=None）、下载失败/超时/HTTP≠200、空文件/超 48MB、OpenCV 不可用、检测异常 → 自动回退 mock，响应标记 `detector:"mock"`，不影响服务可用性。

## 6 确定性 mock 规则

种子 = SHA-256(taskId | imageId | imageUrl | `v0.1.0-mock`) 前 8 字节；同输入跨进程稳定；每张 1-3 条、类别不重复、等级按类别取合理候选、置信度 0.72-0.97；aiAdvice 标注 `detector=mock`；mock 不得用于验收/定级。

## 7 与 server 接入

server `AiService` 已支持远程 AI（task-22）：

1. AiService 内 `@Value` 默认改为 `true`；`application.yml` 的环境变量默认当前为 false，可覆盖（部署置 true 或由配置负责人调整）。
2. 每张影像调用 `POST {ai.remote.base-url}/v1/infer`，body `{taskId, imageId, imageUrl}`；相对 imageUrl 由 server 补全为 `app.self-base-url`（默认 `http://localhost:8080`）。
3. 连接 1.5s / 读 4s；异常/超时回退本地 mock 并打 `WARN [ai.remote] ... fallback`。
4. 返回 `data.defects` 直接映射 server `Defect` + `DefectGeo`；detector/耗时字段 server 忽略。

**实测（2026-10-21）**：以 `AI_REMOTE_ENABLED=true` 启动临时 server 8082 对 task 201 识别——3 张 SVG 回退远程 mock（advice=`mock 演示结果`，证明非本地 mock）；上传 crack_test.jpg 后落库 `CR 0.97`（advice=`传统CV检出线状裂缝`，证明远程 OpenCV 贯通）；两次 job 均 SUCCESS。

## 8 真实训练模型接入点

替换 `app/model_service.py::infer()` 的 CV 分支，保持返回结构不变：

| 步骤 | 实现建议 |
| --- | --- |
| 加载 | `AI_MODEL_PATH`：YOLOv8-seg（.pt/TensorRT engine）、RT-DETR、SAM 2、类别表、模型卡 |
| 预处理 | 解码 → 去畸变 → 1024/640 切片（20% 重叠）→ 归一化 |
| 检测/分割 | YOLOv8-seg 主 / RT-DETR 备 + WBF；高置信目标 SAM 2 精修 |
| 量化 | 掩膜骨架化 + 标定板像素当量 + 坡面法向倾角修正（docs/06 7.4） |
| 落点 | 像素→射线→3D Tiles 求交 / 正射+DSM 反算（docs/06 第 8 章） |
| 灰度 | 模型卡 + 10%→50%→100%，异常 30 分钟内回滚 |
| 性能 | 4K P95 ≤2s、1000 张 ≤10min（4×L4）；一期 ≤3s/≤15min（3 卡） |

## 9 环境变量

| 变量 | 默认 | 说明 |
| --- | --- | --- |
| AI_HOST / AI_PORT | 127.0.0.1 / 8100 | 监听地址/端口 |
| AI_LOG_LEVEL | INFO | 日志级别 |
| AI_CV_ENABLED | true | 是否启用 OpenCV 真实检测 |
| AI_SERVER_BASE_URL | http://127.0.0.1:8080 | 相对 imageUrl 补全基地址 |
| AI_CV_GSD_MM | 空 | 像素当量 mm/px；空则按覆盖率反算 |
| AI_CV_COVERAGE_M | 3.0 | 影像横向覆盖米数 |
| AI_MODEL_PATH / AI_DEVICE | 空 / cuda:0 | 训练模型路径与设备 |
| AI_CORS_ORIGINS | 5173/8080 | 允许跨域来源 |

## 10 自测记录

```powershell
cd C:\Users\cc\Desktop\CC\水利智能巡检
python ai\selftest.py        # 13/13 通过
python ai\make_test_images.py
python ai\test_cv.py         # 10/10 通过
```

| 用例 | 结果（2026-10-21 实测） |
| --- | --- |
| health | `{"status":"UP","service":"hydro-ai","version":"0.1.0"}` |
| models | active=`v0.2.0-opencv-cv`，5 个版本 |
| 裂缝 JPG（curl） | detector=opencv-cv、1 条 CR/Ⅱ/0.97、size 1622.9×7.43mm |
| 空白 JPG（curl） | detector=opencv-cv、0 条 |
| 渗水 JPG（curl） | 2 条：CR 0.94 + SP 0.94 |
| SVG | 回退 detector=mock、1-3 条、确定性 |
| 缺 imageUrl | code=40001（HTTP 200） |
| 与 server 远程 AI | 8082 实例：SVG→远程 mock、JPG→远程 OpenCV CR 0.97，job SUCCESS |

## 11 已知限制

1. 传统 CV ≠ 训练模型：低对比度裂缝、复杂纹理、阴影误报仍敏感，不能等同于 docs/02/04 验收指标，生产需替换 YOLOv8-seg/RT-DETR。
2. 尺寸未标定：lengthMm/widthMm/areaM2 为像素当量经验折算，不进入精度验收。
3. 可见光 SP 仅线索，需热红外/渗压/现场印证。
4. CPU 性能：1280×960 约 110-200ms；4K 未专项压测。
5. `detector:"mock"` 表示未跑真实 CV，不得当真实识别结果使用。

## 12 变更记录

| 版本 | 日期 | 内容 |
| --- | --- | --- |
| 0.2.0 | 2026-10-21 | 接入 OpenCV 真实图像检测（CR/SP/CS、最多 3 条）；响应增加 detector/耗时/图像尺寸；新增 geo 模块、测试图与 test_cv；server 远程 AI 联调通过 |
| 0.1.0 | 2026-10-21 | FastAPI 服务、健康检查、模型列表、确定性 mock、启动脚本与文档 |
