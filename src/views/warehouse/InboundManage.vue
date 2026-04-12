<template>
  <div class="page-container">
    <el-row :gutter="16">
      <!-- 入库表单 -->
      <el-col :span="9">
        <el-card shadow="never">
          <template #header>
            <div style="display:flex;align-items:center;gap:6px;font-weight:600">
              <el-icon><Download /></el-icon> 提交入库单
            </div>
          </template>
          <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
            <el-form-item label="物料" prop="materialId">
              <el-select v-model="form.materialId" placeholder="请选择物料" filterable style="width:100%">
                <el-option
                  v-for="m in materialOptions" :key="m.materialId"
                  :label="`${m.materialName}（${m.specification || '-'}）`"
                  :value="m.materialId"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="供应商" prop="supplierId">
              <el-select v-model="form.supplierId" placeholder="请选择供应商" filterable style="width:100%">
                <el-option v-for="s in supplierOptions" :key="s.supplierId" :label="s.supplierName" :value="s.supplierId" />
              </el-select>
            </el-form-item>
            <el-form-item label="入库数量" prop="quantity">
              <el-input-number v-model="form.quantity" :min="1" :precision="0" style="width:100%" />
            </el-form-item>
            <el-form-item label="经办人">
              <el-input :value="userStore.userInfo?.realName || userStore.userInfo?.username" disabled />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitLoading" style="width:100%" @click="handleSubmit">确认入库</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <!-- 历史记录 -->
      <el-col :span="15">
        <el-card shadow="never">
          <template #header>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="display:flex;align-items:center;gap:6px;font-weight:600">
                <el-icon><List /></el-icon> 入库历史记录
              </span>
              <el-button size="small" :icon="Refresh" @click="fetchRecords">刷新</el-button>
            </div>
          </template>
          <el-empty v-if="!recordLoading && records.length === 0" description="暂无入库记录" :image-size="80" />
          <el-table v-else v-loading="recordLoading" :data="records" border stripe size="small" max-height="500">
            <el-table-column prop="inboundNo" label="入库单号" width="200" show-overflow-tooltip />
            <el-table-column prop="materialName" label="物料名称" min-width="130" show-overflow-tooltip />
            <el-table-column prop="supplierName" label="供应商" width="130" show-overflow-tooltip />
            <el-table-column prop="quantity" label="入库数量" width="90" align="right">
              <template #default="{ row }"><el-tag type="success">+{{ row.quantity }}</el-tag></template>
            </el-table-column>
            <el-table-column prop="inboundTime" label="入库时间" width="165" align="center">
              <template #default="{ row }">{{ formatDateTime(row.inboundTime) }}</template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Download, List } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import { useUserStore } from '@/stores/user'
import request from '@/utils/request'

const userStore = useUserStore()
const submitLoading = ref(false)
const recordLoading = ref(false)
const formRef = ref(null)
const materialOptions = ref([])
const supplierOptions = ref([])
const records = ref([])

const form = reactive({ materialId: null, supplierId: null, quantity: 1, handlerId: userStore.userInfo?.userId || null })

const rules = {
  materialId: [{ required: true, message: '请选择物料', trigger: 'change' }],
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入入库数量', trigger: 'blur' }],
}

const fetchRecords = async () => {
  recordLoading.value = true
  try {
    const res = await request({ url: '/inbound/list', method: 'get' })
    records.value = res.data
  } finally {
    recordLoading.value = false
  }
}

onMounted(async () => {
  const [matRes, supRes] = await Promise.all([
    request({ url: '/material/list', method: 'get' }),
    request({ url: '/supplier/list', method: 'get' }),
  ])
  materialOptions.value = matRes.data
  supplierOptions.value = supRes.data
  fetchRecords()
})

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    await request({ url: '/inbound/add', method: 'post', data: { ...form } })
    ElMessage.success('入库成功，库存已自动更新！')
    Object.assign(form, { materialId: null, supplierId: null, quantity: 1 })
    formRef.value?.resetFields()
    fetchRecords()
  } finally {
    submitLoading.value = false
  }
}
</script>

<style scoped>
.page-container { display: flex; flex-direction: column; gap: 16px; }
</style>
