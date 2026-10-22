"""DJI 接入桥接服务（FastAPI，默认 8101）。

定位：把"大疆上云 API / Pilot 2 / 机场"的设备事件与媒体，转换为平台平台
server 能理解的 REST 调用（登录 → 上传影像 → 触发识别）。真实 DJI 环境下
本服务是 Cloud API MQTT 回调与平台业务之间的适配层；当前用 simulator.py
模拟设备上线与媒体上传，便于无硬件端到端联调。

接口（除 /health 外均需请求头 X-DJI-Token）：
    GET  /health                 健康检查 + 桥接配置
    GET  /v1/devices             设备列表与在线状态
    GET  /v1/events              最近事件
    POST /v1/events              device_online/device_offline/flight_task_progress/hms
    POST /v1/media               接收 imageUrl/taskId → 上传 server → 可选触发识别
    GET  /v1/media/{jobId}       媒体接入任务状态

真实 DJI Cloud API 替换点见文件末尾"DjiCloudClient"占位与 README 第 5 节。
"""
from __future__ import annotations

import logging
import os
import time
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Union

import requests
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict, Field

logging.basicConfig(
    level=os.getenv("DJI_LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger("hydro.dji")

BRIDGE_VERSION = "0.1.0"
BRIDGE_TOKEN = os.getenv("DJI_BRIDGE_TOKEN", "dji-dev-token")
SERVER_BASE = os.getenv("SERVER_BASE_URL", "http://127.0.0.1:8080").rstrip("/")
SERVER_USERNAME = os.getenv("SERVER_USERNAME", "admin")
SERVER_PASSWORD = os.getenv("SERVER_PASSWORD", "admin123")
DJI_MODE = os.getenv("DJI_MODE", "simulator")
MQTT_BROKER = os.getenv("DJI_MQTT_BROKER", "mqtt://127.0.0.1:1883")
TOPIC_PREFIX = os.getenv("DJI_TOPIC_PREFIX", "thing/product")
MEDIA_DIR = Path(os.getenv("DJI_MEDIA_DIR", str(Path(__file__).resolve().parent / "media")))
AI_BASE = os.getenv("AI_BASE_URL", "http://127.0.0.1:8100").rstrip("/")

EVENT_TYPES = {"device_online", "device_offline", "flight_task_progress", "hms"}

# 进程内状态：真实部署替换为 Redis/MySQL（设备表 + 事件表）
DEVICES: Dict[str, Dict[str, Any]] = {
    "DOCK-2-SN-001": {
        "deviceSn": "DOCK-2-SN-001", "type": "DOCK", "model": "DJI Dock 2",
        "status": "OFFLINE", "lastSeen": None, "aircraft": "M3D",
    },
    "M3D-SN-001": {
        "deviceSn": "M3D-SN-001", "type": "AIRCRAFT", "model": "Matrice 3D",
        "status": "OFFLINE", "lastSeen": None, "dock": "DOCK-2-SN-001",
    },
    "M3TD-SN-001": {
        "deviceSn": "M3TD-SN-001", "type": "AIRCRAFT", "model": "Matrice 3TD",
        "status": "OFFLINE", "lastSeen": None, "dock": "DOCK-2-SN-001",
    },
    "M350-SN-001": {
        "deviceSn": "M350-SN-001", "type": "AIRCRAFT", "model": "Matrice 350 RTK",
        "status": "OFFLINE", "lastSeen": None, "dock": None,
    },
}
EVENTS: List[Dict[str, Any]] = []
MEDIA_JOBS: Dict[str, Dict[str, Any]] = {}
SERVER_TOKEN: Dict[str, Any] = {"token": None, "loginAt": 0.0}


def now_text() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def require_token(x_dji_token: str = Header(default="")) -> None:
    """简单鉴权：所有设备/媒体接口必须带 X-DJI-Token。

    生产替换：校验 DJI 上云 API 的 AppKey/AppSecret 签名（X-DJI-Signature +
    timestamp + nonce），通过后再转内部 token 或直接放行；见 README 第 5 节。
    """
    if x_dji_token != BRIDGE_TOKEN:
        raise HTTPException(status_code=401, detail="invalid or missing X-DJI-Token")


app = FastAPI(
    title="平台 · DJI 接入桥接",
    description="DJI Cloud API / Pilot 2 / 机场 → 平台 server 的适配桥接（MVP 模拟器可跑通）",
    version=BRIDGE_VERSION,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------------------------- models
class EventIn(BaseModel):
    model_config = ConfigDict(extra="allow")

    event: str = Field(..., description="device_online/device_offline/flight_task_progress/hms")
    deviceSn: str = Field(..., min_length=1, description="设备序列号")
    data: Dict[str, Any] = Field(default_factory=dict, description="事件负载（进度/告警等）")
    ts: Optional[int] = Field(None, description="设备时间戳（毫秒）")


class MediaIn(BaseModel):
    model_config = ConfigDict(extra="allow", populate_by_name=True)

    imageUrl: str = Field(..., min_length=1, description="影像 URL（http/https，或 server 相对路径）")
    taskId: Optional[Union[str, int]] = Field(None, description="巡检任务 ID；为空且允许时自动创建")
    fileName: Optional[str] = Field(None, description="原始文件名（缺省从 URL 推断）")
    deviceSn: Optional[str] = Field(None, description="来源设备 SN")
    triggerRecognize: bool = Field(True, description="上传后是否触发识别")
    createTaskIfMissing: bool = Field(True, description="taskId 为空时是否自动创建任务")


# --------------------------------------------------------------------- helpers
def ok(data: Any) -> Dict[str, Any]:
    return {"code": 0, "msg": "success", "data": data}


def fail(code: int, msg: str, data: Any = None) -> Dict[str, Any]:
    return {"code": code, "msg": msg, "data": data}


class ServerClient:
    """server（Spring Boot）REST 客户端：登录、建任务、上传影像、触发识别。"""

    def __init__(self) -> None:
        self.session = requests.Session()
        self.session.headers.update({"Accept": "application/json"})

    def login(self) -> str:
        response = self.session.post(
            SERVER_BASE + "/api/v1/auth/login",
            json={"username": SERVER_USERNAME, "password": SERVER_PASSWORD},
            timeout=(2.0, 6.0),
        )
        body = _json_or_error(response)
        if body.get("code") != 0:
            raise RuntimeError("server 登录失败: " + str(body.get("msg")))
        token = (body.get("data") or {}).get("token")
        if not token:
            raise RuntimeError("server 登录响应缺少 token")
        SERVER_TOKEN["token"] = token
        SERVER_TOKEN["loginAt"] = time.time()
        logger.info("server 登录成功 user=%s", SERVER_USERNAME)
        return token

    def _token(self) -> str:
        token = SERVER_TOKEN.get("token")
        if not token:
            return self.login()
        return token

    def request(self, method: str, path: str, **kwargs) -> requests.Response:
        headers = dict(kwargs.pop("headers", {}) or {})
        headers["Authorization"] = "Bearer " + self._token()
        response = self.session.request(method, SERVER_BASE + path, headers=headers, timeout=(2.0, 10.0), **kwargs)
        # server 约定业务错误返回 HTTP 200 + 非 0 code，鉴权失败可能是 code=401/40101；
        # 两种都要重新登录并重试一次，避免 server 重启后桥接一直 401（实测踩过）。
        if self._auth_failed(response):
            logger.warning("server token 失效（HTTP {} / code={}），重新登录后重试一次", response.status_code, self._error_code(response))
            self.login()
            headers["Authorization"] = "Bearer " + self._token()
            response = self.session.request(method, SERVER_BASE + path, headers=headers, timeout=(2.0, 10.0), **kwargs)
        return response

    @staticmethod
    def _auth_failed(response: requests.Response) -> bool:
        if response.status_code == 401:
            return True
        try:
            payload = response.json()
        except ValueError:
            return False
        return isinstance(payload, dict) and payload.get("code") in (401, 40101)

    @staticmethod
    def _error_code(response: requests.Response) -> str:
        try:
            return str((response.json() or {}).get("code"))
        except ValueError:
            return "non-json"

    def create_task(self, name: str) -> Dict[str, Any]:
        body = {
            "name": name,
            "type": "专项检查",
            "assignee": "张巡检",
            "planDate": datetime.now().strftime("%Y-%m-%d"),
        }
        response = self.request("POST", "/api/v1/tasks", json=body)
        payload = _json_or_error(response)
        if payload.get("code") != 0:
            raise RuntimeError("创建任务失败: " + str(payload.get("msg")))
        return payload.get("data") or {}

    def upload_image(self, task_id: Union[str, int], file_name: str, content: bytes, content_type: str) -> Dict[str, Any]:
        files = {"files": (file_name, content, content_type)}
        response = self.request("POST", "/api/v1/tasks/{}/images".format(task_id), files=files)
        payload = _json_or_error(response)
        if payload.get("code") != 0:
            raise RuntimeError("上传影像失败: " + str(payload.get("msg")))
        return payload

    def recognize(self, task_id: Union[str, int]) -> Dict[str, Any]:
        response = self.request("POST", "/api/v1/tasks/{}/recognize".format(task_id))
        payload = _json_or_error(response)
        if payload.get("code") != 0:
            raise RuntimeError("触发识别失败: " + str(payload.get("msg")))
        return payload.get("data") or {}

    def job(self, job_id: Union[str, int]) -> Dict[str, Any]:
        response = self.request("GET", "/api/v1/ai/jobs/{}".format(job_id))
        payload = _json_or_error(response)
        return payload.get("data") or {}


def _json_or_error(response: requests.Response) -> Dict[str, Any]:
    try:
        return response.json()
    except ValueError as exc:
        raise RuntimeError("server 返回非 JSON（HTTP {}）: {}".format(response.status_code, response.text[:200])) from exc


def _fetch_media(image_url: str) -> tuple[bytes, str, str]:
    """拉取影像字节，返回 (content, filename, content_type)。"""
    if image_url.lower().startswith(("http://", "https://")):
        response = requests.get(image_url, timeout=(3.0, 15.0))
        if response.status_code != 200:
            raise RuntimeError("拉取影像失败 HTTP {}: {}".format(response.status_code, image_url))
        content = response.content
        content_type = response.headers.get("Content-Type", "application/octet-stream")
    else:
        local = Path(image_url)
        if not local.exists() and image_url.startswith("/"):
            local = Path(SERVER_BASE + image_url)
        if not local.exists():
            server_url = SERVER_BASE + (image_url if image_url.startswith("/") else "/" + image_url)
            response = requests.get(server_url, timeout=(3.0, 15.0))
            if response.status_code != 200:
                raise RuntimeError("本地文件不存在且 server 拉取失败: " + image_url)
            content = response.content
            content_type = response.headers.get("Content-Type", "application/octet-stream")
        else:
            content = local.read_bytes()
            content_type = "application/octet-stream"
    if not content:
        raise RuntimeError("影像内容为空")
    file_name = image_url.split("?")[0].rstrip("/").split("/")[-1] or "dji_media.jpg"
    if "." not in file_name:
        file_name += ".jpg"
    if content_type == "application/octet-stream":
        suffix = file_name.rsplit(".", 1)[-1].lower()
        content_type = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png",
                        "svg": "image/svg+xml", "webp": "image/webp"}.get(suffix, "application/octet-stream")
    return content, file_name, content_type


def _wait_job(server: ServerClient, job_id: Any, timeout_seconds: float = 20.0) -> Dict[str, Any]:
    deadline = time.time() + timeout_seconds
    latest: Dict[str, Any] = {}
    while time.time() < deadline:
        latest = server.job(job_id)
        if latest.get("status") in {"SUCCESS", "FAILED"}:
            return latest
        time.sleep(0.4)
    return latest


def _record_event(event: str, device_sn: str, payload: Dict[str, Any], handled: bool = True) -> Dict[str, Any]:
    device = DEVICES.setdefault(device_sn, {
        "deviceSn": device_sn, "type": "UNKNOWN", "model": "unknown",
        "status": "OFFLINE", "lastSeen": None,
    })
    if event == "device_online":
        device["status"] = "ONLINE"
    elif event == "device_offline":
        device["status"] = "OFFLINE"
    device["lastSeen"] = now_text()
    record = {
        "eventId": uuid.uuid4().hex[:12],
        "event": event,
        "deviceSn": device_sn,
        "payload": payload,
        "handled": handled,
        "receivedAt": now_text(),
    }
    EVENTS.append(record)
    if len(EVENTS) > 500:
        del EVENTS[:-500]
    return record


# --------------------------------------------------------------------- routes
@app.get("/health", summary="健康检查")
def health() -> Dict[str, Any]:
    return {
        "status": "UP",
        "service": "dji-bridge",
        "version": BRIDGE_VERSION,
        "mode": DJI_MODE,
        "serverBase": SERVER_BASE,
        "mqtt": {"broker": MQTT_BROKER, "topicPrefix": TOPIC_PREFIX},
        "djiCloudApi": {
            "appIdConfigured": bool(os.getenv("DJI_APP_ID")),
            "appKeyConfigured": bool(os.getenv("DJI_APP_KEY")),
        },
    }


@app.get("/v1/devices", dependencies=[Depends(require_token)], summary="设备列表")
def list_devices() -> Dict[str, Any]:
    return ok({
        "mode": DJI_MODE,
        "devices": sorted(DEVICES.values(), key=lambda item: item["deviceSn"]),
    })


@app.get("/v1/events", dependencies=[Depends(require_token)], summary="最近事件")
def list_events(limit: int = 20) -> Dict[str, Any]:
    size = max(1, min(200, int(limit)))
    return ok({"events": EVENTS[-size:], "total": len(EVENTS)})


@app.post("/v1/events", dependencies=[Depends(require_token)], summary="设备事件上报")
def ingest_event(body: EventIn) -> Dict[str, Any]:
    if body.event not in EVENT_TYPES:
        logger.warning("收到未知事件 %s（仍然记录）", body.event)
    record = _record_event(body.event, body.deviceSn, body.data, handled=body.event in EVENT_TYPES)
    logger.info("event=%s device=%s handled=%s", body.event, body.deviceSn, record["handled"])
    return ok({
        "eventId": record["eventId"],
        "event": body.event,
        "deviceSn": body.deviceSn,
        "handled": record["handled"],
        "deviceStatus": DEVICES[body.deviceSn]["status"],
    })


@app.post("/v1/media", dependencies=[Depends(require_token)], summary="媒体上传并触发识别")
def ingest_media(body: MediaIn) -> Dict[str, Any]:
    started = time.perf_counter()
    server = ServerClient()
    task_id = body.taskId
    task_created = False
    try:
        if task_id in (None, ""):
            if not body.createTaskIfMissing:
                return JSONResponse(status_code=200, content=fail(40001, "taskId 为空且未允许自动创建任务"))
            task = server.create_task("DJI 媒体接入 " + (body.deviceSn or "unknown") + " " + now_text())
            task_id = task.get("id")
            task_created = True
            if task_id is None:
                raise RuntimeError("server 创建任务响应缺少 id")

        content, file_name, content_type = _fetch_media(body.imageUrl)
        upload = server.upload_image(task_id, body.fileName or file_name, content, content_type)
        images = upload.get("data") or []
        image_info = images[0] if images else {}

        recognize: Dict[str, Any] = {"triggered": False}
        if body.triggerRecognize:
            job = server.recognize(task_id)
            job_id = job.get("jobId")
            if job_id is not None:
                final = _wait_job(server, job_id)
                recognize = {
                    "triggered": True,
                    "jobId": job_id,
                    "status": final.get("status"),
                    "progress": final.get("progress"),
                    "total": final.get("total"),
                    "done": final.get("done"),
                    "defectCount": final.get("defectCount"),
                }
            else:
                recognize = {"triggered": True, "status": "NO_JOB_ID", "raw": job}

        job_id = "MEDIA-" + uuid.uuid4().hex[:10]
        job_record = {
            "mediaJobId": job_id,
            "taskId": task_id,
            "taskCreated": task_created,
            "deviceSn": body.deviceSn,
            "fileName": body.fileName or file_name,
            "bytes": len(content),
            "contentType": content_type,
            "image": image_info,
            "recognize": recognize,
            "status": "SUCCESS" if not body.triggerRecognize or recognize.get("status") == "SUCCESS" else "PARTIAL",
            "elapsedMs": round((time.perf_counter() - started) * 1000.0, 1),
            "createdAt": now_text(),
        }
        MEDIA_JOBS[job_id] = job_record
        if len(MEDIA_JOBS) > 500:
            for stale in list(MEDIA_JOBS.keys())[:-500]:
                MEDIA_JOBS.pop(stale, None)
        _record_event("media_upload", body.deviceSn or "UNKNOWN", {
            "taskId": task_id, "mediaJobId": job_id, "fileName": job_record["fileName"],
        })
        logger.info("media 接入完成 task=%s bytes=%s recognize=%s", task_id, len(content), recognize.get("status"))
        return ok(job_record)
    except Exception as exc:  # noqa: BLE001 - 桥接层统一返回业务错误
        logger.exception("media 接入失败")
        return JSONResponse(status_code=200, content=fail(50000, "媒体接入失败: " + str(exc)))


@app.get("/v1/media/{media_job_id}", dependencies=[Depends(require_token)], summary="媒体任务状态")
def media_job(media_job_id: str) -> Dict[str, Any]:
    record = MEDIA_JOBS.get(media_job_id)
    if record is None:
        return JSONResponse(status_code=200, content=fail(40401, "媒体任务不存在"))
    return ok(record)


@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        loc = ".".join(str(part) for part in err.get("loc", []) if part != "body")
        errors.append({"field": loc or "body", "message": err.get("msg", "参数不合法")})
    return JSONResponse(status_code=200, content=fail(40001, "参数校验失败", {"errors": errors}))


@app.exception_handler(Exception)
async def unhandled_handler(request: Request, exc: Exception):
    logger.exception("桥接服务未处理异常 path=%s", request.url.path)
    return JSONResponse(status_code=500, content=fail(50000, "桥接服务内部错误"))


# --------------------------------------------------------------------- real DJI
class DjiCloudClient:
    """真实 DJI 上云 API 接入占位（生产替换本类，不改变 /v1/events 与 /v1/media 契约）。

    配置位（环境变量，见 config.example.env）：
        DJI_APP_ID / DJI_APP_KEY / DJI_APP_SECRET    上云 API 应用凭据
        DJI_MQTT_BROKER / DJI_MQTT_USERNAME / DJI_MQTT_PASSWORD   EMQX/上云 API Broker
        DJI_TOPIC_PREFIX=thing/product                主题前缀（以官方文档为准）

    订阅与回调（以官方 Cloud API 文档为准，主题名会随版本调整）：
        sys/product/{sn}/status                 设备上下线/拓扑
        thing/product/{sn}/osd                 机场/飞机实时状态
        thing/product/{sn}/events               任务进度、媒体上传进度、HMS 健康告警
        thing/product/{sn}/services             平台下发 flighttask_prepare/execute 等
        thing/product/{sn}/requests             属性/配置查询

    接入步骤：
        1. 用 MQTT 客户端（paho-mqtt/EMQX SDK）连接 Broker，按 AppKey 鉴权；
        2. 收到 status/events 后调用本文件 _record_event / MEDIA_JOBS 同构逻辑；
        3. 媒体由机场按上云 API 的 STS/S3 直传对象存储后，回调 POST /v1/media；
        4. 校验 DJI 签名（AppKey/AppSecret + timestamp + nonce）后放行，
           把 X-DJI-Token 作为内部服务令牌由网关注入；
        5. 直播走 RTMP/GB28181（docs/06 第 6 章），本桥接不转流。
    """

    def __init__(self) -> None:
        self.app_id = os.getenv("DJI_APP_ID", "")
        self.app_key = os.getenv("DJI_APP_KEY", "")
        self.app_secret = os.getenv("DJI_APP_SECRET", "")
        self.broker = MQTT_BROKER
        self.topic_prefix = TOPIC_PREFIX

    def start(self) -> None:  # pragma: no cover - 仅真实环境实现
        raise NotImplementedError("真实 DJI Cloud API 接入待部署环境配置后实现，见 README 第 5 节")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=os.getenv("DJI_HOST", "127.0.0.1"),
        port=int(os.getenv("DJI_PORT", "8101")),
        reload=False,
        log_level=os.getenv("DJI_LOG_LEVEL", "info").lower(),
    )
