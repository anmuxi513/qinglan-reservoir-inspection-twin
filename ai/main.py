r"""平台 · AI 推理服务入口（FastAPI + uvicorn）。

启动：
    cd ai
    python -m uvicorn main:app --host 127.0.0.1 --port 8100
或：
    .\start-ai.ps1

接口：
    GET  /health     健康检查（固定 {status, service, version}）
    GET  /v1/models  模型版本列表
    POST /v1/infer   病害推理（MVP 为确定性 mock，结构即真实契约）

与 server 的关系：server 当前内置 mock AI（DataStore 内存版）；生产切换时把
AiService 的 mock 生成替换为对本服务的 HTTP 调用，结果字段无需转换。
"""
from __future__ import annotations

import logging
import os
import time
import uuid
from contextlib import asynccontextmanager
from typing import Any, Dict

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.model_service import SERVICE_NAME, SERVICE_VERSION, ModelNotLoadedError, get_service
from app.schemas import HealthResponse, InferRequest, InferResponse, ModelListResponse

logging.basicConfig(
    level=os.getenv("AI_LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("hydro.ai")

_DEFAULT_ORIGINS = (
    "http://localhost:5173,http://127.0.0.1:5173,"
    "http://localhost:8080,http://127.0.0.1:8080"
)
CORS_ORIGINS = [o.strip() for o in os.getenv("AI_CORS_ORIGINS", _DEFAULT_ORIGINS).split(",") if o.strip()]


@asynccontextmanager
async def lifespan(app: FastAPI):
    """启动加载模型、退出释放资源（真实实现中替换为引擎/显存释放）。"""
    service = get_service()
    service.load_model()
    logger.info("AI 服务启动完成 service=%s version=%s", SERVICE_NAME, SERVICE_VERSION)
    try:
        yield
    finally:
        service.unload_model()


app = FastAPI(
    title="平台 · AI 推理服务",
    description="水利工程病害识别推理服务（MVP 确定性 mock，契约与真实模型一致）",
    version=SERVICE_VERSION,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def request_context(request: Request, call_next):
    """注入 X-Request-Id 并记录耗时，便于与 server/网关日志串联。"""
    request_id = request.headers.get("X-Request-Id") or uuid.uuid4().hex[:16]
    started = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - started) * 1000.0
    response.headers["X-Request-Id"] = request_id
    response.headers["X-Elapsed-Ms"] = "{:.1f}".format(elapsed_ms)
    logger.info(
        "%s %s -> %s %.1fms requestId=%s",
        request.method, request.url.path, response.status_code, elapsed_ms, request_id,
    )
    return response


@app.get("/", summary="服务信息")
def index() -> Dict[str, Any]:
    return {
        "service": SERVICE_NAME,
        "version": SERVICE_VERSION,
        "docs": "/docs",
        "endpoints": ["GET /health", "GET /v1/models", "POST /v1/infer"],
    }


@app.get("/health", response_model=HealthResponse, summary="健康检查")
def health() -> HealthResponse:
    """固定返回 {status:"UP",service:"hydro-ai",version:"0.1.0"}，供网关/脚本探活。"""
    return HealthResponse(status="UP", service=SERVICE_NAME, version=SERVICE_VERSION)


@app.get("/v1/models", response_model=ModelListResponse, summary="模型版本列表")
def list_models() -> ModelListResponse:
    """返回当前激活模型与计划中模型版本；loaded 标记是否已加载。"""
    data = get_service().list_models()
    return ModelListResponse(code=0, msg="success", data=data)


@app.post("/v1/infer", response_model=InferResponse, summary="病害推理")
def infer(req: InferRequest) -> InferResponse:
    """病害推理：入参 taskId/imageId/imageUrl，返回 1-3 条统一结构病害。

    MVP 为确定性 mock：同一 (taskId,imageId,imageUrl,modelVersion) 结果稳定，
    便于前端联调、截图与回归测试；真实模型接入点见 app/model_service.py。
    """
    service = get_service()
    result = service.infer(req.task_id, req.image_id, req.image_url)
    defects = result.get("defects") or []
    logger.info(
        "infer taskId=%s imageId=%s defects=%d detector=%s ms=%.1f image=%sx%s",
        req.task_id, req.image_id, len(defects), result.get("detector"),
        float(result.get("inferenceMs") or 0.0),
        result.get("imageWidth"), result.get("imageHeight"),
    )
    return InferResponse(code=0, msg="success", data=result)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """参数校验失败：按平台约定返回 HTTP 200 + code=40001，而不是 FastAPI 默认 422。"""
    errors = []
    for err in exc.errors():
        loc = ".".join(str(part) for part in err.get("loc", []) if part != "body")
        errors.append({"field": loc or "body", "message": err.get("msg", "参数不合法")})
    logger.warning("参数校验失败 path=%s errors=%s", request.url.path, errors)
    return JSONResponse(
        status_code=200,
        content={"code": 40001, "msg": "参数校验失败", "data": {"errors": errors}},
    )


@app.exception_handler(ModelNotLoadedError)
async def model_not_loaded_handler(request: Request, exc: ModelNotLoadedError):
    """模型未加载：返回 503 + code=50301，提示调用方退避重试。"""
    logger.error("模型未加载 path=%s detail=%s", request.url.path, exc)
    return JSONResponse(
        status_code=503,
        content={"code": 50301, "msg": "模型未加载，请稍后重试", "data": None},
    )


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    """兜底异常：日志带堆栈，响应不泄露内部细节。"""
    logger.exception("未处理异常 path=%s", request.url.path)
    return JSONResponse(
        status_code=500,
        content={"code": 50000, "msg": "AI 服务内部错误", "data": None},
    )


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=os.getenv("AI_HOST", "127.0.0.1"),
        port=int(os.getenv("AI_PORT", "8100")),
        reload=False,
        log_level=os.getenv("AI_LOG_LEVEL", "info").lower(),
    )
