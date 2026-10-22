# integration · 外部系统接入

| 目录 | 作用 | 端口 |
|---|---|---|
| [dji/](dji/) | DJI 上云 API / 机场接入桥接 + 模拟器：设备上线、事件、媒体上传、触发 server 识别 | 8101 |

启动：

```powershell
cd integration\dji
python -m pip install -r requirements.txt
python main.py
# 模拟设备：python simulator.py --server http://127.0.0.1:8080
```

真实 DJI 硬件需要 AppKey/机场/MQTT 与上云 API 签名；当前实现为桥接契约 + 模拟器，替换点见 dji/README.md。
