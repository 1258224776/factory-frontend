<template>
  <div class="dashboard">
    <!-- 欢迎栏 -->
    <div class="welcome-bar">
      <div class="welcome-text">
        <h2>你好，{{ userStore.userInfo?.realName || userStore.userInfo?.username }} 👋</h2>
        <p>欢迎回到工厂物料管理系统，今天也要加油哦！</p>
      </div>
      <div class="welcome-date">{{ currentDate }}</div>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :span="6" v-for="(card, i) in statCards" :key="i">
        <el-skeleton :loading="loading" animated>
          <template #template>
            <div class="stat-card" :class="card.color">
              <el-skeleton-item variant="circle" style="width:48px;height:48px;opacity:0.4" />
              <div class="stat-info" style="flex:1">
                <el-skeleton-item variant="h3" style="width:60%;opacity:0.4" />
                <el-skeleton-item variant="text" style="width:40%;margin-top:8px;opacity:0.4" />
              </div>
            </div>
          </template>
          <template #default>
            <div class="stat-card" :class="card.color">
              <div class="stat-icon"><el-icon><component :is="card.icon" /></el-icon></div>
              <div class="stat-info">
                <div class="stat-value">{{ card.value }}</div>
                <div class="stat-label">{{ card.label }}</div>
              </div>
            </div>
          </template>
        </el-skeleton>
      </el-col>
    </el-row>

    <!-- 库存预警表 -->
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span><el-icon><Warning /></el-icon> 库存预警列表</span>
          <el-tag type="danger" size="small">{{ lowStockList.length }} 项预警</el-tag>
        </div>
      </template>
      <el-table :data="lowStockList" border stripe size="small" v-loading="loading">
        <el-table-column prop="materialName" label="物料名称" min-width="160" />
        <el-table-column prop="warehouseLocation" label="仓库位置" width="140" align="center" />
        <el-table-column prop="currentQuantity" label="当前库存" width="110" align="right">
          <template #default="{ row }">
            <el-tag type="danger">{{ row.currentQuantity }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="minLimit" label="预警下限" width="110" align="right" />
        <el-table-column label="库存状态" width="160" align="center">
          <template #default="{ row }">
            <el-progress
              :percentage="row.minLimit > 0 ? Math.min(100, Math.round(row.currentQuantity / row.minLimit * 100)) : 0"
              :color="row.currentQuantity === 0 ? '#f56c6c' : '#e6a23c'"
              :stroke-width="8"
            />
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="!loading && lowStockList.length === 0" description="暂无库存预警，一切正常！" />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { Box, OfficeBuilding, Warning, Van } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import request from '@/utils/request'

const userStore = useUserStore()
const loading = ref(false)

const currentDate = computed(() =>
  new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })
)

const stats = reactive({ materialCount: 0, stockCount: 0, lowStockCount: 0, supplierCount: 0 })

const statCards = computed(() => [
  { color: 'blue',   icon: Box,            value: stats.materialCount, label: '物料种类' },
  { color: 'green',  icon: OfficeBuilding, value: stats.stockCount,    label: '库存条目' },
  { color: 'orange', icon: Warning,        value: stats.lowStockCount, label: '库存预警' },
  { color: 'purple', icon: Van,            value: stats.supplierCount, label: '供应商数' },
])
const lowStockList = ref([])

onMounted(async () => {
  loading.value = true
  try {
    const [matRes, stockRes, supRes] = await Promise.all([
      request({ url: '/material/list', method: 'get' }),
      request({ url: '/stock/list', method: 'get' }),
      request({ url: '/supplier/list', method: 'get' }),
    ])

    const materialMap = {}
    matRes.data.forEach(m => { materialMap[m.materialId] = m.materialName })

    stats.materialCount = matRes.data.length
    stats.stockCount = stockRes.data.length
    stats.supplierCount = supRes.data.length

    const warnings = stockRes.data
      .filter(s => s.currentQuantity <= s.minLimit)
      .map(s => ({ ...s, materialName: materialMap[s.materialId] || `物料#${s.materialId}` }))

    lowStockList.value = warnings
    stats.lowStockCount = warnings.length
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.dashboard { display: flex; flex-direction: column; gap: 16px; }

.welcome-bar {
  background: linear-gradient(135deg, #1890ff, #096dd9);
  border-radius: 8px;
  padding: 24px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #fff;
}
.welcome-text h2 { margin: 0 0 6px; font-size: 20px; }
.welcome-text p  { margin: 0; opacity: 0.85; font-size: 14px; }
.welcome-date    { font-size: 14px; opacity: 0.8; }

.stat-card {
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  color: #fff;
  margin-bottom: 0;
}
.stat-card.blue   { background: linear-gradient(135deg, #1890ff, #40a9ff); }
.stat-card.green  { background: linear-gradient(135deg, #52c41a, #73d13d); }
.stat-card.orange { background: linear-gradient(135deg, #fa8c16, #ffa940); }
.stat-card.purple { background: linear-gradient(135deg, #722ed1, #9254de); }

.stat-icon { font-size: 40px; opacity: 0.9; }
.stat-value { font-size: 32px; font-weight: 700; line-height: 1; }
.stat-label { font-size: 13px; margin-top: 6px; opacity: 0.9; }

.card-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.card-header span { display: flex; align-items: center; gap: 6px; font-weight: 600; }
</style>
