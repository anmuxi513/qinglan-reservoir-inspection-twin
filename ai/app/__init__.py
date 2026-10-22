"""平台 · AI 推理服务应用包。

- schemas.py：Pydantic 请求/响应模型（与 server/docs 08 契约对齐）
- model_service.py：模型注册表、加载桩、确定性 mock 推理、真实模型接入点
"""

__all__ = ["schemas", "model_service"]
