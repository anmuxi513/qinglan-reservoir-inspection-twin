import axios from 'axios'

export const TOKEN_KEY = 'hc_token'
export const USER_KEY = 'hc_user'

/**
 * 统一 axios 客户端
 * - 自动携带 Authorization: Bearer <token>
 * - 自动解包统一响应 { code, msg, data }：code === 0 时直接返回 data
 * - code !== 0 视为业务错误（isBizError），不触发 mock 兜底
 */
const client = axios.create({
  baseURL: '/api/v1',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = 'Bearer ' + token
  }
  return config
})

function normalizeError(error) {
  const response = error && error.response
  const status = response && response.status
  const data = response && response.data
  const msg =
    (data && (data.msg || data.message)) ||
    (error && error.message) ||
    '网络请求失败'
  const e = new Error(msg)
  e.status = status
  e.code = error && error.code
  // 无响应 / 网关 5xx 视为后端不可用，可走演示数据兜底
  e.isNetworkError = !response || status >= 500 || status === 0
  return e
}

client.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body && typeof body === 'object' && Object.prototype.hasOwnProperty.call(body, 'code')) {
      if (body.code === 0) return body.data
      const err = new Error(body.msg || '请求失败')
      err.code = body.code
      err.isBizError = true
      return Promise.reject(err)
    }
    return body
  },
  (error) => Promise.reject(normalizeError(error))
)

export default client
