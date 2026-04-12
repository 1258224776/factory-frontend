<template>
  <el-container class="layout-wrapper">

    <!-- 左侧侧边栏 -->
    <el-aside :width="isCollapsed ? '64px' : '220px'" class="layout-aside">
      <!-- Logo 区域 -->
      <div class="aside-logo">
        <img src="/logo.png" class="logo-img" alt="logo" />
        <span v-show="!isCollapsed" class="logo-text">工厂物料管理</span>
      </div>

      <!-- 导航菜单 -->
      <el-scrollbar class="aside-scroll">
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapsed"
          :collapse-transition="false"
          background-color="#001529"
          text-color="#ffffffa6"
          active-text-color="#ffffff"
          router
          class="aside-menu"
        >
          <template v-for="menu in menuTree" :key="menu.path">
            <!-- 有子菜单 -->
            <el-sub-menu v-if="menu.children?.length" :index="menu.path">
              <template #title>
                <el-icon><component :is="menu.icon" /></el-icon>
                <span>{{ menu.menuName }}</span>
              </template>
              <el-menu-item
                v-for="child in menu.children"
                :key="child.path"
                :index="child.path"
              >
                <el-icon><component :is="child.icon" /></el-icon>
                <span>{{ child.menuName }}</span>
              </el-menu-item>
            </el-sub-menu>

            <!-- 无子菜单 -->
            <el-menu-item v-else :index="menu.path">
              <el-icon><component :is="menu.icon" /></el-icon>
              <template #title>{{ menu.menuName }}</template>
            </el-menu-item>
          </template>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <!-- 右侧主体 -->
    <el-container class="layout-main-container">

      <!-- 顶部导航栏 -->
      <el-header class="layout-header">
        <!-- 左侧：折叠按钮 + 面包屑 -->
        <div class="header-left">
          <el-icon class="collapse-btn" @click="toggleCollapse">
            <Fold v-if="!isCollapsed" />
            <Expand v-else />
          </el-icon>

          <el-breadcrumb separator="/" class="header-breadcrumb">
            <el-breadcrumb-item
              v-for="(crumb, index) in breadcrumbs"
              :key="index"
              :to="crumb.path"
            >
              {{ crumb.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <!-- 右侧：用户信息 -->
        <div class="header-right">
          <el-dropdown trigger="click" @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" class="user-avatar">
                {{ userStore.userInfo?.username?.charAt(0)?.toUpperCase() || 'U' }}
              </el-avatar>
              <span class="user-name">{{ userStore.userInfo?.username || '用户' }}</span>
              <el-icon class="user-arrow"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon> 个人中心
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon> 退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 内容区 -->
      <el-main class="layout-content">
        <router-view v-slot="{ Component, route }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" :key="route.fullPath" />
          </transition>
        </router-view>
      </el-main>

    </el-container>
  </el-container>

  <!-- 退出登录确认弹窗 -->
  <el-dialog
    v-model="logoutDialogVisible"
    title="退出登录"
    width="360px"
    :append-to-body="true"
    :close-on-click-modal="false"
  >
    <span>确定要退出登录吗？</span>
    <template #footer>
      <el-button @click="logoutDialogVisible = false">取 消</el-button>
      <el-button type="primary" @click="confirmLogout">确 定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// ── 侧边栏折叠 ──────────────────────────────────────────
const isCollapsed = ref(false)
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value
}

// ── 动态菜单树（来自登录接口返回的 userStore.menus） ──────
// 兜底静态菜单，menus 为空时（如直接刷新未重新登录）显示完整菜单
const fallbackMenus = [
  { menuId: 1,  parentId: 0, menuName: '工作台',   path: '/dashboard',          icon: 'Odometer', menuType: 'C' },
  { menuId: 2,  parentId: 0, menuName: '物料管理',  path: '/material',           icon: 'Box',      menuType: 'M' },
  { menuId: 3,  parentId: 2, menuName: '物料台账',  path: '/material/list',      icon: 'List',     menuType: 'C' },
  { menuId: 4,  parentId: 0, menuName: '库存管理',  path: '/stock',              icon: 'DataAnalysis', menuType: 'M' },
  { menuId: 5,  parentId: 4, menuName: '库存查询',  path: '/stock/list',         icon: 'Search',   menuType: 'C' },
  { menuId: 6,  parentId: 0, menuName: '仓库操作',  path: '/warehouse',          icon: 'OfficeBuilding', menuType: 'M' },
  { menuId: 7,  parentId: 6, menuName: '入库管理',  path: '/warehouse/inbound',  icon: 'Download', menuType: 'C' },
  { menuId: 8,  parentId: 6, menuName: '出库管理',  path: '/warehouse/outbound', icon: 'Upload',   menuType: 'C' },
  { menuId: 9,  parentId: 6, menuName: '报损管理',  path: '/warehouse/damage',   icon: 'Warning',  menuType: 'C' },
  { menuId: 10, parentId: 0, menuName: '供应商管理', path: '/supplier',          icon: 'Van',      menuType: 'M' },
  { menuId: 11, parentId: 10, menuName: '供应商列表', path: '/supplier/list',    icon: 'Tickets',  menuType: 'C' },
  { menuId: 12, parentId: 0, menuName: '系统管理',  path: '/system',             icon: 'Setting',  menuType: 'M' },
  { menuId: 13, parentId: 12, menuName: '用户管理', path: '/system/user',        icon: 'User',     menuType: 'C' },
  { menuId: 14, parentId: 12, menuName: '角色管理', path: '/system/role',        icon: 'UserFilled', menuType: 'C' },
  { menuId: 15, parentId: 12, menuName: '字典管理', path: '/system/dict',        icon: 'Collection', menuType: 'C' },
  { menuId: 16, parentId: 12, menuName: '操作日志', path: '/system/log',         icon: 'Document', menuType: 'C' },
]

const buildMenuTree = (list) => {
  const map = {}
  list.forEach(m => { map[m.menuId] = { ...m, children: [] } })
  const roots = []
  list.forEach(m => {
    const pid = m.parentId ?? 0  // null/undefined 视为根节点
    if (pid === 0) {
      roots.push(map[m.menuId])
    } else if (map[pid]) {
      map[pid].children.push(map[m.menuId])
    }
  })
  return roots
}

const menuTree = computed(() => {
  const menus = userStore.menus?.length ? userStore.menus : fallbackMenus
  const tree = buildMenuTree(menus)
  // 如果动态菜单构建出空树（数据异常），兜底显示静态菜单
  return tree.length ? tree : buildMenuTree(fallbackMenus)
})

// ── 当前激活菜单 ──────────────────────────────────────────
const activeMenu = computed(() => route.path)

// ── 面包屑（基于 route.matched 的 meta.title） ─────────────
const breadcrumbs = computed(() => {
  return route.matched
    .filter(r => r.meta?.title)
    .map(r => ({ title: r.meta.title, path: r.path }))
})

// ── 退出登录弹窗 ──────────────────────────────────────────
const logoutDialogVisible = ref(false)

const handleCommand = (cmd) => {
  if (cmd === 'logout') {
    logoutDialogVisible.value = true
  } else if (cmd === 'profile') {
    router.push('/profile')
  }
}

const confirmLogout = () => {
  logoutDialogVisible.value = false
  userStore.logout()
  ElMessage.success('已退出登录')
  router.push('/login')
}
</script>

<style scoped>
/* ── 整体布局 ─────────────────────────────────────────── */
.layout-wrapper {
  height: 100vh;
  overflow: hidden;
}

/* ── 侧边栏 ───────────────────────────────────────────── */
.layout-aside {
  background-color: #001529;
  transition: width 0.25s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.aside-logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background-color: #002244;
  flex-shrink: 0;
  overflow: hidden;
  white-space: nowrap;
}

.logo-img {
  width: 36px;
  height: 36px;
  object-fit: contain;
  flex-shrink: 0;
  filter: brightness(0) invert(1);
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  color: #ffffff;
  letter-spacing: 1px;
}

.aside-scroll {
  flex: 1;
}

.aside-menu {
  border-right: none;
}

/* ── 顶部导航栏 ───────────────────────────────────────── */
.layout-header {
  height: 60px !important;
  background: #ffffff;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  color: #595959;
  transition: color 0.2s;
}
.collapse-btn:hover {
  color: #1890ff;
}

.header-breadcrumb {
  font-size: 14px;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: background 0.2s;
}
.user-info:hover {
  background: #f5f5f5;
}

.user-avatar {
  background-color: #1890ff;
  font-size: 14px;
  font-weight: 600;
}

.user-name {
  font-size: 14px;
  color: #333;
}

.user-arrow {
  font-size: 12px;
  color: #999;
}

/* ── 内容区 ───────────────────────────────────────────── */
.layout-main-container {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.layout-content {
  background: #f0f2f5;
  overflow-y: auto;
  padding: 20px;
}

/* ── 路由切换动画 ─────────────────────────────────────── */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.2s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(12px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}
</style>
