/**
 * 前端权限模型（角色 → 权限码 → 菜单/路由/按钮）
 * 角色枚举（与后端 role 字段一致）：
 *   SUPER_ADMIN 超级管理员、PROJECT_ADMIN 工程管理员、INSPECTOR 巡检员、
 *   DUTY_DISPATCHER 值班调度员、UNIT_LEADER 单位领导、READONLY_EXPERT 只读专家
 * 说明：前端权限用于菜单/路由/按钮的展示控制，最终以后端接口鉴权为准。
 */
export const ROLE_NAMES = {
  SUPER_ADMIN: '超级管理员',
  PROJECT_ADMIN: '工程管理员',
  INSPECTOR: '巡检员',
  DUTY_DISPATCHER: '值班调度员',
  UNIT_LEADER: '单位领导',
  READONLY_EXPERT: '只读专家'
}

/** 权限码（module:resource:action 风格） */
export const PERMISSIONS = {
  INSPECTION_CREATE: 'inspection:task:create',
  INSPECTION_UPLOAD: 'inspection:image:upload',
  INSPECTION_RECOGNIZE: 'inspection:task:recognize',
  DEFECT_REVIEW: 'defect:defect:review',
  DEFECT_WORKORDER: 'order:work:create',
  ALARM_ACK: 'monitor:alarm:ack',
  USER_MANAGE: 'system:user:manage'
}

const ALL_WRITE_PERMISSIONS = [
  PERMISSIONS.INSPECTION_CREATE,
  PERMISSIONS.INSPECTION_UPLOAD,
  PERMISSIONS.INSPECTION_RECOGNIZE,
  PERMISSIONS.DEFECT_REVIEW,
  PERMISSIONS.DEFECT_WORKORDER,
  PERMISSIONS.ALARM_ACK
]

/** 角色 → 权限码（'*' 表示全部） */
const ROLE_PERMISSIONS = {
  SUPER_ADMIN: ['*'],
  PROJECT_ADMIN: [
    PERMISSIONS.INSPECTION_CREATE,
    PERMISSIONS.INSPECTION_UPLOAD,
    PERMISSIONS.INSPECTION_RECOGNIZE,
    PERMISSIONS.DEFECT_REVIEW,
    PERMISSIONS.DEFECT_WORKORDER,
    PERMISSIONS.ALARM_ACK
  ],
  INSPECTOR: [
    PERMISSIONS.INSPECTION_CREATE,
    PERMISSIONS.INSPECTION_UPLOAD,
    PERMISSIONS.INSPECTION_RECOGNIZE
  ],
  DUTY_DISPATCHER: [PERMISSIONS.ALARM_ACK],
  UNIT_LEADER: [],
  READONLY_EXPERT: []
}

/** 菜单/路由访问控制：未列出的路径默认所有角色可见 */
const ROUTE_ALLOWED_ROLES = {
  '/users': ['SUPER_ADMIN'],
  '/tenants': ['SUPER_ADMIN'],
  '/roles': ['SUPER_ADMIN'],
  '/orgs': ['SUPER_ADMIN'],
  '/workorders': ['SUPER_ADMIN', 'PROJECT_ADMIN']
}

/** 旧角色命名/值兼容（历史 mock 与旧前端使用小写角色 key） */
const LEGACY_ROLE_MAP = {
  ADMIN: 'SUPER_ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
  UNIT: 'PROJECT_ADMIN',
  UNIT_ADMIN: 'PROJECT_ADMIN',
  MANAGER: 'PROJECT_ADMIN',
  PROJECT_MANAGER: 'PROJECT_ADMIN',
  INSPECTOR: 'INSPECTOR',
  DUTY: 'DUTY_DISPATCHER',
  DUTY_OFFICER: 'DUTY_DISPATCHER',
  LEADER: 'UNIT_LEADER',
  EXPERT: 'READONLY_EXPERT',
  GUEST: 'READONLY_EXPERT',
  ALGO: 'PROJECT_ADMIN'
}

const ROLE_NAME_KEYWORDS = [
  ['超级管理员', 'SUPER_ADMIN'],
  ['工程管理员', 'PROJECT_ADMIN'],
  ['巡检员', 'INSPECTOR'],
  ['值班', 'DUTY_DISPATCHER'],
  ['领导', 'UNIT_LEADER'],
  ['专家', 'READONLY_EXPERT'],
  ['访客', 'READONLY_EXPERT']
]

const HOME_PATHS = {
  SUPER_ADMIN: '/dashboard',
  PROJECT_ADMIN: '/inspection',
  INSPECTOR: '/inspection',
  DUTY_DISPATCHER: '/monitor',
  UNIT_LEADER: '/dashboard',
  READONLY_EXPERT: '/dashboard'
}

/** 把后端 role / roleName 统一为 6 类角色枚举，无法识别返回空字符串 */
export function normalizeRole(role, roleName) {
  const raw = String(role || '').trim()
  const upper = raw.toUpperCase()
  if (ROLE_NAMES[upper]) return upper
  if (LEGACY_ROLE_MAP[upper]) return LEGACY_ROLE_MAP[upper]
  const name = String(roleName || '')
  for (let i = 0; i < ROLE_NAME_KEYWORDS.length; i += 1) {
    if (name.indexOf(ROLE_NAME_KEYWORDS[i][0]) >= 0) return ROLE_NAME_KEYWORDS[i][1]
  }
  return ''
}

function roleOf(roleOrUser) {
  if (roleOrUser && typeof roleOrUser === 'object') {
    return normalizeRole(roleOrUser.role, roleOrUser.roleName)
  }
  return normalizeRole(roleOrUser, '')
}

/** 是否拥有某个权限码；roleOrUser 支持角色字符串或 { role, roleName } */
export function can(roleOrUser, action) {
  const role = roleOf(roleOrUser)
  if (!role || !action) return false
  const permissions = ROLE_PERMISSIONS[role] || []
  return permissions.indexOf('*') >= 0 || permissions.indexOf(action) >= 0
}

/** 是否只读角色（领导/专家） */
export function isReadonly(roleOrUser) {
  const role = roleOf(roleOrUser)
  return role === 'UNIT_LEADER' || role === 'READONLY_EXPERT'
}

/** 是否有任何写操作权限（用于提示与兜底判断） */
export function hasWritePermission(roleOrUser) {
  const role = roleOf(roleOrUser)
  const permissions = ROLE_PERMISSIONS[role] || []
  if (permissions.indexOf('*') >= 0) return true
  return permissions.some(function (code) { return ALL_WRITE_PERMISSIONS.indexOf(code) >= 0 })
}

/** 路由/菜单是否可访问（/users 仅超管，其余默认可见） */
export function canAccessPath(roleOrUser, path) {
  const allowed = ROUTE_ALLOWED_ROLES[path]
  if (!allowed) return true
  return allowed.indexOf(roleOf(roleOrUser)) >= 0
}

/** 顶栏/表格展示用角色名称 */
export function roleLabel(roleOrUser) {
  const role = roleOf(roleOrUser)
  if (ROLE_NAMES[role]) return ROLE_NAMES[role]
  if (roleOrUser && typeof roleOrUser === 'object' && roleOrUser.roleName) return roleOrUser.roleName
  return role || '未分配角色'
}

/** 登录后的默认落地页（按角色跳转规则保持不变） */
export function homePathForRole(roleOrUser) {
  const role = roleOf(roleOrUser)
  return HOME_PATHS[role] || '/dashboard'
}

/** 可访问菜单路径集合（供布局层过滤菜单） */
export function visibleMenuPaths(roleOrUser) {
  return ['/dashboard', '/inspection', '/defects', '/workorders', '/monitor', '/panorama', '/users', '/roles', '/orgs', '/tenants'].filter(function (path) {
    return canAccessPath(roleOrUser, path)
  })
}
