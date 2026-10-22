#!/usr/bin/env python3
"""Dev-only mock AI service for verifying server's optional remote AI (ai.remote.*).

No third-party dependency: python standard library only.
Usage:
    python deploy/dev/mock-ai.py            # listen 0.0.0.0:8100
Endpoints:
    GET  /v1/health   -> {"status": "ok"}
    GET  /v1/models   -> {"models": [...]}
    POST /v1/infer    -> {"defects": [ ... ]}   (same defect fields as the server)
"""
import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

DEFECTS = [
    {
        "category": "CR",
        "level": "Ⅱ",
        "confidence": 0.96,
        "part": "下游坝坡",
        "station": "K0+233",
        "size": {"lengthMm": 1500.0, "widthMm": 3.1, "areaM2": 0.0047},
        "aiAdvice": "远程AI服务返回的演示病害（mock），建议现场复核后处置",
        "geo": {
            "lon": 118.6408,
            "lat": 30.2136,
            "elev": 112.3,
            "enu": [50.0, 15.0, -21.0],
            "normal": [0.0, 0.87, 0.5],
            "decal": {"width": 3.0, "height": 0.4, "rotation": 12.0},
        },
    }
]


class Handler(BaseHTTPRequestHandler):
    def _json(self, payload, status=200):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.startswith("/v1/health"):
            self._json({"status": "ok", "service": "mock-ai", "version": "0.1.0"})
        elif self.path.startswith("/v1/models"):
            self._json({"models": [{"name": "mock-yolov8-seg", "version": "0.1.0"}]})
        else:
            self._json({"error": "not found"}, 404)

    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        try:
            payload = json.loads(raw.decode("utf-8"))
        except Exception:
            payload = {}
        if self.path.startswith("/v1/infer"):
            image = payload.get("image") or {}
            print("[mock-ai] infer task=%s image=%s" % (payload.get("taskId"), image.get("id")), flush=True)
            self._json({"defects": DEFECTS, "model": {"name": "mock-yolov8-seg", "version": "0.1.0"}})
        else:
            self._json({"error": "not found"}, 404)

    def log_message(self, fmt, *args):
        print("[mock-ai] " + (fmt % args), flush=True)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8100
    print("[mock-ai] listening on 0.0.0.0:%d" % port, flush=True)
    ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()
