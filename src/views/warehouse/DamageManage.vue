<template>
  <div class="page-container">
    <el-row :gutter="16">
      <el-col :span="9">
        <el-card shadow="never" header="⚠️ 提交报损单">
          <el-alert title="提交后将自动扣减对应库存，请谨慎操作" type="warning" :closable="false" show-icon style="margin-bottom:16px" />
          <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
            <el-form-item label="物料" prop="materialId">
              <el-select v-model="form.materialId" placeholder="请选择报损物料" filterable style="width:100%" @change="onMaterialChange">
                <el-option
                  v-for="m in materialOptions" :key="m.materialId"
                  :label="`${m.materialName}（${m.specification || '-'}）`"
                  :value="m.materialId"
                />
              </el-select>
            </el-form-item>
            <el-form-item v-if="currentStock !== null" label=" ">
              <el-alert :title="`当前可用库存：${currentStock} ${currentUnit}`" :type="currentStock <= 0 ? 'error' : 'info'" :closable="false" show-icon />
            </el-form-item>
            <el-form-item label="报损数量" prop="damageQuantity">
              <el-input-number v-model="form.damageQuantity" :min="1" :precision="0" style="width:100%" />
            </el-form-item>
            <el-form-item label="报损原因" prop="reason">
              <el-select v-model="form.reason" placeholder="请选择报损原因" style="width:100%">
                <el-option label="生产损耗" value="生产损耗" />
                <el-option label="质量问题" value="质量问题" />
                <el-option label="存储损坏" value="存储损坏" />
                <el-option label="过期失效" value="过期失效" />
                <el-option label="其他原因" value="其他原因" />
              </el-select>
            </el-form-item>
            <el-form-item label="经办人" prop="operator">
              <el-input v-model="form.operator" placeholder="请输入经办人姓名" clearable />
            </el-form-item>
            <el-form-item>
              <el-button type="danger" :loading="submitLoading" style="width:100%" @click="handleSubmit">确认提交报损</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>

      <el-col :span="15">
        <el-card shadow="never">
          <template #header>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span>📋 报损历史记录</span>
              <el-button size="small" :icon="Refresh" @click="fetchRecords">刷新</el-button>
            </div>
          </template>
          <el-table v-loading="recordLoading" :data="records" border stripe size="small" max-height="500">
            <el-table-column prop="materialName" label="物料名称" min-width="130" show-overflow-tooltip />
            <el-table-column prop="damageQuantity" label="报损数量" width="90" align="right">
              <template #default="{ row }"><el-tag type="danger">-{{ row.damageQuantity }}</el-tag></template>
            </el-table-column>
            <el-table-column prop="reason" label="报损原因" width="110" align="center" />
            <el-table-column prop="operator" label="经办人" width="100" align="center" />
            <el-table-column prop="createTime" label="报损时间" width="165" align="center">
              <template #default="{ row }">{{ row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-' }}</template>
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
import { Refresh } from '@element-plus/icons-vue'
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

const form = reactive({
  materialId: null,
  damageQuantity: 1,
  reason: '',
  operator: userStore.userInfo?.realName || userStore.userInfo?.username || '',
})

const rules = {
  materialId:     [{ required: true, message: '请选择物料', trigger: 'change' }],
  damageQuantity: [{ required: true, message: '请输入报损数量', trigger: 'blur' }],
  reason:         [{ required: true, message: '请选择报损原因', trigger: 'change' }],
  operator:       [{ required: true, message: '请输入经办人', trigger: 'blur' }],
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
    const res = await request({ url: '/damage/list', method: 'get' })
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
    await request({ url: '/damage/submit', method: 'post', data: { ...form } })
    ElMessage.success('报损单提交成功，已自动同步扣减库存！')
    if (currentStock.value !== null) currentStock.value -= form.damageQuantity
    form.materialId = null
    form.damageQuantity = 1
    form.reason = ''
    currentStock.value = null
    formRef.value?.clearValidate()
    fetchRecords()
  } finally {
    submitLoading.value = false
  }
}
</script>

<style scoped>
.page-container { display: flex; flex-direction: column; gap: 16px; }
</style>
