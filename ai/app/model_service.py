"""模型注册、OpenCV 检测编排与确定性 mock 兜底。

两条推理路径：
1) **opencv-cv**（默认）：imageUrl 拉取真实 JPG/PNG → OpenCV 传统 CV 检测
   （黑帽+自适应阈值+Canny+轮廓）→ 0-3 条 CR/SP/CS；结果随图片内容变化；
2) **mock**（兜底）：SVG/下载失败/非位图/OpenCV 不可用时，按
   SHA-256(taskId|imageId|imageUrl|modelVersion) 确定性生成 1-3 条病害，
   保证前端联调、截图回归稳定。

返回结构始终与 server Defect/DefectGeo 兼容；额外返回 detector / inferenceMs /
imageWidth / imageHeight / modelVersion 便于排查"是否真的跑了 CV"。
真实 YOLOv8-seg / RT-DETR / SAM 2 的接入点见 load_model() 与 infer() 注释。
"""
from __future__ import annotations

import hashlib
import logging
import os
import random
import time
from typing import Any, Dict, List, Optional

from .geo import (
    BASE_LAT,
    BASE_ELEV,
    BASE_LON,
    METERS_PER_DEG_LAT,
    METERS_PER_DEG_LON,
    NORMALS_BY_PART,
    enu_to_lonlat,
)

logger = logging.getLogger("hydro.ai.model")

SERVICE_NAME = "hydro-ai"
SERVICE_VERSION = "0.1.0"

MOCK_MODEL_VERSION = "v0.1.0-mock"
CV_MODEL_VERSION = "v0.2.0-opencv-cv"
DEFAULT_SERVER_BASE = "http://127.0.0.1:8080"

# 虚拟 4K 影像尺寸：mock 阶段没有真实解码，bbox 在该坐标系内生成
VIRTUAL_IMAGE_WIDTH = 4096
VIRTUAL_IMAGE_HEIGHT = 3072

CATEGORIES: List[str] = ["CR", "SP", "CS", "SL", "MS", "JT", "BI"]
CATEGORY_NAMES: Dict[str, str] = {
    "CR": "裂缝",
    "SP": "渗漏/渗水",
    "CS": "剥落/露筋",
    "SL": "护坡塌陷/冲沟",
    "MS": "金属结构锈蚀",
    "JT": "止水失效",
    "BI": "生物侵害",
    "DF": "形变位移",
}

# 类别 → 等级候选（沿 docs/02 的严重程度经验；mock 不必精确）
LEVELS_BY_CATEGORY: Dict[str, tuple] = {
    "SP": ("Ⅰ", "Ⅱ"),
    "CR": ("Ⅱ", "Ⅲ"),
    "SL": ("Ⅱ", "Ⅲ"),
    "CS": ("Ⅲ", "Ⅳ"),
    "MS": ("Ⅲ", "Ⅳ"),
    "JT": ("Ⅲ",),
    "BI": ("Ⅳ",),
}

# 类别 → 部位候选
PARTS_BY_CATEGORY: Dict[str, List[str]] = {
    "CR": ["坝顶", "上游坝坡", "下游坝坡", "坝脚"],
    "SP": ["下游坝坡", "坝脚", "排水设施"],
    "CS": ["溢洪道"],
    "SL": ["上游坝坡", "下游坝坡", "护坡"],
    "MS": ["溢洪道"],
    "JT": ["输水洞进口"],
    "BI": ["坝脚", "护坡"],
}

# 类别 → 贴花默认宽度（m），高度统一 0.4m（server 同口径）
DECAL_WIDTH_BY_CATEGORY: Dict[str, float] = {
    "CR": 2.4, "SP": 4.0, "SL": 5.0, "CS": 1.2, "MS": 0.8, "JT": 1.4, "BI": 5.0,
}


def _seed(*parts: Any) -> int:
    """生成稳定随机种子：同一输入跨进程、跨重启结果一致。"""
    raw = "|".join(str(p) for p in parts).encode("utf-8")
    return int.from_bytes(hashlib.sha256(raw).digest()[:8], "big")


class ModelNotLoadedError(RuntimeError):
    """模型未加载时调用推理。"""


class HydroAIModel:
    """单例推理服务：OpenCV 真实检测 + 确定性 mock 兜底。"""

    def __init__(self) -> None:
        self.loaded = False
        self.mock_version = MOCK_MODEL_VERSION
        self.cv_version = CV_MODEL_VERSION
        # 兼容旧代码：self.version 作为 mock 种子版本
        self.version = MOCK_MODEL_VERSION
        self.model_path = os.getenv("AI_MODEL_PATH", "").strip()
        self.device = os.getenv("AI_DEVICE", "cuda:0")
        self.server_base = os.getenv("AI_SERVER_BASE_URL", DEFAULT_SERVER_BASE).rstrip("/")
        self.cv_enabled = os.getenv("AI_CV_ENABLED", "true").strip().lower() not in {"0", "false", "no", "off"}
        self.active_version = self.cv_version if self.cv_enabled else self.mock_version
        self.mode = "opencv-cv" if self.cv_enabled else "mock"
        self.registry: List[Dict[str, Any]] = [
            {
                "name": "drone-defect-cv",
                "version": self.cv_version,
                "task": "DETECT",
                "framework": "OpenCV 4.x (classical CV: blackhat + adaptive threshold + Canny)",
                "engine": "CPU",
                "status": "ACTIVE" if self.cv_enabled else "UNAVAILABLE",
                "loaded": False,
                "description": "真实 JPG/PNG 传统 CV 检测：输出 CR/SP/CS 候选；非训练模型，不用于验收指标",
                "metrics": {
                    "detector": "opencv-cv",
                    "classes": ["CR", "SP", "CS"],
                    "maxDefects": 3,
                    "note": "传统 CV 基线，精度不等同于 docs/02/04 的 YOLOv8-seg 验收口径",
                },
                "createdAt": "2026-10-21",
            },
            {
                "name": "drone-defect-mock",
                "version": self.mock_version,
                "task": "DETECT",
                "framework": "deterministic mock (SHA-256 seeded)",
                "engine": "python-random",
                "status": "FALLBACK",
                "loaded": False,
                "description": "SVG/下载失败/OpenCV 不可用时兜底：按输入哈希确定性生成 1-3 条病害",
                "metrics": {"note": "仅联调与演示；mock 结果不得用于验收"},
                "createdAt": "2026-10-21",
            },
            {
                "name": "drone-defect-seg",
                "version": "v1.0.0-yolov8seg",
                "task": "DETECT_SEG",
                "framework": "PyTorch 2.x + Ultralytics YOLOv8-seg",
                "engine": "TensorRT FP16",
                "status": "PLANNED",
                "loaded": False,
                "description": "一期目标模型：8 类视觉病害实例分割，4K 切片推理；指标见 docs/02、04",
                "metrics": {
                    "map50": 0.90,
                    "recallCrack": 0.90,
                    "recallSeepage": 0.85,
                    "inputSize": 1280,
                    "latencyP95Ms": 2000,
                },
                "createdAt": "2026-11-01",
            },
            {
                "name": "damage-rtdetr",
                "version": "v0.9.0-rtdetr",
                "task": "DETECT",
                "framework": "PyTorch + RT-DETR-L",
                "engine": "TensorRT FP16",
                "status": "PLANNED",
                "loaded": False,
                "description": "备选/集成模型：复杂背景与难例子集，检测结果做 WBF 融合",
                "metrics": {"map50": 0.89, "inputSize": 1280},
                "createdAt": "2026-11-15",
            },
            {
                "name": "crack-sam2-refine",
                "version": "v0.1.0-sam2",
                "task": "SEGMENT",
                "framework": "PyTorch + SAM 2",
                "engine": "ONNX Runtime",
                "status": "PLANNED",
                "loaded": False,
                "description": "裂缝/剥落掩膜精修与宽度量化，仅高置信目标启用",
                "metrics": {"note": "辅助分割，不单独计入验收指标"},
                "createdAt": "2026-11-15",
            },
        ]

    # ------------------------------------------------------------------ 加载/卸载
    def load_model(self) -> None:
        """加载模型。真实接入点（生产实现步骤）：

        1. 读取模型仓库配置（MinIO/本地目录）：AI_MODEL_PATH 指向模型根目录；
        2. 反序列化权重与引擎：
             from ultralytics import YOLO
             self.detector = YOLO(os.path.join(self.model_path, "yolov8s-seg.pt")).to(self.device)
             或 TensorRT：self.detector = TRTEngine(os.path.join(self.model_path, "yolov8s-seg.fp16.engine"))
           RT-DETR：torch.jit.load / ONNXRuntime Session；SAM 2：sam2.build_sam.build_sam2(...)
        3. warmup：用一张 1280x1280 黑图跑 3 次，锁定显存与首帧抖动；
        4. 校验：模型版本、输入尺寸、类别表、训练数据快照哈希与模型卡一致，不一致拒绝加载；
        5. 注册到 self.registry 并将 status 置 ACTIVE、loaded=True。
        当前实现：加载 OpenCV 传统 CV 检测器（无需 GPU），并保留 mock 兜底。
        """
        if self.model_path:
            exists = os.path.isdir(self.model_path) or os.path.isfile(self.model_path)
            if not exists:
                logger.warning("AI_MODEL_PATH 不存在：%s，继续使用 OpenCV/mock 模式", self.model_path)
            else:
                logger.warning(
                    "检测到 AI_MODEL_PATH=%s；当前版本使用 OpenCV 传统 CV + mock 兜底，"
                    "训练模型接入见 load_model() 注释",
                    self.model_path,
                )
        if self.cv_enabled:
            try:
                import cv2  # noqa: F401 - 仅探测可用性
                import numpy  # noqa: F401
                logger.info("OpenCV 可用：%s", getattr(cv2, "__version__", "?"))
            except Exception as exc:  # noqa: BLE001
                self.cv_enabled = False
                self.mode = "mock"
                self.active_version = self.mock_version
                self.registry[0]["status"] = "UNAVAILABLE"
                self.registry[1]["status"] = "ACTIVE"
                logger.warning("OpenCV/numpy 不可用，回退 mock：%s", exc)
        self.loaded = True
        for item in self.registry:
            if item["version"] == self.cv_version:
                item["loaded"] = bool(self.cv_enabled)
            elif item["version"] == self.mock_version:
                item["loaded"] = True
        logger.info(
            "模型加载完成 service=%s version=%s mode=%s serverBase=%s",
            SERVICE_NAME, self.active_version, "opencv-cv" if self.cv_enabled else "mock", self.server_base,
        )

    def unload_model(self) -> None:
        self.loaded = False
        for item in self.registry:
            item["loaded"] = False
        logger.info("模型已卸载 service=%s", SERVICE_NAME)

    # ------------------------------------------------------------------ 查询
    def list_models(self) -> Dict[str, Any]:
        """返回模型版本列表（用于前端/运维展示与灰度选择）。"""
        models: List[Dict[str, Any]] = []
        for item in self.registry:
            copy = dict(item)
            copy["loaded"] = bool(item["loaded"] and self.loaded)
            models.append(copy)
        return {"active": self.active_version, "models": models}

    # ------------------------------------------------------------------ 推理
    def infer(self, task_id: str, image_id: str, image_url: str) -> Dict[str, Any]:
        """推理入口：优先 OpenCV 真实检测，失败回退确定性 mock。

        返回 {"defects": [...], "detector": "opencv-cv"|"mock", "inferenceMs": ...,
              "imageWidth":..., "imageHeight":..., "imageFormat":..., "modelVersion":...}
        真实 YOLOv8-seg 接入时替换 _detect_with_trained_model()，返回结构保持不变。
        """
        if not self.loaded:
            raise ModelNotLoadedError("模型未加载，请等待 /health 就绪或检查启动日志")

        started = time.perf_counter()
        if self.cv_enabled:
            try:
                from .cv_detector import detect_from_url

                result = detect_from_url(image_url, server_base=self.server_base)
                meta = result.get("meta") or {}
                if result.get("ok"):
                    return {
                        "defects": result.get("defects", []),
                        "detector": "opencv-cv",
                        "inferenceMs": round((time.perf_counter() - started) * 1000.0, 1),
                        "imageWidth": int(meta.get("imageWidth", 0)),
                        "imageHeight": int(meta.get("imageHeight", 0)),
                        "imageFormat": meta.get("imageFormat"),
                        "fetchMs": meta.get("fetchMs", 0.0),
                        "resolvedUrl": meta.get("resolvedUrl"),
                        "modelVersion": self.cv_version,
                    }
                logger.info("OpenCV 读取失败，回退 mock：%s", meta.get("error"))
            except Exception as exc:  # noqa: BLE001 - CV 异常不得影响服务可用性
                logger.warning("OpenCV 检测异常，回退 mock：%s", exc)

        defects = self._mock_infer(task_id, image_id, image_url)
        return {
            "defects": defects,
            "detector": "mock",
            "inferenceMs": round((time.perf_counter() - started) * 1000.0, 1),
            "imageWidth": 0,
            "imageHeight": 0,
            "imageFormat": None,
            "fetchMs": 0.0,
            "resolvedUrl": None,
            "modelVersion": self.mock_version,
        }

    # ------------------------------------------------------------- deterministic mock
    def _mock_infer(self, task_id: str, image_id: str, image_url: str) -> List[Dict[str, Any]]:
        rng = random.Random(_seed(task_id, image_id, image_url, self.mock_version))
        count = rng.randint(1, 3)
        categories = rng.sample(CATEGORIES, count)
        return [self._mock_defect(rng, category, index) for index, category in enumerate(categories)]

    def _mock_defect(self, rng: random.Random, category: str, index: int) -> Dict[str, Any]:
        part = rng.choice(PARTS_BY_CATEGORY[category])
        level = rng.choice(LEVELS_BY_CATEGORY[category])
        confidence = round(rng.uniform(0.72, 0.97), 2)
        size = self._mock_size(rng, category)
        geo = self._mock_geo(rng, category, part, index)
        bbox = self._mock_bbox(rng)
        station = "K0+" + "{:03d}".format(rng.randrange(20, 500))
        return {
            "category": category,
            "level": level,
            "confidence": confidence,
            "bbox": bbox,
            "part": part,
            "station": station,
            "size": size,
            "geo": geo,
            "aiAdvice": "mock 演示结果：建议现场复核（detector=mock）",
        }

    @staticmethod
    def _mock_bbox(rng: random.Random) -> List[int]:
        width = rng.randrange(120, 640)
        height = rng.randrange(90, 480)
        x = rng.randrange(0, VIRTUAL_IMAGE_WIDTH - width)
        y = rng.randrange(0, VIRTUAL_IMAGE_HEIGHT - height)
        return [x, y, width, height]

    @staticmethod
    def _mock_size(rng: random.Random, category: str) -> Dict[str, float]:
        if category == "CR":
            width_mm = round(2.0 + rng.random() * 3.0, 2)
            length_mm = round(500.0 + rng.random() * 2000.0, 2)
            area_m2 = round(length_mm * width_mm / 1_000_000.0, 4)
            return {"lengthMm": length_mm, "widthMm": width_mm, "areaM2": area_m2}
        if category == "SP":
            return {"lengthMm": 0.0, "widthMm": 0.0, "areaM2": round(2.0 + rng.random() * 15.0, 2)}
        if category == "SL":
            return {"lengthMm": 0.0, "widthMm": 0.0, "areaM2": round(1.0 + rng.random() * 8.0, 2)}
        length_mm = round(200.0 + rng.random() * 800.0, 2)
        area_m2 = round(0.2 + rng.random() * 1.5, 4)
        return {"lengthMm": length_mm, "widthMm": 0.0, "areaM2": area_m2}

    @staticmethod
    def _mock_geo(rng: random.Random, category: str, part: str, index: int) -> Dict[str, Any]:
        east = round(rng.uniform(-240.0, 240.0), 2)
        north = round(rng.uniform(-30.0, 30.0), 2)
        up = round(rng.uniform(-46.0, 14.0), 2)
        lonlat = enu_to_lonlat(east, north, up)
        normal = list(NORMALS_BY_PART.get(part, [0.0, 0.0, 1.0]))
        decal = {
            "width": DECAL_WIDTH_BY_CATEGORY[category],
            "height": 0.4,
            "rotation": rng.randrange(0, 90),
        }
        return {
            "lon": lonlat["lon"],
            "lat": lonlat["lat"],
            "elev": lonlat["elev"],
            "enu": [east, north, up],
            "normal": normal,
            "decal": decal,
        }


_service: Optional[HydroAIModel] = None


def get_service() -> HydroAIModel:
    """FastAPI 依赖注入入口（进程内单例）。"""
    global _service
    if _service is None:
        _service = HydroAIModel()
    return _service
