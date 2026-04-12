<template>
  <div class="page-container">
    <el-card class="toolbar-card" shadow="never">
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增角色</el-button>
    </el-card>

    <el-card class="table-card" shadow="never">
      <el-table v-loading="loading" :data="roleList" border stripe row-key="roleId">
        <el-table-column prop="roleId"   label="角色ID"   width="90"  align="center" />
        <el-table-column prop="roleName" label="角色名称" width="140" />
        <el-table-column prop="roleKey"  label="角色标识" width="140" />
        <el-table-column prop="remark"   label="备注"     min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="200" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit"     @click="handleEdit(row)">编辑</el-button>
            <el-divider direction="vertical" />
            <el-button type="success" link :icon="Menu"     @click="handleMenuAssign(row)">分配菜单</el-button>
            <el-divider direction="vertical" />
            <el-button type="danger"  link :icon="Delete"   @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑角色 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑角色' : '新增角色'" width="440px" draggable destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="form.roleName" placeholder="如：库管员" clearable />
        </el-form-item>
        <el-form-item label="角色标识" prop="roleKey">
          <el-input v-model="form.roleKey" placeholder="如：warehouse（英文）" clearable />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" placeholder="角色描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确 定</el-button>
      </template>
    </el-dialog>

    <!-- 菜单分配弹窗 -->
    <el-dialog v-model="menuDialogVisible" :title="`分配菜单 — ${currentRole?.roleName}`" width="420px" draggable>
      <el-tree
        ref="treeRef"
        :data="menuTree"
        :props="{ label: 'menuName', children: 'children' }"
        node-key="menuId"
        show-checkbox
        default-expand-all
        :default-checked-keys="checkedMenuIds"
      />
      <template #footer>
        <el-button @click="menuDialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="menuLoading" @click="handleMenuSave">保 存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Menu } from '@element-plus/icons-vue'
import request from '@/utils/request'

const loading = ref(false)
const roleList = ref([])
const menuTree = ref([])

const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const form = reactive({ roleId: null, roleName: '', roleKey: '', remark: '' })
const rules = {
  roleName: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
  roleKey:  [{ required: true, message: '请输入角色标识', trigger: 'blur' }],
}

const menuDialogVisible = ref(false)
const menuLoading = ref(false)
const currentRole = ref(null)
const checkedMenuIds = ref([])
const treeRef = ref(null)

const fetchData = async () => {
  loading.value = true
  try {
    const res = await request({ url: '/role/list', method: 'get' })
    roleList.value = res.data
  } finally { loading.value = false }
}

const fetchMenuTree = async () => {
  const res = await request({ url: '/menu/tree', method: 'get' })
  menuTree.value = res.data
}

onMounted(() => { fetchData(); fetchMenuTree() })

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, { roleId: null, roleName: '', roleKey: '', remark: '' })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    if (isEdit.value) {
      await request({ url: `/role/${form.roleId}`, method: 'put', data: form })
    } else {
      await request({ url: '/role/add', method: 'post', data: form })
    }
    ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    fetchData()
  } finally { submitLoading.value = false }
}

const handleMenuAssign = async (row) => {
  currentRole.value = row
  const res = await request({ url: `/role/${row.roleId}/menus`, method: 'get' })
  checkedMenuIds.value = res.data
  menuDialogVisible.value = true
}

const handleMenuSave = async () => {
  menuLoading.value = true
  try {
    const checkedKeys = treeRef.value?.getCheckedKeys() || []
    const halfCheckedKeys = treeRef.value?.getHalfCheckedKeys() || []
    const menuIds = [...checkedKeys, ...halfCheckedKeys]
    await request({ url: `/role/${currentRole.value.roleId}/menus`, method: 'put', data: { menuIds } })
    ElMessage.success('菜单分配成功')
    menuDialogVisible.value = false
  } finally { menuLoading.value = false }
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm(`确定删除角色「${row.roleName}」吗？`, '删除确认', { type: 'warning' })
  await request({ url: `/role/${row.roleId}`, method: 'delete' })
  ElMessage.success('删除成功')
  fetchData()
}
</script>

<style scoped>
.page-container { display: flex; flex-direction: column; gap: 16px; }
.toolbar-card :deep(.el-card__body) { padding: 16px 20px; }
.table-card :deep(.el-card__body) { padding: 0; }
</style>
