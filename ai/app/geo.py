"""青岚水库工程坐标工具（AI 与 mock 共用）。

坐标口径与 server DataStore 完全一致：
- 经纬度 CGCS2000；高程 1985 基准（m）；
- ENU 原点为坝轴线 0+000 与坝顶交点（BASE_LON/BASE_LAT/BASE_ELEV）；
- 平面换算按纬度近似：1 度纬度 ≈ 110574 m，1 度经度 ≈ 111320·cos(lat) m。
真实生产应替换为 CGCS2000 投影 + 1985 高程异常模型（docs/06 第 8 章）。
"""
from __future__ import annotations

import math
from typing import Dict, List

BASE_LON = 118.64127
BASE_LAT = 30.21386
BASE_ELEV = 133.20
METERS_PER_DEG_LAT = 110574.0
METERS_PER_DEG_LON = 111320.0 * math.cos(math.radians(BASE_LAT))

# 部位 → 坡面法向（与 server AiService.normalOfPart 一致）
NORMALS_BY_PART: Dict[str, List[float]] = {
    "上游坝坡": [0.0, -0.87, 0.5],
    "下游坝坡": [0.0, 0.87, 0.5],
    "坝脚": [0.0, 0.87, 0.5],
}

# 修正版：坝顶与其余部位默认为水平面法向
DEFAULT_NORMAL: List[float] = [0.0, 0.0, 1.0]


def enu_to_lonlat(east: float, north: float, up: float) -> Dict[str, float]:
    """ENU(m) → 经纬度 + 1985 高程。"""
    return {
        "lon": round(BASE_LON + east / METERS_PER_DEG_LON, 6),
        "lat": round(BASE_LAT + north / METERS_PER_DEG_LAT, 6),
        "elev": round(BASE_ELEV + up, 2),
    }


def normal_of_part(part: str) -> List[float]:
    """部位 → 坡面法向；未知部位按水平面。"""
    return list(NORMALS_BY_PART.get(part, DEFAULT_NORMAL))


def part_from_vertical_ratio(ratio: float) -> str:
    """按目标在影像中的垂直位置推断部位（0=顶部，1=底部）。"""
    if ratio < 0.18:
        return "坝顶"
    if ratio < 0.52:
        return "上游坝坡"
    if ratio < 0.86:
        return "下游坝坡"
    return "坝脚"


def station_from_horizontal_ratio(ratio: float) -> str:
    """按目标水平位置生成桩号：坝长 520 m，桩号 K0+020 ~ K0+499。"""
    meter = 20 + int(round(max(0.0, min(1.0, ratio)) * 479))
    return "K0+" + "{:03d}".format(meter)
