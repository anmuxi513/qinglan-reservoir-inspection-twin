/** 字典与展示映射（前端统一口径） */
export const CATEGORY_MAP = {
  CR: '裂缝',
  SP: '渗漏/渗水',
  CS: '剥落/露筋',
  SL: '护坡塌陷/冲沟',
  MS: '金属结构锈蚀',
  JT: '止水失效',
  BI: '生物侵害',
  DF: '形变位移'
}
export const CATEGORY_OPTIONS = Object.keys(CATEGORY_MAP).map((value) => ({ value, label: CATEGORY_MAP[value] }))

export const LEVEL_OPTIONS = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ']
export const LEVEL_MAP = { 'Ⅰ': 'Ⅰ级（重大）', 'Ⅱ': 'Ⅱ级（较大）', 'Ⅲ': 'Ⅲ级（一般）', 'Ⅳ': 'Ⅳ级（轻微）' }
export const LEVEL_TAG = { 'Ⅰ': 'danger', 'Ⅱ': 'warning', 'Ⅲ': 'primary', 'Ⅳ': 'info' }

export const DEFECT_STATUS_MAP = {
  PENDING_REVIEW: '待复核',
  TODO: '待派单',
  PROCESSING: '处理中',
  CLOSED: '已闭环'
}
export const DEFECT_STATUS_OPTIONS = Object.keys(DEFECT_STATUS_MAP).map((value) => ({ value, label: DEFECT_STATUS_MAP[value] }))
export const DEFECT_STATUS_TAG = { PENDING_REVIEW: 'warning', TODO: 'danger', PROCESSING: 'primary', CLOSED: 'success' }

export const TASK_STATUS_MAP = {
  PENDING: '待执行',
  ASSIGNED: '已派发',
  PROCESSING: '执行中',
  REVIEWING: '待复核',
  DONE: '已完成',
  COMPLETED: '已完成',
  CANCELED: '已取消'
}
export const TASK_STATUS_TAG = {
  PENDING: 'info',
  ASSIGNED: 'info',
  PROCESSING: 'warning',
  REVIEWING: 'warning',
  DONE: 'success',
  COMPLETED: 'success',
  CANCELED: 'danger'
}
export const TASK_TYPE_MAP = { DRONE: '无人机巡检', MANUAL: '人工巡检', ROUTINE: '日常巡检' }

export const ALARM_LEVEL_MAP = { RED: '紧急', ORANGE: '重要', YELLOW: '一般', BLUE: '提示' }
export const ALARM_LEVEL_TAG = { RED: 'danger', ORANGE: 'warning', YELLOW: 'warning', BLUE: 'info' }
export const ALARM_LEVEL_COLOR = { RED: '#ef4444', ORANGE: '#f59e0b', YELLOW: '#facc15', BLUE: '#60a5fa' }
export const ALARM_STATUS_MAP = { UNREAD: '未处理', ACKED: '已确认' }

export function formatCategory(code) {
  return CATEGORY_MAP[code] || code || '—'
}
export function formatLevel(level) {
  return level ? level + '级' : '—'
}
export function formatDefectStatus(status) {
  return DEFECT_STATUS_MAP[status] || status || '—'
}
export function formatTaskStatus(status) {
  return TASK_STATUS_MAP[status] || status || '—'
}
export function formatSize(size) {
  if (!size) return '—'
  if (size.lengthMm) return size.lengthMm + ' mm × ' + (size.widthMm || 0) + ' mm'
  if (size.areaM2) return size.areaM2 + ' ㎡'
  return '—'
}
export function formatConfidence(value) {
  if (value === null || value === undefined || value === '') return '—'
  return (Number(value) * 100).toFixed(0) + '%'
}
export function formatDateTime(value) {
  return value || '—'
}
