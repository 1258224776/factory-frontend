<template>
  <div class="dashboard-page">
    <section class="hero-band">
      <div>
        <div class="hero-title">你好，{{ userName }}</div>
        <div class="hero-subtitle">
          首页会自动汇总物料、库存、供应商、出入库和报损数据，帮助你先看整体，再进页面处理细节。
        </div>
      </div>
      <div class="hero-meta">
        <el-tag type="danger" effect="dark">低库存 {{ overview.lowStockCount }} 项</el-tag>
        <el-tag type="info" effect="dark">{{ currentDate }}</el-tag>
      </div>
    </section>

    <el-row :gutter="16" class="metric-row">
      <el-col v-for="card in statCards" :key="card.key" :xs="12" :sm="8" :lg="4">
        <el-skeleton :loading="loading" animated>
          <template #template>
            <div class="metric-card" :class="card.color">
              <el-skeleton-item variant="circle" style="width: 48px; height: 48px; opacity: 0.4" />
              <div class="metric-copy" style="flex: 1">
                <el-skeleton-item variant="h3" style="width: 60%; opacity: 0.4" />
                <el-skeleton-item variant="text" style="width: 40%; margin-top: 8px; opacity: 0.4" />
              </div>
            </div>
          </template>
          <template #default>
            <div class="metric-card" :class="card.color">
              <div class="metric-icon">
                <el-icon><component :is="card.icon" /></el-icon>
              </div>
              <div class="metric-copy">
                <div class="metric-value">{{ card.value }}</div>
                <div class="metric-label">{{ card.label }}</div>
              </div>
            </div>
          </template>
        </el-skeleton>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="content-row">
      <el-col :span="8">
        <el-card shadow="never" class="panel-card">
          <template #header>
            <div class="panel-head">
              <span><el-icon><Warning /></el-icon>库存状态分布</span>
              <el-tag size="small" type="danger">预警 {{ overview.lowStockCount }} 项</el-tag>
            </div>
          </template>
          <div class="status-summary">
            <div v-for="item in statusItems" :key="item.label" class="status-item">
              <div class="status-item__head">
                <span>{{ item.label }}</span>
                <strong>{{ item.value }}</strong>
              </div>
              <el-progress :percentage="item.rate" :color="item.color" :stroke-width="10" />
            </div>
          </div>
        </el-card>

        <el-card shadow="never" class="panel-card panel-card--table">
          <template #header>
            <div class="panel-head">
              <span><el-icon><Warning /></el-icon>库存预警列表</span>
              <el-tag size="small" type="danger">{{ lowStockRows.length }} 项</el-tag>
            </div>
          </template>
          <el-skeleton :loading="loading" animated>
            <template #default>
              <el-table v-if="lowStockRows.length" :data="lowStockRows" border stripe size="small">
                <el-table-column prop="materialName" label="物料名称" min-width="140" show-overflow-tooltip />
                <el-table-column prop="warehouseLocation" label="库位" width="90" align="center" />
                <el-table-column prop="currentQuantity" label="当前库存" width="90" align="right">
                  <template #default="{ row }">
                    <el-tag :type="row.currentQuantity === 0 ? 'danger' : 'warning'">
                      {{ row.currentQuantity }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="minLimit" label="预警下限" width="90" align="right" />
                <el-table-column prop="statusLabel" label="状态" width="80" align="center" />
              </el-table>
              <el-empty v-else description="暂无库存预警" />
            </template>
          </el-skeleton>
        </el-card>
      </el-col>

      <el-col :span="16">
        <el-card shadow="never" class="panel-card panel-card--tabs">
          <template #header>
            <div class="panel-head">
              <span><el-icon><List /></el-icon>业务动态</span>
              <el-button size="small" :icon="Refresh" @click="fetchOverview">刷新</el-button>
            </div>
          </template>
          <el-tabs v-model="activeTab" class="dashboard-tabs">
            <el-tab-pane label="业务动态" name="activity">
              <div class="tab-pane-inner">
                <el-empty v-if="!loading && recentActivities.length === 0" description="暂无业务动态" />
                <el-timeline v-else class="activity-timeline">
                  <el-timeline-item
                    v-for="item in recentActivities"
                    :key="activityKey(item)"
                    :timestamp="formatDateTime(item.time)"
                    placement="top"
                  >
                    <div class="activity-item">
                      <div class="activity-item__head">
                        <el-tag :type="activityTagType(item.type)" size="small">{{ item.type }}</el-tag>
                        <strong>{{ item.title }}</strong>
                      </div>
                      <div class="activity-item__detail">{{ item.detail }}</div>
                      <div class="activity-item__meta">经办人：{{ item.operatorName || '系统' }}</div>
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </div>
            </el-tab-pane>

            <el-tab-pane v-if="canViewLogs" label="操作日志" name="log">
              <div class="tab-pane-inner">
                <el-empty v-if="!loading && recentLogs.length === 0" description="暂无操作日志" />
                <el-table v-else :data="recentLogs" border stripe size="small">
                  <el-table-column prop="username" label="操作人" width="110" align="center" />
                  <el-table-column prop="operation" label="操作内容" min-width="160" show-overflow-tooltip />
                  <el-table-column prop="method" label="方法" min-width="220" show-overflow-tooltip />
                  <el-table-column prop="status" label="状态" width="80" align="center">
                    <template #default="{ row }">
                      <el-tag :type="logTagType(row.status)" size="small">
                        {{ row.status === 0 ? '成功' : '失败' }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="createTime" label="时间" width="170" align="center">
                    <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
                  </el-table-column>
                </el-table>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { Box, Download, List, OfficeBuilding, Refresh, Upload, Van, Warning } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import request from '@/utils/request'
import { formatDateTime } from '@/utils/format'

const userStore = useUserStore()
const loading = ref(false)
const activeTab = ref('activity')

const createOverview = () => ({
  materialCount: 0,
  stockCount: 0,
  supplierCount: 0,
  inboundCount: 0,
  outboundCount: 0,
  damageCount: 0,
  lowStockCount: 0,
  warningStockCount: 0,
  zeroStockCount: 0,
  normalStockCount: 0,
  lowStockList: [],
  recentActivities: [],
  recentLogs: [],
})

const overview = ref(createOverview())

const currentDate = computed(() =>
  new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })
)

const userName = computed(() => userStore.userInfo?.realName || userStore.userInfo?.username || '用户')
const canViewLogs = computed(() => Number(userStore.userInfo?.roleId) === 1)

const statCards = computed(() => ([
  { key: 'material', color: 'blue', icon: Box, value: overview.value.materialCount, label: '物料种类' },
  { key: 'stock', color: 'green', icon: OfficeBuilding, value: overview.value.stockCount, label: '库存条目' },
  { key: 'supplier', color: 'teal', icon: Van, value: overview.value.supplierCount, label: '供应商数量' },
  { key: 'inbound', color: 'purple', icon: Upload, value: overview.value.inboundCount, label: '入库单数' },
  { key: 'outbound', color: 'orange', icon: Download, value: overview.value.outboundCount, label: '出库单数' },
  { key: 'damage', color: 'red', icon: Warning, value: overview.value.damageCount, label: '报损单数' },
]))

const percent = (part, total) => {
  if (!total) return 0
  return Math.round((part / total) * 100)
}

const statusItems = computed(() => ([
  {
    label: '正常库存',
    value: overview.value.normalStockCount,
    rate: percent(overview.value.normalStockCount, overview.value.stockCount),
    color: '#52c41a',
  },
  {
    label: '库存预警',
    value: overview.value.warningStockCount,
    rate: percent(overview.value.warningStockCount, overview.value.stockCount),
    color: '#faad14',
  },
  {
    label: '库存清零',
    value: overview.value.zeroStockCount,
    rate: percent(overview.value.zeroStockCount, overview.value.stockCount),
    color: '#f5222d',
  },
]))

const lowStockRows = computed(() => overview.value.lowStockList || [])
const recentActivities = computed(() => overview.value.recentActivities || [])
const recentLogs = computed(() => overview.value.recentLogs || [])

const activityTagType = (type) => {
  if (type === '入库') return 'success'
  if (type === '出库') return 'warning'
  if (type === '报损') return 'danger'
  return 'info'
}

const logTagType = (status) => (status === 0 ? 'success' : 'danger')

const activityKey = (item) => `${item.type}-${item.title}-${item.time || ''}`

const fetchOverview = async () => {
  loading.value = true
  try {
    const res = await request({ url: '/dashboard/overview', method: 'get' })
    overview.value = {
      ...createOverview(),
      ...(res.data || {}),
      lowStockList: res.data?.lowStockList || [],
      recentActivities: res.data?.recentActivities || [],
      recentLogs: res.data?.recentLogs || [],
    }
    if (!canViewLogs.value && activeTab.value === 'log') {
      activeTab.value = 'activity'
    }
  } finally {
    loading.value = false
  }
}

onMounted(fetchOverview)
</script>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hero-band {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px 28px;
  border-radius: 8px;
  background: linear-gradient(135deg, #1677ff, #0b5bd3);
  color: #fff;
}

.hero-title {
  font-size: 22px;
  font-weight: 700;
  line-height: 1.3;
}

.hero-subtitle {
  margin-top: 6px;
  font-size: 14px;
  line-height: 1.6;
  opacity: 0.9;
}

.hero-meta {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.metric-row {
  margin-top: 0;
}

.metric-card {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 96px;
  padding: 18px;
  color: #fff;
  border-radius: 8px;
}

.metric-card.blue {
  background: linear-gradient(135deg, #1677ff, #4d96ff);
}

.metric-card.green {
  background: linear-gradient(135deg, #52c41a, #73d13d);
}

.metric-card.teal {
  background: linear-gradient(135deg, #13c2c2, #36cfc9);
}

.metric-card.purple {
  background: linear-gradient(135deg, #722ed1, #9254de);
}

.metric-card.orange {
  background: linear-gradient(135deg, #fa8c16, #ffa940);
}

.metric-card.red {
  background: linear-gradient(135deg, #f5222d, #ff6b72);
}

.metric-icon {
  font-size: 38px;
  opacity: 0.95;
}

.metric-value {
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
}

.metric-label {
  margin-top: 6px;
  font-size: 13px;
  opacity: 0.92;
}

.content-row > .el-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-card :deep(.el-card__header) {
  padding: 12px 18px;
}

.panel-card :deep(.el-card__body) {
  padding: 0;
}

.panel-card--tabs :deep(.el-card__body) {
  padding: 0;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-weight: 600;
}

.panel-head span {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-summary {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
}

.status-item__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}

.tab-pane-inner {
  padding: 18px;
}

.activity-timeline {
  padding-left: 4px;
}

.activity-item {
  padding-bottom: 4px;
}

.activity-item__head {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.activity-item__detail {
  margin-top: 8px;
  line-height: 1.6;
  color: #303133;
}

.activity-item__meta {
  margin-top: 6px;
  font-size: 12px;
  color: #909399;
}
</style>
