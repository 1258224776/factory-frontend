import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue'),
      meta: { title: '登录', public: true },
    },
    {
      path: '/403',
      name: 'Forbidden',
      component: () => import('@/views/Forbidden.vue'),
      meta: { title: '无权访问' },
    },
    {
      path: '/',
      component: () => import('@/layout/Index.vue'),
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: () => import('@/views/Dashboard.vue'),
          meta: { title: '工作台' },
        },
        // 物料管理
        {
          path: 'material/list',
          name: 'MaterialList',
          component: () => import('@/views/material/MaterialList.vue'),
          meta: { title: '物料台账' },
        },
        // 库存管理
        {
          path: 'stock/list',
          name: 'StockList',
          component: () => import('@/views/stock/StockList.vue'),
          meta: { title: '库存查询' },
        },
        // 仓库操作
        {
          path: 'warehouse/inbound',
          name: 'InboundManage',
          component: () => import('@/views/warehouse/InboundManage.vue'),
          meta: { title: '入库管理' },
        },
        {
          path: 'warehouse/outbound',
          name: 'OutboundManage',
          component: () => import('@/views/warehouse/OutboundManage.vue'),
          meta: { title: '出库管理' },
        },
        {
          path: 'warehouse/damage',
          name: 'DamageManage',
          component: () => import('@/views/warehouse/DamageManage.vue'),
          meta: { title: '报损管理' },
        },
        // 供应商
        {
          path: 'supplier/list',
          name: 'SupplierList',
          component: () => import('@/views/supplier/SupplierList.vue'),
          meta: { title: '供应商管理' },
        },
        // 系统管理
        {
          path: 'system/user',
          name: 'UserManage',
          component: () => import('@/views/system/UserManage.vue'),
          meta: { title: '用户管理' },
        },
        {
          path: 'system/role',
          name: 'RoleManage',
          component: () => import('@/views/system/RoleManage.vue'),
          meta: { title: '角色管理' },
        },
        {
          path: 'system/dict',
          name: 'DictManage',
          component: () => import('@/views/system/DictManage.vue'),
          meta: { title: '字典管理' },
        },
        {
          path: 'system/log',
          name: 'LogList',
          component: () => import('@/views/system/LogList.vue'),
          meta: { title: '操作日志' },
        },
        {
          path: 'profile',
          name: 'Profile',
          component: () => import('@/views/Profile.vue'),
          meta: { title: '个人中心' },
        },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
  ],
})

router.beforeEach((to) => {
  const userStore = useUserStore()
  if (!to.meta.public && !userStore.isLoggedIn) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/login' && userStore.isLoggedIn) {
    return { path: '/' }
  }
  if (!to.meta.public && userStore.isLoggedIn && !userStore.canAccess(to.path)) {
    return { path: '/403' }
  }
})

router.afterEach((to) => {
  const title = to.meta?.title
  document.title = title ? `${title} - 工厂物料管理系统` : '工厂物料管理系统'
})

export default router
