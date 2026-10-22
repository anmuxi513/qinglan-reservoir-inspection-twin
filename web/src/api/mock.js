/**
 * 演示数据兜底模块（仅当后端 /api 不可达时启用）
 * 说明：正常联调时所有请求均走真实后端；后端未启动时前端自动切换本模块，
 * 保证页面可预览、可交互（数据为 mock，刷新后恢复初始状态）。
 */
import { ref } from 'vue'

export const mockMode = ref(false)

export function enableMock() {
  mockMode.value = true
}

export function isMockMode() {
  return mockMode.value
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms || 100))
const clone = (value) => JSON.parse(JSON.stringify(value))
function bizError(message) {
  const err = new Error(message)
  err.isBizError = true
  return err
}

function svgImage(title, hue) {
  const h = hue || 190
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="hsl(' + h + ',24%,32%)"/>' +
    '<stop offset="1" stop-color="hsl(' + h + ',28%,16%)"/></linearGradient></defs>' +
    '<rect width="640" height="400" fill="url(#g)"/>' +
    '<g stroke="rgba(230,241,255,.10)" stroke-width="1">' +
    '<path d="M0 100h640M0 200h640M0 300h640"/><path d="M160 0v400M320 0v400M480 0v400"/></g>' +
    '<path d="M118 34 L152 150 L128 262 L172 384" fill="none" stroke="rgba(8,12,14,.88)" stroke-width="6"/>' +
    '<path d="M108 56 L142 172 L118 284 L162 372" fill="none" stroke="rgba(220,240,245,.24)" stroke-width="2"/>' +
    '<path d="M300 210 q30 -18 60 0 t60 0" fill="none" stroke="rgba(120,235,255,.35)" stroke-width="3"/>' +
    '<rect x="20" y="20" width="270" height="28" rx="4" fill="rgba(4,18,31,.72)"/>' +
    '<text x="34" y="39" fill="#9fe7f5" font-size="13" font-family="Microsoft YaHei, sans-serif">' +
    title +
    '</text></svg>'
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}

/* ============================== 工程 / 地标 ============================== */
const project = {
  id: 1,
  name: '青岚水库',
  type: '中型水库',
  totalCapacity: 1.28,
  damHeight: 46.8,
  damLength: 520,
  normalLevel: 132.6,
  currentLevel: 132.42
}

const water = {
  level: 132.42,
  capacity: 1.19,
  rainfall: 12.6,
  inflow: 38.5,
  outflow: 20.2
}

const LANDMARK_NAMES = [
  ['主坝', '挡水建筑物', 133.8],
  ['副坝', '挡水建筑物', 138.6],
  ['溢洪道', '泄水建筑物', 129.8],
  ['溢洪道闸门', '金属结构', 131.0],
  ['输水洞进口', '输水建筑物', 121.5],
  ['输水洞出口', '输水建筑物', 117.8],
  ['坝后电站', '发电建筑物', 118.4],
  ['管理房', '附属设施', 120.6],
  ['水文站', '附属设施', 128.2],
  ['量水堰', '附属设施', 117.2],
  ['坝顶道路', '附属设施', 133.8],
  ['监测设施', '监测设施', 132.4]
]

const landmarks = LANDMARK_NAMES.map((item, index) => ({
  id: index + 1,
  code: 'LM-QL-' + String(index + 1).padStart(2, '0'),
  name: item[0],
  category: item[1],
  lon: Number((119.1234 + index * 0.0008).toFixed(6)),
  lat: Number((29.5678 + index * 0.0006).toFixed(6)),
  elev: item[2],
  status: index === 3 || index === 8 ? 'WARNING' : 'NORMAL',
  modelType: index <= 5 ? 'BIM' : 'PHOTOGRAMMETRY'
}))

/* ============================== 用户 ============================== */
const users = [
  { id: 1, username: 'admin', name: '系统管理员', role: 'admin', roleName: '超级管理员', dept: '信息科', status: 1, lastLogin: '2026-10-21 10:12:44' },
  { id: 2, username: 'unitadmin', name: '周明', role: 'unit', roleName: '单位管理员', dept: '水库管理处', status: 1, lastLogin: '2026-10-21 09:20:37' },
  { id: 3, username: 'manager', name: '李建国', role: 'manager', roleName: '工程管理员（技术负责人）', dept: '工程管理科', status: 1, lastLogin: '2026-10-21 09:48:10' },
  { id: 4, username: 'inspector', name: '王晓东', role: 'inspector', roleName: '巡检员（含飞手）', dept: '工程管理科', status: 1, lastLogin: '2026-10-21 08:55:02' },
  { id: 5, username: 'duty', name: '张敏', role: 'duty', roleName: '值班调度员', dept: '调度中心', status: 1, lastLogin: '2026-10-21 08:41:19' },
  { id: 6, username: 'leader', name: '刘志远', role: 'leader', roleName: '单位领导', dept: '水库管理处', status: 1, lastLogin: '2026-10-20 21:35:28' },
  { id: 7, username: 'expert', name: '陈静', role: 'expert', roleName: '只读专家 / 访客', dept: '外部专家库', status: 1, lastLogin: '2026-10-21 08:02:53' },
  { id: 8, username: 'zhaolei', name: '赵磊', role: 'algo', roleName: '算法工程师', dept: '算法中心', status: 0, lastLogin: '2026-10-20 16:10:33' }
]

const DEMO_ACCOUNTS = {
  admin: { password: 'admin123' },
  manager: { password: 'demo123' },
  inspector: { password: 'demo123' },
  duty: { password: 'demo123' },
  leader: { password: 'demo123' },
  expert: { password: 'demo123' }
}

/* ============================== 病害 ============================== */
const CATEGORY_PLAN = [
  { code: 'CR', name: '裂缝', count: 12, parts: ['主坝', '副坝', '溢洪道', '坝顶道路'], landmarkBase: 1, hue: 190, advice: '建议采用环氧树脂灌浆封闭处理，汛后完成并复检' },
  { code: 'SP', name: '渗漏', count: 4, parts: ['主坝', '副坝', '输水洞进口'], landmarkBase: 5, hue: 12, advice: '建议加密渗流观测并实施导渗处理，观察 7 天' },
  { code: 'CS', name: '剥落', count: 3, parts: ['溢洪道', '坝后电站', '管理房'], landmarkBase: 3, hue: 34, advice: '建议凿除松散层后采用聚合物砂浆修补' },
  { code: 'MS', name: '金属结构锈蚀', count: 2, parts: ['溢洪道闸门', '输水洞出口'], landmarkBase: 4, hue: 270, advice: '建议除锈后重新涂装，检查止水带压缩量' },
  { code: 'SL', name: '护坡塌陷', count: 1, parts: ['主坝'], landmarkBase: 1, hue: 48, advice: '建议回填夯实并恢复护坡，汛前完成' },
  { code: 'JT', name: '止水失效', count: 1, parts: ['输水洞进口'], landmarkBase: 5, hue: 205, advice: '建议更换止水带并做通水试验' }
]

const STATUS_PLAN = ['PENDING_REVIEW', 'PENDING_REVIEW', 'PENDING_REVIEW', 'PENDING_REVIEW', 'PENDING_REVIEW', 'TODO', 'TODO', 'TODO', 'TODO', 'PROCESSING', 'PROCESSING', 'PROCESSING', 'PROCESSING', 'PROCESSING', 'CLOSED', 'CLOSED', 'CLOSED', 'CLOSED', 'CLOSED', 'CLOSED', 'CLOSED', 'CLOSED', 'CLOSED']
const LEVELS = ['Ⅰ', 'Ⅱ', 'Ⅱ', 'Ⅲ', 'Ⅲ', 'Ⅳ']

const defects = []
let defectId = 0
let defectNo = 0
CATEGORY_PLAN.forEach((plan) => {
  for (let i = 0; i < plan.count; i += 1) {
    defectId += 1
    defectNo += 1
    const id = defectId
    const status = STATUS_PLAN[(defectNo - 1) % STATUS_PLAN.length]
    const level = LEVELS[(defectNo * 3) % LEVELS.length]
    const part = plan.parts[i % plan.parts.length]
    const station = '0+' + String(120 + i * 60).padStart(3, '0')
    const foundDay = 21 - Math.floor((defectNo - 1) / 2)
    const found = '2026-10-' + String(foundDay < 10 ? '0' + foundDay : foundDay) + ' ' + String(8 + (i % 9)).padStart(2, '0') + ':' + String((i * 7) % 60).padStart(2, '0')
    const confidence = Number((0.82 + ((defectNo * 7) % 16) / 100).toFixed(2))
    const lengthMm = plan.code === 'CR' ? 900 + i * 120 : null
    const widthMm = plan.code === 'CR' ? Number((0.3 + (i % 5) * 0.1).toFixed(1)) : null
    const areaM2 = plan.code === 'CR' ? null : Number((0.3 + i * 0.25).toFixed(2))
    defects.push({
      id,
      code: 'HC-D-2026-' + String(1000 + id),
      category: plan.code,
      categoryName: plan.name,
      level,
      status,
      confidence,
      part,
      station,
      size: { lengthMm, widthMm, areaM2 },
      foundTime: found,
      imageId: 1000 + id,
      imageUrl: svgImage(plan.name + ' · ' + part + ' ' + station, plan.hue),
      landmarkId: plan.landmarkBase,
      aiAdvice: plan.advice,
      geo: {
        lon: Number((119.1234 + id * 0.00012).toFixed(6)),
        lat: Number((29.5678 + id * 0.00009).toFixed(6)),
        elev: Number((117 + (id % 14) * 1.1).toFixed(2)),
        enu: [Number((id * 1.6).toFixed(2)), Number((id * 0.8).toFixed(2)), Number(((id % 6) * 0.4).toFixed(2))],
        normal: [0, 0, 1],
        decal: { width: 2.4, height: 1.2, rotation: Number((0.2 + (id % 4) * 0.1).toFixed(2)) }
      }
    })
  }
})

const defectCategories = [
  { name: '裂缝', value: 12 },
  { name: '渗漏', value: 4 },
  { name: '剥落', value: 3 },
  { name: '锈蚀', value: 2 },
  { name: '其他', value: 2 }
]

/* ============================== 巡检任务 ============================== */
const tasks = [
  { id: 1, code: 'XJ-2026-001', name: '2026年汛后巡检', type: 'DRONE', status: 'COMPLETED', progress: 100, imageCount: 1286, defectCount: 23, assignee: '王晓东', planDate: '2026-10-12', createTime: '2026-10-10 09:00:00' },
  { id: 2, code: 'XJ-2026-002', name: '主坝坝顶月度巡检', type: 'MANUAL', status: 'PROCESSING', progress: 64, imageCount: 86, defectCount: 3, assignee: '李建国', planDate: '2026-10-20', createTime: '2026-10-18 14:20:00' },
  { id: 3, code: 'XJ-2026-003', name: '溢洪道闸门专项检查', type: 'DRONE', status: 'PENDING', progress: 0, imageCount: 0, defectCount: 0, assignee: '王晓东', planDate: '2026-10-25', createTime: '2026-10-21 08:30:00' },
  { id: 4, code: 'XJ-2026-004', name: '坝后渗流区重点复查', type: 'MANUAL', status: 'COMPLETED', progress: 100, imageCount: 42, defectCount: 2, assignee: '孙飞', planDate: '2026-10-08', createTime: '2026-10-06 10:10:00' }
]

const taskImages = [
  { id: 101, name: 'QYXJ-2026-1014_主坝_0142.jpg', url: svgImage('主坝下游坡 · 0142', 190), status: 'RECOGNIZED' },
  { id: 102, name: 'QYXJ-2026-1014_主坝_0143.jpg', url: svgImage('主坝坝顶 · 0143', 200), status: 'RECOGNIZED' },
  { id: 103, name: 'QYXJ-2026-1013_溢洪道_0308.jpg', url: svgImage('溢洪道闸室 · 0308', 34), status: 'RECOGNIZED' },
  { id: 104, name: 'QYXJ-2026-1012_电站_0411.jpg', url: svgImage('坝后电站 · 0411', 280), status: 'PENDING' },
  { id: 105, name: 'QYXJ-2026-1012_输水洞_0533.jpg', url: svgImage('输水洞进口 · 0533', 205), status: 'PENDING' },
  { id: 106, name: 'QYXJ-2026-1011_量水堰_0619.jpg', url: svgImage('量水堰 · 0619', 160), status: 'PENDING' }
]

const jobs = {}

/* ============================== 告警 / 工单 ============================== */
const alarms = [
  { id: 1, level: 'ORANGE', title: '坝后渗水流量持续上升', content: '主坝 0+460 坝后排水沟，24h 上升 0.4 L/s，未超控制值 2.5 L/s，建议加密观测', time: '2026-10-21 10:12:00', status: 'UNREAD', sensor: '渗流量计 FL-03' },
  { id: 2, level: 'YELLOW', title: '2# 闸门门叶锈蚀', content: '溢洪道 2# 弧形闸门门叶底部锈蚀面积约 0.6 ㎡，建议汛后防腐处理', time: '2026-10-21 09:48:00', status: 'UNREAD', sensor: '视频巡检 AI' },
  { id: 3, level: 'BLUE', title: '水文站视频信号中断', content: '水文站 2# 摄像机离线 42 分钟，水位雨量数据正常', time: '2026-10-21 09:36:00', status: 'UNREAD', sensor: '视频通道 CAM-09' },
  { id: 4, level: 'RED', title: '库水位接近汛限水位', content: '当前 132.42m，汛限水位 132.80m，入流 38.5 m³/s 持续增大，请值班加强监视', time: '2026-10-21 08:20:00', status: 'ACKED', sensor: '水位计 WL-01' }
]

const workorders = [
  { id: 1, code: 'WO-2026-0001', defectId: 2, assignee: '王建国', deadline: '2026-10-28', status: 'PROCESSING', createTime: '2026-10-14 10:00:00' },
  { id: 2, code: 'WO-2026-0002', defectId: 5, assignee: '陈志远', deadline: '2026-11-02', status: 'TODO', createTime: '2026-10-16 15:20:00' }
]

/* ============================== mock 接口 ============================== */
function findUserByUsername(username) {
  return users.find((u) => u.username === username)
}
function pickUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    role: user.role,
    roleName: user.roleName,
    dept: user.dept
  }
}
function nowText() {
  const d = new Date()
  const p = (n) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds())
}

const mock = {
  async login(payload) {
    await delay(260)
    const username = payload && payload.username
    const password = payload && payload.password
    const demo = DEMO_ACCOUNTS[username]
    const user = findUserByUsername(username)
    if (!demo || !user) throw bizError('账号或密码错误（演示环境请使用页面下方演示账号）')
    if (demo.password !== password) throw bizError('账号或密码错误')
    enableMock()
    return { token: 'mock-token-' + username + '-' + Date.now(), user: pickUser(user) }
  },
  async logout() {
    await delay(80)
    return true
  },
  async userInfo() {
    await delay(80)
    const raw = localStorage.getItem('hc_user')
    return raw ? JSON.parse(raw) : null
  },
  async dashboardOverview() {
    await delay(220)
    return clone({
      project,
      water,
      onlineRate: 96.4,
      stats: { defectTotal: 23, pendingReview: 5, taskTotal: tasks.length, alarmUnread: alarms.filter((a) => a.status === 'UNREAD').length, closedRate: 90.4 },
      defectCategories,
      taskTrend: [
        { date: '10-15', done: 3, total: 4 },
        { date: '10-16', done: 4, total: 5 },
        { date: '10-17', done: 2, total: 3 },
        { date: '10-18', done: 5, total: 6 },
        { date: '10-19', done: 4, total: 5 },
        { date: '10-20', done: 6, total: 6 },
        { date: '10-21', done: 3, total: 4 }
      ],
      alarms: alarms.map((a) => ({ id: a.id, level: a.level, title: a.title, time: a.time, status: a.status }))
    })
  },
  async landmarks() {
    await delay(120)
    return clone(landmarks)
  },
  async tasks() {
    await delay(150)
    return clone(tasks)
  },
  async createTask(payload) {
    await delay(180)
    const id = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1
    const task = {
      id,
      code: 'XJ-2026-' + String(id).padStart(3, '0'),
      name: payload.name,
      type: payload.type || 'DRONE',
      status: 'PENDING',
      progress: 0,
      imageCount: 0,
      defectCount: 0,
      assignee: payload.assignee || '待指派',
      planDate: payload.planDate || '2026-10-21',
      createTime: nowText()
    }
    tasks.unshift(task)
    return clone(task)
  },
  async taskDetail(id) {
    await delay(180)
    const task = tasks.find((t) => t.id === Number(id))
    if (!task) throw bizError('任务不存在')
    const images = task.imageCount > 0 ? clone(taskImages).slice(0, Math.min(6, taskImages.length)) : []
    const relatedDefects = clone(defects).slice(0, Math.min(task.defectCount || 0, 6))
    return { task: clone(task), images, defects: relatedDefects }
  },
  async uploadImages(taskId, files) {
    await delay(260)
    const task = tasks.find((t) => t.id === Number(taskId))
    const list = files && files.length ? files : [null]
    const uploaded = list.map((file, index) => {
      const id = Date.now() + index
      return {
        id,
        name: file && file.name ? file.name : 'QYXJ-2026-1021_上传_' + (index + 1) + '.jpg',
        url: file ? URL.createObjectURL(file) : svgImage('上传影像 ' + (index + 1), 195)
      }
    })
    taskImages.unshift.apply(taskImages, uploaded)
    if (task) {
      task.imageCount += uploaded.length
      if (task.status === 'PENDING') task.status = 'PROCESSING'
      task.progress = Math.max(task.progress, 20)
    }
    return uploaded
  },
  async recognize(taskId) {
    await delay(320)
    const task = tasks.find((t) => t.id === Number(taskId))
    if (!task) throw bizError('任务不存在')
    const jobId = 'JOB-' + Date.now()
    jobs[jobId] = { id: jobId, taskId: task.id, startedAt: Date.now(), total: task.imageCount || 6, defectCount: task.defectCount || 3 }
    if (task.status !== 'COMPLETED') {
      task.status = 'PROCESSING'
      task.progress = Math.max(task.progress, 30)
    }
    return { jobId, status: 'PROCESSING' }
  },
  async job(jobId) {
    await delay(120)
    const job = jobs[jobId]
    if (!job) throw bizError('识别任务不存在')
    const elapsed = Date.now() - job.startedAt
    const progress = Math.min(100, Math.round(elapsed / 60))
    const status = progress >= 100 ? 'DONE' : 'PROCESSING'
    const done = Math.round((job.total * progress) / 100)
    if (status === 'DONE') {
      const task = tasks.find((t) => t.id === job.taskId)
      if (task) {
        task.status = 'COMPLETED'
        task.progress = 100
        task.defectCount = task.defectCount || job.defectCount
      }
    }
    return { id: job.id, status, progress, total: job.total, done, defectCount: status === 'DONE' ? job.defectCount : 0 }
  },
  async defects(params) {
    await delay(180)
    const query = params || {}
    let list = defects.slice()
    if (query.status) list = list.filter((d) => d.status === query.status)
    if (query.category) list = list.filter((d) => d.category === query.category)
    if (query.level) list = list.filter((d) => d.level === query.level)
    const total = list.length
    const page = Number(query.page || 1)
    const size = Number(query.size || 20)
    list = list.slice((page - 1) * size, page * size)
    return { total, list: clone(list) }
  },
  async defectDetail(id) {
    await delay(160)
    const defect = defects.find((d) => d.id === Number(id))
    if (!defect) throw bizError('病害不存在')
    return clone(defect)
  },
  async reviewDefect(id, payload) {
    await delay(200)
    const defect = defects.find((d) => d.id === Number(id))
    if (!defect) throw bizError('病害不存在')
    if (payload && payload.category) defect.category = payload.category
    if (payload && payload.level) defect.level = payload.level
    defect.status = payload && payload.action === 'REJECT' ? 'CLOSED' : 'TODO'
    defect.reviewTime = nowText()
    return clone(defect)
  },
  async defectsGeo() {
    await delay(150)
    return clone(
      defects.slice(0, 10).map((d) => ({
        id: d.id,
        code: d.code,
        category: d.category,
        level: d.level,
        status: d.status,
        confidence: d.confidence,
        lon: d.geo.lon,
        lat: d.geo.lat,
        elev: d.geo.elev,
        enu: d.geo.enu,
        normal: d.geo.normal,
        size: d.size,
        part: d.part,
        station: d.station,
        foundTime: d.foundTime,
        imageUrl: d.imageUrl
      }))
    )
  },
  async alarms() {
    await delay(120)
    return clone(alarms)
  },
  async ackAlarm(id) {
    await delay(160)
    const alarm = alarms.find((a) => a.id === Number(id))
    if (!alarm) throw bizError('告警不存在')
    alarm.status = 'ACKED'
    return clone(alarm)
  },
  async users() {
    await delay(140)
    return clone(users)
  },
  async updateUserStatus(id, status) {
    await delay(160)
    const user = users.find((u) => u.id === Number(id))
    if (!user) throw bizError('用户不存在')
    user.status = Number(status)
    return clone(user)
  },
  async createWorkorder(payload) {
    await delay(220)
    const id = workorders.reduce((max, w) => Math.max(max, w.id), 0) + 1
    const order = {
      id,
      code: 'WO-2026-' + String(id).padStart(4, '0'),
      defectId: payload.defectId,
      assignee: payload.assignee,
      deadline: payload.deadline,
      status: 'TODO',
      createTime: nowText()
    }
    workorders.unshift(order)
    return clone(order)
  },
  async workorders() {
    await delay(120)
    return clone(workorders)
  }
}

export default mock
