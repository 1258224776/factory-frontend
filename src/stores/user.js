import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const userId = ref(Number(localStorage.getItem('userId')) || null)
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))
  const menus = ref(JSON.parse(localStorage.getItem('menus') || '[]'))

  // 是否已登录
  const isLoggedIn = computed(() => !!userId.value && !!token.value)

  function setUserInfo(info) {
    userId.value = info.userId
    userInfo.value = info
    localStorage.setItem('userId', info.userId)
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  function setToken(value) {
    token.value = value || ''
    if (token.value) {
      localStorage.setItem('token', token.value)
    } else {
      localStorage.removeItem('token')
    }
  }

  function setMenus(menuList) {
    menus.value = menuList
    localStorage.setItem('menus', JSON.stringify(menuList))
  }

  function canAccess(path) {
    if (!path || path === '/' || path === '/dashboard' || path === '/profile' || path === '/403') {
      return true
    }
    if (userInfo.value?.roleId === 1) {
      return true
    }
    const allowedPaths = new Set((menus.value || []).map(menu => menu.path).filter(Boolean))
    return allowedPaths.has(path)
  }

  function logout() {
    userId.value = null
    token.value = ''
    userInfo.value = null
    menus.value = []
    localStorage.removeItem('userId')
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('menus')
  }

  return { userId, token, userInfo, menus, isLoggedIn, setUserInfo, setToken, setMenus, canAccess, logout }
})
