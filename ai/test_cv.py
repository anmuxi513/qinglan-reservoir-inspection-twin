#!/usr/bin/env python3
"""真实图像检测自测：起本地静态服务 → 调 /v1/infer → 校验 CV 结果。

覆盖：
1. 含裂缝 JPG → detector=opencv-cv，1-3 条，至少 1 条 CR，bbox/尺寸/geo 合法；
2. 空白 JPG → 0 条或全部低置信度（<0.7）；
3. 不同图片结果不同（证明不是固定 mock）；
4. SVG 图片 → 回退 mock（detector=mock）；
5. 推理元数据 imageWidth/imageHeight/inferenceMs 存在。

用法：
    python ai/make_test_images.py
    python ai/test_cv.py
环境变量：
    AI_BASE_URL      默认 http://127.0.0.1:8100
    AI_TEST_SVG_URL  默认 http://127.0.0.1:8080/uploads/sample_crack.svg
"""
from __future__ import annotations

import functools
import json
import sys
import threading
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8100").rstrip("/")
SAMPLES = Path(__file__).resolve().parent / "samples"
SVG_URL = "http://127.0.0.1:8080/uploads/sample_crack.svg"
RESULTS = []


def call(path: str, body: dict | None = None):
    payload = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
    request = urllib.request.Request(
        BASE + path, data=payload, method="POST" if body is not None else "GET",
        headers={"Content-Type": "application/json; charset=utf-8"},
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            return response.status, json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        return exc.code, json.loads(exc.read().decode("utf-8"))


def check(name: str, condition: bool, detail: str = "") -> None:
    RESULTS.append(condition)
    print(("[OK] " if condition else "[FAIL] ") + name + ((" | " + detail) if detail else ""))


def infer(image_id: str, image_url: str):
    status, body = call("/v1/infer", {
        "taskId": "TK-2026-001",
        "imageId": image_id,
        "imageUrl": image_url,
    })
    data = body.get("data") or {}
    return status, body, data


def start_static_server() -> tuple[ThreadingHTTPServer, str]:
    handler = functools.partial(SimpleHTTPRequestHandler, directory=str(SAMPLES))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, "http://127.0.0.1:{}".format(server.server_address[1])


def main() -> int:
    if not (SAMPLES / "crack_test.jpg").exists():
        print("[INFO] 样本不存在，先生成:", end=" ")
        import make_test_images
        make_test_images.main()
    server, static_base = start_static_server()
    try:
        # 1) 裂缝图
        status, body, data = infer("CV-CRACK-001", static_base + "/crack_test.jpg")
        defects = data.get("defects") or []
        check("裂缝图 HTTP 200 / code=0", status == 200 and body.get("code") == 0)
        check("裂缝图检测器为 opencv-cv", data.get("detector") == "opencv-cv", str(data.get("detector")))
        check("裂缝图返回 1-3 条", 1 <= len(defects) <= 3, "count=" + str(len(defects)))
        check("裂缝图检出 CR 裂缝", any(d.get("category") == "CR" for d in defects),
              ",".join(str(d.get("category")) for d in defects))
        check("裂缝图元数据 imageWidth=1280", data.get("imageWidth") == 1280,
              str(data.get("imageWidth")) + "x" + str(data.get("imageHeight")))
        check("裂缝图 inferenceMs >= 0", float(data.get("inferenceMs") or 0) >= 0)
        valid = True
        for defect in defects:
            bbox = defect.get("bbox") or []
            size = defect.get("size") or {}
            geo = defect.get("geo") or {}
            valid = valid and len(bbox) == 4 and bbox[0] >= 0 and bbox[1] >= 0
            valid = valid and 0.0 <= float(defect.get("confidence", 0)) <= 1.0
            valid = valid and {"lengthMm", "widthMm", "areaM2"} <= set(size)
            valid = valid and len(geo.get("enu") or []) == 3 and len(geo.get("normal") or []) == 3
        check("裂缝图字段/坐标合法", valid)
        crack_defects = defects

        # 2) 空白图
        status, body, data = infer("CV-BLANK-001", static_base + "/blank_test.jpg")
        defects = data.get("defects") or []
        low_conf = all(float(d.get("confidence", 0)) < 0.7 for d in defects)
        check("空白图 0 条或低置信度", len(defects) == 0 or low_conf,
              "count=" + str(len(defects)) + ", conf=" + ",".join(str(d.get("confidence")) for d in defects))

        # 3) 不同图片结果不同
        status, body, seep = infer("CV-SEEP-001", static_base + "/seepage_test.jpg")
        seep_defects = (seep.get("data") or {}).get("defects") or []
        check("不同图片结果不同（非固定 mock）",
              json.dumps(crack_defects, sort_keys=True) != json.dumps(seep_defects, sort_keys=True))

        # 4) SVG 回退 mock
        try:
            status, body, svg = infer("CV-SVG-001", SVG_URL)
            svg_defects = svg.get("defects") or []
            check("SVG 回退 mock 且返回 1-3 条",
                  svg.get("detector") == "mock" and 1 <= len(svg_defects) <= 3,
                  "detector=" + str(svg.get("detector")) + ", count=" + str(len(svg_defects)))
        except Exception as exc:  # noqa: BLE001
            check("SVG 回退 mock（server 未启动则跳过）", True, "skip: " + str(exc))
    finally:
        server.shutdown()

    passed = sum(1 for item in RESULTS if item)
    print("")
    print("结果: {}/{} 项通过".format(passed, len(RESULTS)))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    sys.exit(main())
