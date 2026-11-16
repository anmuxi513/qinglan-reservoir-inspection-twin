import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { login as apiLogin, logout as apiLogout, getUserInfo } from '#/business/api'
import { TOKEN_KEY, USER_KEY } from '#/business/api/client'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const user = ref(safeParse(localStorage.getItem(USER_KEY)))

  function safeParse(raw) {
    if (!raw) return null
    try {
      return JSON.parse(raw)
    } catch (e) {
      return null
    }
  }

  const isLoggedIn = computed(() => Boolean(token.value))
  const username = computed(() => (user.value ? user.value.username : ''))
  const displayName = computed(() => (user.value ? user.value.name : ''))

  function persist() {
    localStorage.setItem(TOKEN_KEY, token.value || '')
    if (user.value) {
      localStorage.setItem(USER_KEY, JSON.stringify(user.value))
    } else {
      localStorage.removeItem(USER_KEY)
    }
  }

  async function login(credentials) {
    const data = await apiLogin(credentials)
    token.value = data.token
    user.value = data.user
    persist()
    return data
  }

  async function refreshUser() {
    try {
      const data = await getUserInfo()
      if (data) {
        user.value = data
        persist()
      }
    } catch (e) {
      // 静默失败：使用本地缓存的用户信息
    }
  }

  // 免登录演示模式：不依赖登录页；即使后端不可用也使用本地演示管理员身份
  function ensureDemoUser() {
    if (user.value) return user.value
    if (!token.value) token.value = 'demo-local-token'
    user.value = {
      id: 1001, username: 'admin', name: '王超管',
      role: 'SUPER_ADMIN', roleName: '超级管理员', dept: '综合办公室', status: 1,
    }
    persist()
    return user.value
  }

  // 免登录演示模式：应用启动/路由守卫自动以 admin 登录，失败则回退登录页
  let autoPromise = null
  async function autoLogin() {
    if (token.value) return true
    if (autoPromise) return autoPromise
    autoPromise = (async () => {
      try {
        const data = await apiLogin({ username: 'admin', password: 'admin123' })
        token.value = data.token
        user.value = data.user
        persist()
        return Boolean(token.value)
      } catch (e) {
        return false
      } finally {
        autoPromise = null
      }
    })()
    return autoPromise
  }

  async function logout() {
    try {
      await apiLogout()
    } catch (e) {
      // 后端不可用时忽略退出接口异常
    }
    token.value = ''
    user.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  return { token, user, isLoggedIn, username, displayName, login, autoLogin, ensureDemoUser, logout, refreshUser }
})
