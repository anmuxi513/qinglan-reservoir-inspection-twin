"""AI 推理服务的数据契约。

命名与 server（Spring Boot）及《08 接口与数据模型设计》保持一致：
- 顶层统一响应 {code, msg, data}，code=0 为成功；
- 推理结果字段使用 camelCase，可直接被 server 的 Defect/DefectGeo 反序列化；
- level 使用罗马数字 Ⅰ/Ⅱ/Ⅲ/Ⅳ（server 前端按此显示），同时可用 levelValue 换算。
"""
from __future__ import annotations

from typing import Any, Dict, List, Union

from pydantic import BaseModel, ConfigDict, Field, field_validator


class InferRequest(BaseModel):
    """POST /v1/infer 请求体。"""

    model_config = ConfigDict(populate_by_name=True, extra="ignore")

    task_id: Union[str, int] = Field(..., alias="taskId", description="巡检任务 ID 或编号")
    image_id: Union[str, int] = Field(..., alias="imageId", description="影像 ID 或编号")
    image_url: str = Field(
        ..., alias="imageUrl", min_length=1, max_length=1024,
        description="影像地址（MinIO 预签名 URL 或 /uploads 静态地址）",
    )

    @field_validator("task_id", "image_id", mode="before")
    @classmethod
    def _normalize_id(cls, value: Any) -> str:
        if value is None:
            raise ValueError("不能为空")
        text = str(value).strip()
        if not text:
            raise ValueError("不能为空")
        return text

    @field_validator("image_url")
    @classmethod
    def _normalize_url(cls, value: str) -> str:
        text = value.strip()
        if not text:
            raise ValueError("imageUrl 不能为空")
        return text


class DefectSize(BaseModel):
    """量化尺寸，单位 mm / m²（与 server DefectSize 一致）。"""

    lengthMm: float = Field(0.0, description="长度，mm；面状病害为 0")
    widthMm: float = Field(0.0, description="平均宽度，mm；面状/线状无宽度时为 0")
    areaM2: float = Field(0.0, description="面积，m²")


class Decal(BaseModel):
    """三维贴花参数（Three.js DecalGeometry 使用）。"""

    width: float = Field(..., description="贴花宽，m")
    height: float = Field(..., description="贴花高，m")
    rotation: float = Field(..., description="贴花绕法线旋转，度")


class DefectGeo(BaseModel):
    """病害三维落点（与 server DefectGeo 一致）。"""

    lon: float = Field(..., description="经度（CGCS2000）")
    lat: float = Field(..., description="纬度（CGCS2000）")
    elev: float = Field(..., description="高程，m（1985 基准）")
    enu: List[float] = Field(..., min_length=3, max_length=3, description="工程局部坐标 [E,N,U]，m")
    normal: List[float] = Field(..., min_length=3, max_length=3, description="坡面法向 [nx,ny,nz]")
    decal: Decal


class DefectItem(BaseModel):
    """单条病害识别结果。"""

    category: str = Field(..., description="类别：CR/SP/CS/SL/MS/JT/BI")
    level: str = Field(..., description="等级：Ⅰ/Ⅱ/Ⅲ/Ⅳ")
    confidence: float = Field(..., ge=0.0, le=1.0, description="置信度 0-1")
    bbox: List[float] = Field(..., min_length=4, max_length=4, description="[x, y, w, h]，像素")
    part: str = Field(..., description="部位：坝顶/上游坝坡/下游坝坡/坝脚/护坡/排水设施/溢洪道/输水洞进口")
    station: str = Field(..., description="桩号，如 K0+320")
    size: DefectSize
    geo: DefectGeo
    aiAdvice: str | None = Field(None, description="AI 处置建议（可选，server 可直接落库）")


class InferData(BaseModel):
    defects: List[DefectItem] = Field(default_factory=list)
    # 推理元数据：区分真实 CV 与 mock 兜底，并给出耗时/图像尺寸
    detector: str = Field("mock", description="opencv-cv（真实图像检测）或 mock（回退）")
    inferenceMs: float = Field(0.0, description="端到端推理耗时，ms")
    imageWidth: int = Field(0, description="原始图像宽，px；mock 时为 0")
    imageHeight: int = Field(0, description="原始图像高，px；mock 时为 0")
    imageFormat: str | None = Field(None, description="jpeg/png/unknown")
    fetchMs: float = Field(0.0, description="图片拉取耗时，ms")
    resolvedUrl: str | None = Field(None, description="实际拉取的 URL（相对路径已补 server 地址）")
    modelVersion: str | None = Field(None, description="本次推理使用的模型/检测器版本")


class InferResponse(BaseModel):
    code: int = 0
    msg: str = "success"
    data: InferData


class ModelInfo(BaseModel):
    """模型版本信息。"""

    name: str
    version: str
    task: str = Field(..., description="任务类型：DETECT_SEG/CLASSIFY/SEGMENT/CHANGE_DETECT")
    framework: str
    engine: str
    status: str = Field(..., description="ACTIVE / PLANNED / OFFLINE")
    loaded: bool = False
    description: str = ""
    metrics: Dict[str, Any] = Field(default_factory=dict)
    createdAt: str = ""


class ModelListData(BaseModel):
    active: str
    models: List[ModelInfo]


class ModelListResponse(BaseModel):
    code: int = 0
    msg: str = "success"
    data: ModelListData


class HealthResponse(BaseModel):
    status: str = "UP"
    service: str = "hydro-ai"
    version: str = "0.1.0"


class ErrorResponse(BaseModel):
    code: int
    msg: str
    data: Any = None
