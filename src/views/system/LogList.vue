<template>
  <div class="page-container">
    <el-card class="table-card" shadow="never">
      <template #header>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span>操作日志</span>
          <el-button size="small" :icon="Refresh" @click="fetchData">刷新</el-button>
        </div>
      </template>
      <el-table v-loading="loading" :data="list" border stripe size="small">
        <el-table-column prop="logId"     label="ID"      width="70"  align="center" />
        <el-table-column prop="username"  label="操作人"  width="110" align="center" />
        <el-table-column prop="operation" label="操作描述" width="160" />
        <el-table-column prop="method"    label="方法"     min-width="260" show-overflow-tooltip />
        <el-table-column prop="status"    label="状态"     width="80"  align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'success' : 'danger'" size="small">
              {{ row.status === 0 ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="操作时间" width="180" align="center">
          <template #default="{ row }">{{ row.createTime?.replace('T',' ') }}</template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[20, 50, 100]"
          layout="total, sizes, prev, pager, next"
          background
          @size-change="fetchData"
          @current-change="fetchData"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { Refresh } from '@element-plus/icons-vue'
import request from '@/utils/request'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(20)

const fetchData = async () => {
  loading.value = true
  try {
    const res = await request({ url: '/log/page', method: 'get', params: { pageNum: pageNum.value, pageSize: pageSize.value } })
    list.value = res.data.list
    total.value = res.data.total
  } finally { loading.value = false }
}

onMounted(fetchData)
</script>

<style scoped>
.page-container { display: flex; flex-direction: column; gap: 16px; }
.table-card :deep(.el-card__body) { padding: 0; }
.table-card :deep(.el-card__header) { padding: 12px 20px; }
.pagination-wrap { display: flex; justify-content: flex-end; padding: 16px 20px; }
</style>
