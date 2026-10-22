"""真实图像检测（OpenCV 传统 CV），用于打通"真实 JPG/PNG → 识别 → 入库"链路。

处理链路：
    imageUrl → requests 拉取/本地读取 → cv2.imdecode
    → 灰度 → CLAHE → 高斯滤波 → 黑帽形态学(15x15)
    → 自适应阈值 → 形态学闭 → Canny → 轮廓
    → 面积/长宽比/细长度过滤 → minAreaRect 取长宽
    → 分类：细长 → CR（裂缝）；深色块 → SP（渗漏/渗水）；其余 → CS（剥落）
    → 置信度（对比度/面积/连续性）→ 最多 3 条
    → 像素中心映射到青岚水库 ENU/经纬高 → 返回 server Defect 兼容结构

边界（必须知悉）：
- 这是传统 CV 基线，不是 YOLOv8-seg 训练模型；只输出 CR/SP/CS 候选，
  召回与分类精度不能等同于 docs/02/04 的验收指标；
- 尺寸来自像素当量估算（AI_CV_COVERAGE_M 或 AI_CV_GSD_MM），未做标定板
  标定，仅作分级参考，不进入验收统计（docs/06 7.4）；
- SVG/下载失败/非位图时返回 ok=False，由 model_service 回退确定性 mock。
"""
from __future__ import annotations

import logging
import math
import os
import time
from typing import Any, Dict, List, Optional, Tuple

import cv2
import numpy as np
import requests

from .geo import (
    enu_to_lonlat,
    normal_of_part,
    part_from_vertical_ratio,
    station_from_horizontal_ratio,
)

logger = logging.getLogger("hydro.ai.cv")

CV_MODEL_VERSION = "v0.2.0-opencv-cv"
DEFAULT_SERVER_BASE = "http://127.0.0.1:8080"

# 传统 CV 只负责 3 个强表观类别，其余类别由训练模型或 mock 覆盖
CV_CATEGORIES = ("CR", "SP", "CS")
DECAL_WIDTH_BY_CATEGORY: Dict[str, float] = {"CR": 2.4, "SP": 4.0, "CS": 1.2}

MAX_FETCH_BYTES = 48 * 1024 * 1024
MAX_PROCESS_SIDE = 3000


def resolve_image_url(image_url: str, server_base: Optional[str] = None) -> str:
    """把相对路径补全为可访问 URL；已带协议的原样返回。

    - http(s)://...                → 原样
    - /uploads/xxx.jpg             → {AI_SERVER_BASE_URL}/uploads/xxx.jpg
    - uploads/xxx.jpg / 本地文件   → 本地存在则读文件，否则拼 server base
    """
    value = (image_url or "").strip()
    if not value:
        return value
    lower = value.lower()
    if lower.startswith("http://") or lower.startswith("https://"):
        return value
    if os.path.exists(value):
        return os.path.abspath(value)
    base = (server_base or DEFAULT_SERVER_BASE).rstrip("/")
    if value.startswith("/"):
        return base + value
    return base + "/" + value


def fetch_image(
    image_url: str,
    server_base: Optional[str] = None,
    timeout: Tuple[float, float] = (2.0, 6.0),
) -> Tuple[Optional[np.ndarray], Dict[str, Any]]:
    """读取并解码影像；失败返回 (None, meta)，由调用方回退 mock。"""
    started = time.perf_counter()
    resolved = resolve_image_url(image_url, server_base)
    meta: Dict[str, Any] = {
        "ok": False,
        "resolvedUrl": resolved,
        "fetchMs": 0.0,
        "bytes": 0,
        "contentType": None,
        "imageFormat": None,
        "error": None,
    }
    try:
        if resolved.lower().startswith(("http://", "https://")):
            response = requests.get(
                resolved,
                timeout=timeout,
                headers={"User-Agent": "hydro-ai/0.2 (+opencv)"},
            )
            if response.status_code != 200:
                raise RuntimeError("HTTP " + str(response.status_code))
            raw = response.content
            meta["contentType"] = response.headers.get("Content-Type")
        else:
            with open(resolved, "rb") as handle:
                raw = handle.read(MAX_FETCH_BYTES + 1)
        if not raw:
            raise RuntimeError("空文件")
        if len(raw) > MAX_FETCH_BYTES:
            raise RuntimeError("文件超过 48MB 限制")
        meta["bytes"] = len(raw)
        array = np.frombuffer(raw, dtype=np.uint8)
        image = cv2.imdecode(array, cv2.IMREAD_COLOR)
        if image is None:
            raise RuntimeError("不是可解码的位图（SVG/损坏文件）")
        meta["ok"] = True
        meta["imageFormat"] = _guess_format(resolved, meta.get("contentType") or "")
        meta["fetchMs"] = round((time.perf_counter() - started) * 1000.0, 1)
        return image, meta
    except Exception as exc:  # noqa: BLE001 - 任何读取失败都回退 mock
        meta["error"] = str(exc)
        meta["fetchMs"] = round((time.perf_counter() - started) * 1000.0, 1)
        logger.warning("图像读取失败，将回退 mock：url=%s error=%s", image_url, exc)
        return None, meta


def _guess_format(url: str, content_type: str) -> str:
    lower = (url + " " + content_type).lower()
    for suffix in ("jpg", "jpeg", "png", "bmp", "webp", "tif", "tiff"):
        if suffix in lower:
            return "jpeg" if suffix == "jpg" else suffix
    return "unknown"


def detect_defects(
    image: np.ndarray,
    image_url: str = "",
    image_meta: Optional[Dict[str, Any]] = None,
) -> List[Dict[str, Any]]:
    """对已解码影像做传统 CV 检测，返回 server Defect 兼容的 0-3 条结果。"""
    original_h, original_w = image.shape[:2]
    scale = 1.0
    if max(original_h, original_w) > MAX_PROCESS_SIDE:
        scale = MAX_PROCESS_SIDE / float(max(original_h, original_w))
        image = cv2.resize(image, (int(original_w * scale), int(original_h * scale)), interpolation=cv2.INTER_AREA)

    height, width = image.shape[:2]
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(gray)
    blurred = cv2.GaussianBlur(clahe, (5, 5), 0)

    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (15, 15))
    blackhat = cv2.morphologyEx(blurred, cv2.MORPH_BLACKHAT, kernel)
    adaptive = cv2.adaptiveThreshold(
        blackhat, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 31, -5
    )
    closed = cv2.morphologyEx(
        adaptive, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_RECT, (3, 3)), iterations=2
    )
    edges = cv2.Canny(closed, 50, 150)
    merged = cv2.bitwise_or(closed, edges)

    # 深色区域（渗水/阴影/剥落）补充候选
    _, dark_mask = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
    dark_mask = cv2.morphologyEx(
        dark_mask, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5)), iterations=1
    )

    candidates: List[Dict[str, Any]] = []
    # 过滤 JPEG 噪声小斑点：至少 0.025% 画面像素（1280×960 约 307px）
    min_area = max(120.0, width * height * 2.5e-4)
    max_area = width * height * 0.12

    for mask in (merged, dark_mask):
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        for contour in contours:
            candidate = _contour_to_candidate(contour, gray, width, height, min_area, max_area)
            if candidate is not None:
                candidates.append(candidate)

    candidates.sort(key=lambda item: item["confidence"], reverse=True)
    selected: List[Dict[str, Any]] = []
    for candidate in candidates:
        if any(_iou(candidate["bbox"], kept["bbox"]) > 0.35 for kept in selected):
            continue
        selected.append(candidate)
        if len(selected) >= 3:
            break

    defects: List[Dict[str, Any]] = []
    for index, candidate in enumerate(selected):
        defects.append(_to_defect(candidate, width, height, image_url, image_meta or {}, index))
    return defects


def _contour_to_candidate(
    contour: np.ndarray,
    gray: np.ndarray,
    width: int,
    height: int,
    min_area: float,
    max_area: float,
) -> Optional[Dict[str, Any]]:
    area = float(cv2.contourArea(contour))
    if area < min_area or area > max_area:
        return None

    x, y, box_w, box_h = cv2.boundingRect(contour)
    if box_w < 4 or box_h < 4:
        return None

    (_, _), (rect_w, rect_h), angle = cv2.minAreaRect(contour)
    long_side = float(max(rect_w, rect_h))
    short_side = float(max(1.0, min(rect_w, rect_h)))
    if long_side < 6.0 or short_side < 1.2:
        return None
    ratio = long_side / short_side
    fill_ratio = area / float(rect_w * rect_h + 1e-6)

    mask = np.zeros((height, width), np.uint8)
    cv2.drawContours(mask, [contour], -1, 255, -1)
    inside_mean = float(cv2.mean(gray, mask=mask)[0])
    ring_mask = cv2.dilate(mask, np.ones((11, 11), np.uint8), iterations=1) - mask
    ring_mean = float(cv2.mean(gray, mask=ring_mask)[0]) if cv2.countNonZero(ring_mask) > 0 else inside_mean
    contrast = abs(inside_mean - ring_mean)
    perimeter = float(cv2.arcLength(contour, True))
    continuity = perimeter / (2.0 * (long_side + short_side) + 1e-6)

    # 分类：细长/低填充率 → CR；深色块 → SP；其余 → CS
    # 真实裂缝往往是弯曲折线，minAreaRect 长宽比不一定大于 4，
    # 因此同时用"低填充率 + 足够长的主轴"识别线状目标。
    slender = (ratio >= 4.0 or (fill_ratio <= 0.22 and long_side >= 60.0)) and long_side >= 24.0
    if slender and fill_ratio <= 0.65:
        category = "CR"
        confidence = (
            0.58
            + 0.18 * min(1.0, contrast / 45.0)
            + 0.12 * min(1.0, math.log10(area + 10.0) / 4.0)
            + 0.10 * min(1.0, continuity / 1.6)
            + 0.02
        )
    elif inside_mean < ring_mean - 10.0 and ratio < 3.5 and area >= max(400.0, width * height * 4e-5):
        category = "SP"
        confidence = (
            0.55
            + 0.25 * min(1.0, (ring_mean - inside_mean) / 45.0)
            + 0.10 * min(1.0, math.log10(area + 10.0) / 4.0)
            + 0.05 * min(1.0, continuity)
        )
    else:
        category = "CS"
        confidence = (
            0.50
            + 0.18 * min(1.0, contrast / 50.0)
            + 0.12 * min(1.0, math.log10(area + 10.0) / 4.0)
            + 0.08 * min(1.0, continuity)
        )

    confidence = round(min(0.97, max(0.50, confidence)), 2)
    # 对比度过低的候选一律丢弃（空白/均匀场景不产生有效病害）
    if confidence < 0.55 or contrast < 7.0:
        return None
    if category == "CS" and contrast < 11.0:
        return None
    if category == "SP" and area < max(600.0, width * height * 8e-5):
        return None

    return {
        "category": category,
        "confidence": confidence,
        "bbox": [int(x), int(y), int(box_w), int(box_h)],
        "rect": [float(rect_w), float(rect_h)],
        "angle": float(angle),
        "areaPx": area,
        "contrast": round(contrast, 2),
        "continuity": round(continuity, 3),
        "center": (x + box_w / 2.0, y + box_h / 2.0),
    }


def _to_defect(
    candidate: Dict[str, Any],
    width: int,
    height: int,
    image_url: str,
    image_meta: Dict[str, Any],
    index: int,
) -> Dict[str, Any]:
    category = candidate["category"]
    bbox = candidate["bbox"]
    center_x, center_y = candidate["center"]
    horizontal_ratio = max(0.0, min(1.0, center_x / float(max(1, width))))
    vertical_ratio = max(0.0, min(1.0, center_y / float(max(1, height))))

    part = part_from_vertical_ratio(vertical_ratio)
    station = station_from_horizontal_ratio(horizontal_ratio)
    east = round((horizontal_ratio - 0.5) * 480.0, 2)
    north = round((0.5 - vertical_ratio) * 60.0, 2)
    up = round(-46.0 + (1.0 - vertical_ratio) * 60.0, 2)
    lonlat = enu_to_lonlat(east, north, up)

    gsd_mm = _estimate_gsd_mm(width)
    long_px = max(candidate["rect"])
    short_px = min(candidate["rect"])
    if category == "CR":
        # 弯曲裂缝的 minAreaRect 短边会被锯齿放大，用"面积/主轴长"近似平均带宽；
        # 系数 0.55/0.30 为像素到实物尺度的经验折算，未做标定板标定（见 README 限制）。
        length_mm = round(long_px * gsd_mm * 0.55, 1)
        band_px = max(1.0, candidate["areaPx"] / max(1.0, long_px))
        width_mm = round(max(0.8, band_px * gsd_mm * 0.30), 2)
        area_m2 = round(length_mm * width_mm / 1_000_000.0, 4)
        level = "Ⅱ" if width_mm >= 4.0 else ("Ⅲ" if width_mm >= 2.0 else "Ⅳ")
        advice = "传统CV检出线状裂缝（宽度估算" + str(width_mm) + "mm），建议现场用标定板复核宽度后处置"
    elif category == "SP":
        area_m2 = round(candidate["areaPx"] * (gsd_mm / 1000.0) ** 2, 4)
        length_mm = 0.0
        width_mm = 0.0
        level = "Ⅰ" if candidate["confidence"] >= 0.88 else "Ⅱ"
        advice = "传统CV检出深色湿渍/疑似渗水区域，建议结合热红外与渗压监测现场核查"
    else:
        area_m2 = round(candidate["areaPx"] * (gsd_mm / 1000.0) ** 2, 4)
        length_mm = 0.0
        width_mm = 0.0
        level = "Ⅲ" if area_m2 >= 0.5 else "Ⅳ"
        advice = "传统CV检出剥落/阴影类区域，建议人工复核类别与范围"

    return {
        "category": category,
        "level": level,
        "confidence": candidate["confidence"],
        "bbox": [float(bbox[0]), float(bbox[1]), float(bbox[2]), float(bbox[3])],
        "part": part,
        "station": station,
        "size": {"lengthMm": length_mm, "widthMm": width_mm, "areaM2": area_m2},
        "geo": {
            "lon": lonlat["lon"],
            "lat": lonlat["lat"],
            "elev": lonlat["elev"],
            "enu": [east, north, up],
            "normal": normal_of_part(part),
            "decal": {
                "width": DECAL_WIDTH_BY_CATEGORY.get(category, 1.5),
                "height": 0.4,
                "rotation": round(candidate["angle"] % 180.0, 1),
            },
        },
        "aiAdvice": advice,
    }


def _estimate_gsd_mm(width: int) -> float:
    """估算像素当量（mm/px）。

    优先 AI_CV_GSD_MM；否则按 AI_CV_COVERAGE_M（影像横向覆盖米数，默认 3m，
    对应近距离裂缝巡检的典型取景）反算。未做标定板标定，仅作尺寸分级参考。
    """
    explicit = os.getenv("AI_CV_GSD_MM", "").strip()
    if explicit:
        try:
            value = float(explicit)
            if value > 0:
                return value
        except ValueError:
            logger.warning("AI_CV_GSD_MM 不是合法数字：%s", explicit)
    coverage = float(os.getenv("AI_CV_COVERAGE_M", "3.0") or 3.0)
    return coverage * 1000.0 / float(max(1, width))


def _iou(box_a: List[float], box_b: List[float]) -> float:
    ax, ay, aw, ah = box_a
    bx, by, bw, bh = box_b
    left = max(ax, bx)
    top = max(ay, by)
    right = min(ax + aw, bx + bw)
    bottom = min(ay + ah, by + bh)
    if right <= left or bottom <= top:
        return 0.0
    inter = (right - left) * (bottom - top)
    union = aw * ah + bw * bh - inter
    return float(inter / union) if union > 0 else 0.0


def detect_from_url(
    image_url: str,
    server_base: Optional[str] = None,
) -> Dict[str, Any]:
    """完整链路：拉图 → 检测；返回 {ok, defects, meta}，失败时 ok=False 由上层回退。"""
    started = time.perf_counter()
    image, meta = fetch_image(image_url, server_base=server_base)
    if image is None:
        meta["inferenceMs"] = round((time.perf_counter() - started) * 1000.0, 1)
        return {"ok": False, "defects": [], "meta": meta}
    height, width = image.shape[:2]
    defects = detect_defects(image, image_url=image_url, image_meta=meta)
    meta["imageWidth"] = int(width)
    meta["imageHeight"] = int(height)
    meta["inferenceMs"] = round((time.perf_counter() - started) * 1000.0, 1)
    return {"ok": True, "defects": defects, "meta": meta}
