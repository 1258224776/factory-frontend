import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const userId = ref(Number(localStorage.getItem('userId')) || null)
  const userInfo = ref(JSON.parse(localStorage.getItem('userInfo') || 'null'))
  const menus = ref(JSON.parse(localStorage.getItem('menus') || '[]'))

  // 是否已登录
  const isLoggedIn = computed(() => !!userId.value)

  function setUserInfo(info) {
    userId.value = info.userId
    userInfo.value = info
    localStorage.setItem('userId', info.userId)
    localStorage.setItem('userInfo', JSON.stringify(info))
  }

  function setMenus(menuList) {
    menus.value = menuList
    localStorage.setItem('menus', JSON.stringify(menuList))
  }

  function logout() {
    userId.value = null
    userInfo.value = null
    menus.value = []
    localStorage.removeItem('userId')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('menus')
  }

  return { userId, userInfo, menus, isLoggedIn, setUserInfo, setMenus, logout }
})
