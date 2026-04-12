<template>
  <div class="profile-container">
    <el-card shadow="never" style="max-width: 520px; margin: 0 auto;">
      <template #header>
        <span style="font-weight:600; font-size:16px;">个人中心</span>
      </template>

      <div class="avatar-area">
        <el-avatar :size="72" style="background:#1890ff; font-size:28px; font-weight:700;">
          {{ userStore.userInfo?.username?.charAt(0)?.toUpperCase() || 'U' }}
        </el-avatar>
        <div class="avatar-name">{{ userStore.userInfo?.realName || userStore.userInfo?.username }}</div>
        <el-tag :type="roleTagType(userStore.userInfo?.roleId)" size="small">
          {{ roleLabel(userStore.userInfo?.roleId) }}
        </el-tag>
      </div>

      <el-descriptions :column="1" border size="default" style="margin-top:24px;">
        <el-descriptions-item label="用户名">{{ userStore.userInfo?.username }}</el-descriptions-item>
        <el-descriptions-item label="真实姓名">{{ userStore.userInfo?.realName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="角色">{{ roleLabel(userStore.userInfo?.roleId) }}</el-descriptions-item>
        <el-descriptions-item label="用户ID">{{ userStore.userInfo?.userId }}</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<script setup>
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const roleLabel = (id) => ({ 1: '管理员', 2: '库管员', 3: '采购员' }[id] || '未知')
const roleTagType = (id) => ({ 1: 'danger', 2: 'primary', 3: 'success' }[id] || 'info')
</script>

<style scoped>
.profile-container {
  padding: 20px 0;
}
.avatar-area {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 16px 0;
}
.avatar-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}
</style>
