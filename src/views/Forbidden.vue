<template>
  <div class="forbidden-page">
    <el-result
      icon="warning"
      title="无权访问"
      sub-title="当前账号没有访问该页面的权限"
    >
      <template #extra>
        <el-button type="primary" @click="router.push('/dashboard')">返回工作台</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<style scoped>
.forbidden-page {
  min-height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fb;
}
</style>
