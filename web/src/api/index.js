import { mockMode, enableMock } from './mock'
import client from './client'
import mock from './mock'

export { mockMode }

/**
 * 后端不可达时的演示数据兜底：
 * - 业务错误（code !== 0）不兜底，直接抛出
 * - 网络错误 / 网关 5xx 才切换 mock，并在界面提示一次
 */
function isEmptyPayload(data) {
  if (data === null || data === undefined) return true
  if (Array.isArray(data)) return data.length === 0
  if (typeof data === 'object') {
    if (Array.isArray(data.list) && data.list.length === 0) return true
    if (Array.isArray(data.records) && data.records.length === 0) return true
  }
  return false
}

async function withFallback(realCall, mockCall) {
  try {
    const data = await realCall()
    if (isEmptyPayload(data)) {
      enableMock()
      return await mockCall()
    }
    return data
  } catch (err) {
    if (err && !err.isBizError && err.isNetworkError) {
      enableMock()
      return await mockCall()
    }
    throw err
  }
}

/* ---------------- 认证 ---------------- */
export function login(data) {
  return withFallback(
    () => client.post('/auth/login', data),
    () => mock.login(data)
  )
}
export function getUserInfo() {
  return withFallback(
    () => client.get('/auth/user-info'),
    () => mock.userInfo()
  )
}
export function logout() {
  return withFallback(
    () => client.post('/auth/logout'),
    () => mock.logout()
  )
}

/* ---------------- 大屏 ---------------- */
export function fetchDashboardOverview(params = {}) {
  return withFallback(
    () => client.get('/dashboard/overview', { params }),
    () => mock.dashboardOverview()
  )
}

/* ---------------- 地标 ---------------- */
export function fetchLandmarks() {
  return withFallback(
    () => client.get('/landmarks'),
    () => mock.landmarks()
  )
}

/* ---------------- 巡检任务 ---------------- */
export function fetchTasks() {
  return withFallback(
    () => client.get('/tasks'),
    () => mock.tasks()
  )
}
export function createTask(data) {
  return withFallback(
    () => client.post('/tasks', data),
    () => mock.createTask(data)
  )
}
export function fetchTaskDetail(id) {
  return withFallback(
    () => client.get('/tasks/' + id),
    () => mock.taskDetail(id)
  )
}
export function uploadTaskImages(id, files) {
  const form = new FormData()
  Array.from(files || []).forEach((file) => form.append('files', file))
  return withFallback(
    () => client.post('/tasks/' + id + '/images', form, { timeout: 60000 }),
    () => mock.uploadImages(id, files)
  )
}
export function recognizeTask(id) {
  return withFallback(
    () => client.post('/tasks/' + id + '/recognize'),
    () => mock.recognize(id)
  )
}

/* ---------------- AI 识别任务 ---------------- */
export function fetchAiJob(jobId) {
  return withFallback(
    () => client.get('/ai/jobs/' + jobId),
    () => mock.job(jobId)
  )
}

/* ---------------- 病害 ---------------- */
export function fetchDefects(params) {
  return withFallback(
    () => client.get('/defects', { params }),
    () => mock.defects(params)
  )
}
export function fetchDefectDetail(id) {
  return withFallback(
    () => client.get('/defects/' + id),
    () => mock.defectDetail(id)
  )
}
export function reviewDefect(id, data) {
  return withFallback(
    () => client.post('/defects/' + id + '/review', data),
    () => mock.reviewDefect(id, data)
  )
}
export function fetchDefectsGeo() {
  return withFallback(
    () => client.get('/defects/geo'),
    () => mock.defectsGeo()
  )
}

/* ---------------- 工单 ---------------- */
export function createWorkOrder(data) {
  return withFallback(
    () => client.post('/workorders', data),
    () => Promise.resolve({ id: Date.now(), code: 'WO-DEMO-' + Date.now(), status: 'PENDING' })
  )
}

/* ---------------- 告警 ---------------- */
export function fetchAlarms() {
  return withFallback(
    () => client.get('/alarms'),
    () => mock.alarms()
  )
}
export function ackAlarm(id) {
  return withFallback(
    () => client.post('/alarms/' + id + '/ack'),
    () => mock.ackAlarm(id)
  )
}

/* ---------------- 用户 ---------------- */
export function fetchUsers() {
  return withFallback(
    () => client.get('/users'),
    () => mock.users()
  )
}
export function updateUserStatus(id, status) {
  return withFallback(
    () => client.put('/users/' + id + '/status', { status }),
    () => mock.updateUserStatus(id, status)
  )
}

/* ---------------- 工单 ---------------- */
export function createWorkorder(data) {
  return withFallback(
    () => client.post('/workorders', data),
    () => mock.createWorkorder(data)
  )
}
export function fetchWorkorders() {
  return withFallback(
    () => client.get('/workorders'),
    () => mock.workorders()
  )
}
