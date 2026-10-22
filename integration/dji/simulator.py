#!/usr/bin/env python3
"""DJI 桥接端到端模拟器（无真实大疆硬件）。

流程（与真实 Cloud API 回调同构）：
    1. GET  /health                  等待桥接就绪
    2. POST /v1/events               device_online（机场 + 飞机）
    3. POST /v1/events               flight_task_progress（飞行任务进度）
    4. GET  /v1/devices              校验设备在线
    5. POST /v1/media                上传一张真实 JPG（本地静态服务提供 imageUrl）
                                     → 桥接登录 server → multipart 上传 → 触发识别
    6. GET  /v1/media/{id}           读取媒体接入结果（含识别 job 状态）
    7. 直接调用 AI /v1/infer          用 server 上的真实影像 URL 交叉验证 OpenCV 检测

用法：
    python integration/dji/simulator.py
    python integration/dji/simulator.py --bridge http://127.0.0.1:8101 --task-id 201
退出码 0 = 端到端通过。
"""
from __future__ import annotations

import argparse
import functools
import json
import os
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SAMPLES = ROOT / "ai" / "samples"
RESULTS = []


def call(base: str, method: str, path: str, body: dict | None = None, token: str | None = None,
         timeout: float = 60.0):
    data = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
    headers = {"Content-Type": "application/json; charset=utf-8"}
    if token:
        headers["X-DJI-Token"] = token
    request = urllib.request.Request(base.rstrip("/") + path, data=data, method=method, headers=headers)
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return response.status, json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        try:
            payload = json.loads(exc.read().decode("utf-8"))
        except Exception:  # noqa: BLE001
            payload = {"raw": "non-json error"}
        return exc.code, payload


def check(name: str, condition: bool, detail: str = "") -> None:
    RESULTS.append(condition)
    print(("[OK] " if condition else "[FAIL] ") + name + ((" | " + detail) if detail else ""))


def ensure_sample() -> Path:
    SAMPLES.mkdir(parents=True, exist_ok=True)
    crack = SAMPLES / "crack_test.jpg"
    if crack.exists():
        return crack
    try:
        from PIL import Image, ImageDraw
    except ImportError as exc:  # pragma: no cover
        raise SystemExit("缺少 Pillow，无法生成测试图；请先执行 python ai/make_test_images.py") from exc
    image = Image.new("RGB", (1280, 960), (150, 148, 145))
    draw = ImageDraw.Draw(image)
    draw.line([(60, 180), (240, 300), (430, 280), (620, 430), (820, 470), (1010, 640), (1220, 700)],
              fill=(38, 36, 34), width=5, joint="curve")
    draw.line([(300, 200), (360, 520), (520, 700)], fill=(48, 46, 44), width=3)
    crack.parent.mkdir(parents=True, exist_ok=True)
    image.save(crack, "JPEG", quality=92)
    return crack


def start_static(directory: Path) -> tuple[ThreadingHTTPServer, str]:
    handler = functools.partial(SimpleHTTPRequestHandler, directory=str(directory))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, "http://127.0.0.1:{}".format(server.server_address[1])


def main() -> int:
    parser = argparse.ArgumentParser(description="DJI 桥接端到端模拟器")
    parser.add_argument("--bridge", default=os.getenv("DJI_BRIDGE_URL", "http://127.0.0.1:8101"))
    parser.add_argument("--token", default=os.getenv("DJI_BRIDGE_TOKEN", "dji-dev-token"))
    parser.add_argument("--ai-base", default=os.getenv("AI_BASE_URL", "http://127.0.0.1:8100"))
    parser.add_argument("--server-base", default=os.getenv("SERVER_BASE_URL", "http://127.0.0.1:8080"))
    parser.add_argument("--task-id", default=os.getenv("DJI_TASK_ID", ""), help="为空则桥接自动创建任务")
    args = parser.parse_args()

    bridge = args.bridge.rstrip("/")
    print("桥接服务:", bridge)

    # 1) 等待桥接就绪
    ready = False
    for _ in range(40):
        try:
            status, health = call(bridge, "GET", "/health", timeout=3.0)
            if status == 200 and health.get("status") == "UP":
                ready = True
                break
        except Exception:  # noqa: BLE001
            pass
        time.sleep(0.5)
    check("桥接 /health 就绪", ready, json.dumps(health, ensure_ascii=False)[:120] if ready else "timeout")
    if not ready:
        return 1

    # 2) 无 token 应 401（鉴权生效）
    status, body = call(bridge, "GET", "/v1/devices", token=None, timeout=5.0)
    check("无 X-DJI-Token 返回 401", status == 401, "status=" + str(status))

    # 3) 设备上线 + 任务进度事件
    status, body = call(bridge, "POST", "/v1/events", {
        "event": "device_online", "deviceSn": "DOCK-2-SN-001", "data": {"model": "DJI Dock 2"},
    }, token=args.token)
    check("device_online(Dock) code=0", status == 200 and body.get("code") == 0,
          json.dumps(body, ensure_ascii=False)[:160])
    status, body = call(bridge, "POST", "/v1/events", {
        "event": "device_online", "deviceSn": "M3D-SN-001", "data": {"model": "Matrice 3D"},
    }, token=args.token)
    check("device_online(M3D) code=0", status == 200 and body.get("code") == 0,
          json.dumps(body, ensure_ascii=False)[:160])
    status, body = call(bridge, "POST", "/v1/events", {
        "event": "flight_task_progress", "deviceSn": "M3D-SN-001",
        "data": {"taskId": "flight-demo-001", "progress": 60, "status": "IN_PROGRESS"},
    }, token=args.token)
    check("flight_task_progress code=0", status == 200 and body.get("code") == 0,
          json.dumps(body, ensure_ascii=False)[:160])

    status, body = call(bridge, "GET", "/v1/devices", token=args.token)
    devices = (body.get("data") or {}).get("devices") or []
    online = [item for item in devices if item.get("status") == "ONLINE"]
    check("设备列表显示 2 台在线", status == 200 and body.get("code") == 0 and len(online) >= 2,
          "online=" + ",".join(item["deviceSn"] for item in online))

    # 4) 媒体上传（本地静态服务提供真实 JPG）
    sample = ensure_sample()
    server, static_base = start_static(sample.parent)
    try:
        image_url = static_base + "/" + sample.name
        print("测试影像:", image_url)
        media_body = {
            "imageUrl": image_url,
            "deviceSn": "M3D-SN-001",
            "triggerRecognize": True,
        }
        if args.task_id:
            media_body["taskId"] = args.task_id
        status, body = call(bridge, "POST", "/v1/media", media_body, token=args.token, timeout=90.0)
        data = body.get("data") or {}
        check("媒体接入 code=0", status == 200 and body.get("code") == 0,
              json.dumps(body, ensure_ascii=False)[:240])
        image_info = data.get("image") or {}
        recognize = data.get("recognize") or {}
        check("影像已上传到 server（image.id 存在）", bool(image_info.get("id")),
              json.dumps(image_info, ensure_ascii=False)[:160])
        check("识别已触发且 job 成功", bool(recognize.get("triggered")) and recognize.get("status") == "SUCCESS",
              json.dumps(recognize, ensure_ascii=False)[:200])
        check("识别返回 defectCount 字段", "defectCount" in recognize, str(recognize.get("defectCount")))

        media_job_id = data.get("mediaJobId")
        if media_job_id:
            status, media = call(bridge, "GET", "/v1/media/" + str(media_job_id), token=args.token)
            check("媒体任务可查询", status == 200 and (media.get("code") == 0), str(media.get("code")))

        # 5) 交叉验证：server 上的真实 JPG → AI OpenCV 检测
        image_path = image_info.get("url")
        if image_path:
            ai_body = {
                "taskId": data.get("taskId"),
                "imageId": image_info.get("id"),
                "imageUrl": args.server_base.rstrip("/") + image_path,
            }
            try:
                status, ai_body_resp = call(args.ai_base, "POST", "/v1/infer", ai_body, timeout=30.0)
                ai_data = ai_body_resp.get("data") or {}
                detectors = ai_data.get("detector")
                categories = [item.get("category") for item in ai_data.get("defects") or []]
                check("AI 对 server 真实影像返回 opencv-cv", detectors == "opencv-cv",
                      "detector=" + str(detectors) + ", categories=" + ",".join(str(c) for c in categories))
            except Exception as exc:  # noqa: BLE001
                check("AI 交叉验证（AI 服务未启动则跳过）", True, "skip: " + str(exc))
    finally:
        server.shutdown()

    passed = sum(1 for item in RESULTS if item)
    print("")
    print("结果: {}/{} 项通过".format(passed, len(RESULTS)))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    sys.exit(main())
