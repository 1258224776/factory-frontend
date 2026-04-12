<template>
  <div class="page-container">

    <!-- 工具栏 -->
    <el-card class="toolbar-card" shadow="never">
      <el-form inline>
        <el-form-item label="用户名">
          <el-input v-model="keyword" placeholder="输入用户名筛选" clearable style="width:200px" :prefix-icon="Search" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Plus" @click="handleAdd">新增用户</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格 -->
    <el-card class="table-card" shadow="never">
      <el-table v-loading="loading" :data="filteredList" border stripe row-key="userId">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="username" label="用户名" width="140" />
        <el-table-column prop="realName" label="真实姓名" width="130" />
        <el-table-column prop="roleId" label="角色" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="roleTagType(row.roleId)" size="small">{{ roleLabel(row.roleId) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" align="center">
          <template #default="{ row }">{{ row.createTime?.replace('T', ' ') }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">编辑</el-button>
            <el-divider direction="vertical" />
            <el-button type="warning" link :icon="Key" @click="handleResetPwd(row)">重置密码</el-button>
            <el-divider direction="vertical" />
            <el-button
              type="danger" link :icon="Delete"
              :disabled="row.userId === userStore.userId"
              @click="handleDelete(row)"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="460px"
      draggable
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="90px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="isEdit" placeholder="登录账号" clearable />
        </el-form-item>
        <el-form-item v-if="!isEdit" label="初始密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="至少 6 位" clearable />
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入真实姓名" clearable />
        </el-form-item>
        <el-form-item label="角色" prop="roleId">
          <el-select v-model="form.roleId" style="width:100%">
            <el-option :value="1" label="管理员" />
            <el-option :value="2" label="库管员" />
            <el-option :value="3" label="采购员" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确 定</el-button>
      </template>
    </el-dialog>

    <!-- 重置密码弹窗 -->
    <el-dialog v-model="pwdDialogVisible" title="重置密码" width="400px" draggable destroy-on-close>
      <el-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" label-width="90px">
        <el-form-item label="新密码" prop="password">
          <el-input v-model="pwdForm.password" type="password" show-password placeholder="至少 6 位" clearable />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="pwdForm.confirmPassword" type="password" show-password placeholder="再次输入新密码" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pwdDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handlePwdSubmit">确 定</el-button>
      </template>
    </el-dialog>

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Edit, Delete, Key } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import request from '@/utils/request'

const userStore = useUserStore()
const loading = ref(false)
const rawList = ref([])
const keyword = ref('')

const filteredList = computed(() =>
  keyword.value
    ? rawList.value.filter(u => u.username.includes(keyword.value) || u.realName?.includes(keyword.value))
    : rawList.value
)

// ── 角色映射 ─────────────────────────────────────────────
const roleLabel = (id) => ({ 1: '管理员', 2: '库管员', 3: '采购员' }[id] || '未知')
const roleTagType = (id) => ({ 1: 'danger', 2: 'primary', 3: 'success' }[id] || 'info')

// ── 新增/编辑弹窗 ─────────────────────────────────────────
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)

const form = reactive({ userId: null, username: '', password: '', realName: '', roleId: 2 })

const formRules = computed(() => ({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名 2-20 位', trigger: 'blur' },
  ],
  password: isEdit.value ? [] : [
    { required: true, message: '请输入初始密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
  realName: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  roleId:   [{ required: true, message: '请选择角色', trigger: 'change' }],
}))

// ── 重置密码弹窗 ──────────────────────────────────────────
const pwdDialogVisible = ref(false)
const pwdFormRef = ref(null)
const pwdTargetId = ref(null)
const pwdForm = reactive({ password: '', confirmPassword: '' })

const pwdRules = {
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码至少 6 位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (_, val, cb) =>
        val !== pwdForm.password ? cb(new Error('两次密码不一致')) : cb(),
      trigger: 'blur',
    },
  ],
}

// ── 数据加载 ─────────────────────────────────────────────
const fetchData = async () => {
  loading.value = true
  try {
    const res = await request({ url: '/user/list', method: 'get' })
    rawList.value = res.data
  } finally {
    loading.value = false
  }
}
onMounted(fetchData)

// ── 新增 ─────────────────────────────────────────────────
const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, { userId: null, username: '', password: '', realName: '', roleId: 2 })
  dialogVisible.value = true
}

// ── 编辑 ─────────────────────────────────────────────────
const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(form, { userId: row.userId, username: row.username, password: '', realName: row.realName, roleId: row.roleId })
  dialogVisible.value = true
}

// ── 提交新增/编辑 ─────────────────────────────────────────
const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    if (isEdit.value) {
      await request({ url: `/user/${form.userId}`, method: 'put', data: { realName: form.realName, roleId: form.roleId } })
      ElMessage.success('编辑成功')
    } else {
      await request({ url: '/user/add', method: 'post', data: { username: form.username, password: form.password, realName: form.realName, roleId: form.roleId } })
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchData()
  } finally {
    submitLoading.value = false
  }
}

// ── 重置密码 ─────────────────────────────────────────────
const handleResetPwd = (row) => {
  pwdTargetId.value = row.userId
  pwdForm.password = ''
  pwdForm.confirmPassword = ''
  pwdDialogVisible.value = true
}

const handlePwdSubmit = async () => {
  const valid = await pwdFormRef.value?.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    await request({ url: `/user/${pwdTargetId.value}/password`, method: 'put', data: { password: pwdForm.password } })
    ElMessage.success('密码重置成功')
    pwdDialogVisible.value = false
  } finally {
    submitLoading.value = false
  }
}

// ── 删除 ─────────────────────────────────────────────────
const handleDelete = async (row) => {
  await ElMessageBox.confirm(`确定删除用户「${row.realName || row.username}」吗？`, '删除确认', {
    type: 'warning',
    confirmButtonText: '确定删除',
    confirmButtonClass: 'el-button--danger',
  })
  await request({
    url: `/user/${row.userId}`,
    method: 'delete',
    params: { currentUserId: userStore.userId },
  })
  ElMessage.success('删除成功')
  fetchData()
}
</script>

<style scoped>
.page-container { display: flex; flex-direction: column; gap: 16px; }
.toolbar-card :deep(.el-card__body) { padding: 16px 20px 0; }
.table-card :deep(.el-card__body) { padding: 0; }
</style>
