import client from './client'

/** AI 服务聚合状态（server 代理 ai/） */
export function fetchAiStatus() {
  return client.get('/integration/ai/status')
}

/** 调用真实图像检测（server 代理 ai/v1/infer） */
export function runAiInfer(payload) {
  return client.post('/integration/ai/infer', payload)
}

/** DJI 桥接状态 */
export function fetchDjiStatus() {
  return client.get('/integration/dji/status')
}

/** DJI 最近事件 */
export function fetchDjiEvents() {
  return client.get('/integration/dji/events')
}

/** DJI 模拟事件上报 */
export function postDjiEvent(payload) {
  return client.post('/integration/dji/events', payload)
}

/** DJI 模拟媒体上传 + 触发识别 */
export function postDjiMedia(payload) {
  return client.post('/integration/dji/media', payload)
}
