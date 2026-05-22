<template>
  <div class="login-page">
    <div class="bg-decoration">
      <div class="bg-circle circle-1"></div>
      <div class="bg-circle circle-2"></div>
      <div class="bg-circle circle-3"></div>
    </div>

    <el-card :class="['login-card', { shake: loginShake }]" shadow="always" @animationend="loginShake = false">
      <div class="login-header">
        <img src="/logo.png" class="login-logo" alt="logo" />
        <h2 class="login-title">工厂物料管理系统</h2>
        <p class="login-subtitle">Factory Material Management System</p>
      </div>

      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        size="large"
        @keyup.enter="handleLogin"
      >
        <el-form-item label="账号" prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入账号"
            clearable
            :prefix-icon="User"
          />
        </el-form-item>

        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            show-password
            :prefix-icon="Lock"
          />
        </el-form-item>

        <div class="login-options">
          <el-checkbox v-model="rememberMe">记住我</el-checkbox>
          <el-link type="primary" underline="never">忘记密码？</el-link>
        </div>

        <el-button
          type="primary"
          class="login-btn"
          :loading="loading"
          @click="handleLogin"
        >
          {{ loading ? '登录中...' : '登 录' }}
        </el-button>
      </el-form>
    </el-card>

    <div class="login-footer">© 2025 Factory MMS. All rights reserved.</div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import request from '@/utils/request'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref(null)
const loading = ref(false)
const rememberMe = ref(false)
const loginShake = ref(false)

const form = reactive({
  username: '',
  password: '',
})

const rules = {
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { min: 2, max: 20, message: '账号长度 2-20 位', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 30, message: '密码长度 6-30 位', trigger: 'blur' },
  ],
}

const handleLogin = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    // POST /auth/login → { code:200, msg:'...', data:{ userInfo:{...}, menus:[...] } }
    const res = await request({
      url: '/auth/login',
      method: 'post',
      data: { username: form.username, password: form.password },
    })

    console.log('登录响应:', res)
    userStore.setToken(res.data.token)
    userStore.setUserInfo(res.data.userInfo)
    userStore.setMenus(res.data.menus || [])

    ElMessage.success(res.msg || '登录成功！')

    const redirect = route.query.redirect || '/'
    router.push(redirect)
  } catch (err) {
    console.error('登录处理失败:', err)
    loginShake.value = true
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #001529 0%, #003a70 50%, #0050a0 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.bg-decoration {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.04);
}
.circle-1 { width: 500px; height: 500px; top: -150px; right: -100px; }
.circle-2 { width: 300px; height: 300px; bottom: -80px; left: -60px; }
.circle-3 { width: 200px; height: 200px; top: 40%; left: 10%; }

.login-card {
  width: 420px;
  border-radius: 12px;
  padding: 12px 8px;
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
}

.login-logo {
  width: 80px;
  height: 80px;
  object-fit: contain;
}

.login-title {
  margin: 12px 0 4px;
  font-size: 22px;
  font-weight: 700;
  color: #1a1a1a;
  letter-spacing: 1px;
}

.login-subtitle {
  margin: 0;
  font-size: 13px;
  color: #999;
  letter-spacing: 0.5px;
}

.login-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.login-btn {
  width: 100%;
  height: 46px;
  font-size: 16px;
  letter-spacing: 4px;
  border-radius: 8px;
}

.login-footer {
  margin-top: 32px;
  color: rgba(255, 255, 255, 0.45);
  font-size: 13px;
  position: relative;
  z-index: 1;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  15%       { transform: translateX(-8px); }
  30%       { transform: translateX(8px); }
  45%       { transform: translateX(-6px); }
  60%       { transform: translateX(6px); }
  75%       { transform: translateX(-4px); }
  90%       { transform: translateX(4px); }
}

.shake {
  animation: shake 0.5s ease;
}
</style>
