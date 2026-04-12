<template>
  <div class="page-container">
    <el-row :gutter="16">
      <el-col :span="9">
        <el-card shadow="never">
          <template #header>
            <div style="display:flex;align-items:center;gap:6px;font-weight:600">
              <el-icon><Upload /></el-icon> 提交出库单
            </div>
          </template>
          <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
            <el-form-item label="物料" prop="materialId">
              <el-select v-model="form.materialId" placeholder="请选择物料" filterable style="width:100%" @change="onMaterialChange">
                <el-option
                  v-for="m in materialOptions" :key="m.materialId"
                  :label="`${m.materialName}（${m.specification || '-'}）`"
                  :value="m.materialId"
                />
              </el-select>
            </el-form-item>
            <el-form-item v-if="currentStock !== null" label=" ">
              <el-alert
                :title="`当前库存：${currentStock} ${currentUnit}`"
                :type="currentStock <= 0 ? 'error' : 'success'"
                :closable="false" show-icon
              />
            </el-form-item>
            <el-form-item label="出库数量" prop="quantity">
              <el-input-number v-model="form.quantity" :min="1" :precision="0" style="width:100%" />
            </el-form-item>
            <el-form-item label="领料部门" prop="department">
              <el-input v-model="form.department" placeholder="如：生产部" clearable />
            </el-form-item>
            <el-form-item label="用途说明" prop="purpose">
              <el-input v-model="form.purpose" type="textarea" :rows="2" placeholder="请简要描述出库用途" />
            </el-form-item>
            <el-form-item label="经办人">
              <el-input :value="userStore.userInfo?.realName || userStore.userInfo?.username" disabled />
            </el-form-item>
            <el-form-item>
              <el-button type="warning" :loading="submitLoading" style="width:100%" @click="handleSubmit">确认出库</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="15">
        <el-card shadow="never">
          <template #header>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span style="display:flex;align-items:center;gap:6px;font-weight:600">
                <el-icon><List /></el-icon> 出库历史记录
              </span>
              <el-button size="small" :icon="Refresh" @click="fetchRecords">刷新</el-button>
            </div>
          </template>
          <el-empty v-if="!recordLoading && records.length === 0" description="暂无出库记录" :image-size="80" />
          <el-table v-else v-loading="recordLoading" :data="records" border stripe size="small" max-height="500">
            <el-table-column prop="outboundNo" label="出库单号" width="200" show-overflow-tooltip />
            <el-table-column prop="materialName" label="物料名称" min-width="120" show-overflow-tooltip />
            <el-table-column prop="quantity" label="出库数量" width="90" align="right">
              <template #default="{ row }"><el-tag type="warning">-{{ row.quantity }}</el-tag></template>
            </el-table-column>
            <el-table-column prop="department" label="领料部门" width="110" align="center" />
            <el-table-column prop="purpose" label="用途" min-width="110" show-overflow-tooltip />
            <el-table-column prop="outboundTime" label="出库时间" width="165" align="center">
              <template #default="{ row }">{{ formatDateTime(row.outboundTime) }}</template>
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
import { Refresh, Upload, List } from '@element-plus/icons-vue'
import { formatDateTime } from '@/utils/format'
import { useUserStore } from '@/stores/user'
import request from '@/utils/request'

const userStore = useUserStore()
const submitLoading = ref(false)
const recordLoading = ref(false)
const formRef = ref(null)
const materialOptions = ref([])
const stockList = ref([])
const records = ref([])
const currentStock = ref(null)
const currentUnit = ref('')

const form = reactive({ materialId: null, quantity: 1, department: '', purpose: '', handlerId: userStore.userInfo?.userId || null })

const rules = {
  materialId: [{ required: true, message: '请选择物料', trigger: 'change' }],
  quantity:   [{ required: true, message: '请输入出库数量', trigger: 'blur' }],
  department: [{ required: true, message: '请输入领料部门', trigger: 'blur' }],
  purpose:    [{ required: true, message: '请填写用途说明', trigger: 'blur' }],
}

const onMaterialChange = (id) => {
  const mat = materialOptions.value.find(m => m.materialId === id)
  const stock = stockList.value.find(s => s.materialId === id)
  currentUnit.value = mat?.unit || ''
  currentStock.value = stock?.currentQuantity ?? null
}

const fetchRecords = async () => {
  recordLoading.value = true
  try {
    const res = await request({ url: '/outbound/list', method: 'get' })
    records.value = res.data
  } finally {
    recordLoading.value = false
  }
}

onMounted(async () => {
  const [matRes, stockRes] = await Promise.all([
    request({ url: '/material/list', method: 'get' }),
    request({ url: '/stock/list', method: 'get' }),
  ])
  materialOptions.value = matRes.data
  stockList.value = stockRes.data
  fetchRecords()
})

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    await request({ url: '/outbound/add', method: 'post', data: { ...form } })
    ElMessage.success('出库成功，库存已自动扣减！')
    if (currentStock.value !== null) currentStock.value -= form.quantity
    Object.assign(form, { materialId: null, quantity: 1, department: '', purpose: '' })
    currentStock.value = null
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
