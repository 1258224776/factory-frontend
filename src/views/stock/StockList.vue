<template>
  <div class="page-container">
    <el-card class="toolbar-card" shadow="never">
      <el-form inline>
        <el-form-item label="物料名称">
          <el-input v-model="keyword" placeholder="输入物料名称筛选" clearable style="width:220px" :prefix-icon="Search" />
        </el-form-item>
        <el-form-item label="库存状态">
          <el-select v-model="filterStatus" placeholder="全部" clearable style="width:140px">
            <el-option label="正常" value="normal" />
            <el-option label="预警" value="warning" />
            <el-option label="库存为零" value="empty" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Refresh" @click="fetchData">刷新</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card" shadow="never">
      <el-table v-loading="loading" :data="filteredList" border stripe row-key="stockId"
        :row-class-name="({ row }) => row.currentQuantity === 0 ? 'row-danger' : row.currentQuantity <= row.minLimit ? 'row-warning' : ''">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="materialName" label="物料名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="warehouseLocation" label="仓库位置" width="140" align="center" />
        <el-table-column prop="currentQuantity" label="当前库存" width="120" align="right">
          <template #default="{ row }">
            <span :class="row.currentQuantity === 0 ? 'qty-zero' : row.currentQuantity <= row.minLimit ? 'qty-warn' : 'qty-ok'">
              {{ row.currentQuantity }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="minLimit" label="预警下限" width="100" align="right" />
        <el-table-column prop="maxLimit" label="上限" width="100" align="right" />
        <el-table-column label="库存状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.currentQuantity === 0" type="danger" size="small">已清空</el-tag>
            <el-tag v-else-if="row.currentQuantity <= row.minLimit" type="warning" size="small">预警</el-tag>
            <el-tag v-else type="success" size="small">正常</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="库存进度" width="160" align="center">
          <template #default="{ row }">
            <el-progress
              :percentage="row.maxLimit > 0 ? Math.min(100, Math.round(row.currentQuantity / row.maxLimit * 100)) : 0"
              :color="row.currentQuantity === 0 ? '#f56c6c' : row.currentQuantity <= row.minLimit ? '#e6a23c' : '#52c41a'"
              :stroke-width="8"
            />
          </template>
        </el-table-column>
        <el-table-column prop="updateTime" label="更新时间" width="165" align="center">
          <template #default="{ row }">{{ formatDateTime(row.updateTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="90" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="handleAdjust(row)">调整</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        共 {{ filteredList.length }} 条，其中
        <el-tag type="danger" size="small">预警 {{ warnCount }} 条</el-tag>
      </div>
    </el-card>

    <!-- 库存调整弹窗 -->
    <el-dialog v-model="dialogVisible" title="手动调整库存" width="420px" draggable destroy-on-close>
      <el-descriptions :column="1" border size="small" style="margin-bottom:16px">
        <el-descriptions-item label="物料名称">{{ adjustRow?.materialName }}</el-descriptions-item>
        <el-descriptions-item label="当前库存">{{ adjustRow?.currentQuantity }}</el-descriptions-item>
      </el-descriptions>
      <el-form ref="formRef" :model="adjustForm" :rules="adjustRules" label-width="90px">
        <el-form-item label="调整后数量" prop="currentQuantity">
          <el-input-number v-model="adjustForm.currentQuantity" :min="0" :precision="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="仓库位置" prop="warehouseLocation">
          <el-input v-model="adjustForm.warehouseLocation" placeholder="如：A区01架" clearable />
        </el-form-item>
        <el-form-item label="预警下限" prop="minLimit">
          <el-input-number v-model="adjustForm.minLimit" :min="0" :precision="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="库存上限" prop="maxLimit">
          <el-input-number v-model="adjustForm.maxLimit" :min="0" :precision="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="调整原因" prop="adjustReason">
          <el-input v-model="adjustForm.adjustReason" placeholder="请输入调整原因（如：盘点调整、数据修正）" clearable />
        </el-form-item>
        <el-form-item label="操作人" prop="adjustOperator">
          <el-input v-model="adjustForm.adjustOperator" placeholder="请输入操作人姓名" clearable />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleAdjustSubmit">确 定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh, Edit } from '@element-plus/icons-vue'
import request from '@/utils/request'
import { formatDateTime } from '@/utils/format'

const loading = ref(false)
const rawList = ref([])
const keyword = ref('')
const filterStatus = ref('')

const filteredList = computed(() => {
  let list = rawList.value
  if (keyword.value) list = list.filter(s => s.materialName?.includes(keyword.value))
  if (filterStatus.value === 'normal')  list = list.filter(s => s.currentQuantity > s.minLimit)
  if (filterStatus.value === 'warning') list = list.filter(s => s.currentQuantity > 0 && s.currentQuantity <= s.minLimit)
  if (filterStatus.value === 'empty')   list = list.filter(s => s.currentQuantity === 0)
  return list
})

const warnCount = computed(() => rawList.value.filter(s => s.currentQuantity <= s.minLimit).length)

// ── 调整弹窗 ─────────────────────────────────────────────
const dialogVisible = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const adjustRow = ref(null)
const adjustForm = reactive({ currentQuantity: 0, warehouseLocation: '', minLimit: 0, maxLimit: 1000, adjustReason: '', adjustOperator: '' })
const adjustRules = {
  currentQuantity: [{ required: true, message: '请输入调整后数量', trigger: 'blur' }],
  maxLimit: [{ required: true, message: '请输入库存上限', trigger: 'blur' }],
}

const fetchData = async () => {
  loading.value = true
  try {
    const [stockRes, matRes] = await Promise.all([
      request({ url: '/stock/list', method: 'get' }),
      request({ url: '/material/list', method: 'get' }),
    ])
    const materialMap = {}
    matRes.data.forEach(m => { materialMap[m.materialId] = m.materialName })
    rawList.value = stockRes.data.map(s => ({
      ...s,
      materialName: materialMap[s.materialId] || `物料#${s.materialId}`,
    }))
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)

const handleAdjust = (row) => {
  adjustRow.value = row
  Object.assign(adjustForm, {
    currentQuantity: row.currentQuantity,
    warehouseLocation: row.warehouseLocation || '',
    minLimit: row.minLimit,
    maxLimit: row.maxLimit,
    adjustReason: '',
    adjustOperator: '',
  })
  dialogVisible.value = true
}

const handleAdjustSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitLoading.value = true
  try {
    await request({
      url: `/stock/${adjustRow.value.stockId}/adjust`,
      method: 'put',
      data: { ...adjustForm },
    })
    ElMessage.success('库存调整成功')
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
.table-footer { padding: 12px 20px; display: flex; align-items: center; gap: 8px; font-size: 13px; color: #666; }
.qty-ok   { color: #52c41a; font-weight: 600; }
.qty-warn { color: #e6a23c; font-weight: 600; }
.qty-zero { color: #f56c6c; font-weight: 600; }

/* 行背景高亮（需要 :deep 穿透 el-table 内部 tr） */
:deep(.row-warning) { background-color: #fffbe6 !important; }
:deep(.row-warning:hover > td) { background-color: #fff3b0 !important; }
:deep(.row-danger)  { background-color: #fff2f0 !important; }
:deep(.row-danger:hover > td)  { background-color: #ffd6d0 !important; }
</style>
