<template>
  <div class="page-container">
    <el-card class="toolbar-card" shadow="never">
      <el-form inline>
        <el-form-item label="供应商名称">
          <el-input v-model="keyword" placeholder="输入名称筛选" clearable style="width:220px" :prefix-icon="Search" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Plus" @click="handleAdd">新增供应商</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card" shadow="never">
      <el-table v-loading="loading" :data="filteredList" border stripe row-key="supplierId">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="supplierName" label="供应商名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="contactPerson" label="联系人" width="120" align="center" />
        <el-table-column prop="contactPhone" label="联系电话" width="150" align="center" />
        <el-table-column prop="address" label="地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="createTime" label="创建时间" width="180" align="center">
          <template #default="{ row }">{{ row.createTime?.replace('T', ' ') }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">编辑</el-button>
            <el-divider direction="vertical" />
            <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="480px" draggable destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="供应商名称" prop="supplierName">
          <el-input v-model="form.supplierName" placeholder="请输入供应商名称" clearable />
        </el-form-item>
        <el-form-item label="联系人" prop="contactPerson">
          <el-input v-model="form.contactPerson" placeholder="请输入联系人姓名" clearable />
        </el-form-item>
        <el-form-item label="联系电话" prop="contactPhone">
          <el-input v-model="form.contactPhone" placeholder="请输入联系电话" clearable />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" type="textarea" :rows="3" placeholder="请输入详细地址" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">确 定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Edit, Delete } from '@element-plus/icons-vue'
import request from '@/utils/request'

const loading = ref(false)
const rawList = ref([])
const keyword = ref('')

const filteredList = computed(() =>
  keyword.value ? rawList.value.filter(s => s.supplierName.includes(keyword.value)) : rawList.value
)

const dialogVisible = ref(false)
const dialogTitle = ref('新增供应商')
const isEdit = ref(false)
const editId = ref(null)
const submitLoading = ref(false)
const formRef = ref(null)

const form = reactive({ supplierName: '', contactPerson: '', contactPhone: '', address: '' })

const rules = {
  supplierName: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
  contactPerson: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  contactPhone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$|^\d{7,12}$/, message: '请输入有效的电话号码', trigger: 'blur' },
  ],
}

const fetchData = async () => {
  loading.value = true
  try {
    const res = await request({ url: '/supplier/list', method: 'get' })
    rawList.value = res.data
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)

const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新增供应商'
  editId.value = null
  Object.assign(form, { supplierName: '', contactPerson: '', contactPhone: '', address: '' })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑供应商'
  editId.value = row.supplierId
  Object.assign(form, {
    supplierName: row.supplierName,
    contactPerson: row.contactPerson,
    contactPhone: row.contactPhone,
    address: row.address || '',
  })
  dialogVisible.value = true
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm(`确定删除供应商「${row.supplierName}」吗？`, '删除确认', {
    type: 'warning', confirmButtonText: '确定删除', confirmButtonClass: 'el-button--danger',
  })
  await request({ url: `/supplier/${row.supplierId}`, method: 'delete' })
  ElMessage.success('删除成功')
  fetchData()
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    if (isEdit.value) {
      await request({ url: `/supplier/${editId.value}`, method: 'put', data: { ...form } })
      ElMessage.success('编辑成功')
    } else {
      await request({ url: '/supplier/add', method: 'post', data: { ...form } })
      ElMessage.success('新增供应商成功')
    }
    dialogVisible.value = false
    fetchData()
  } finally {
    submitLoading.value = false
  }
}
</script>

<style scoped>
.page-container { display: flex; flex-direction: column; gap: 16px; }
.toolbar-card :deep(.el-card__body) { padding: 16px 20px 0; }
.table-card :deep(.el-card__body) { padding: 0; }
</style>
