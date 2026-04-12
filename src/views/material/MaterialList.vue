<template>
  <div class="page-container">

    <!-- 搜索 / 操作栏 -->
    <el-card class="toolbar-card" shadow="never">
      <el-form :model="queryParams" inline>
        <el-form-item label="物料名称">
          <el-input
            v-model="queryParams.keyword"
            placeholder="请输入物料名称"
            clearable
            style="width: 220px"
            :prefix-icon="Search"
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleQuery">查询</el-button>
          <el-button :icon="Refresh" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <div class="toolbar-actions">
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增物料</el-button>
        <el-button type="success" :icon="Download" @click="handleExport">导出Excel</el-button>
      </div>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card" shadow="never">
      <el-table
        v-loading="tableLoading"
        :data="tableData"
        border
        stripe
        row-key="materialId"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="materialId" label="物料ID" width="90" align="center" />
        <el-table-column prop="materialName" label="物料名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="specification" label="规格型号" width="160" show-overflow-tooltip />
        <el-table-column prop="unit" label="计量单位" width="100" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ row.unit }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="categoryId" label="物料分类" width="110" align="center">
          <template #default="{ row }">
            <el-tag size="small" type="info">{{ categoryLabel(row.categoryId) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" align="center">
          <template #default="{ row }">
            {{ row.createTime ? row.createTime.replace('T', ' ') : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" align="center" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">编辑</el-button>
            <el-divider direction="vertical" />
            <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @size-change="fetchList"
          @current-change="fetchList"
        />
      </div>
    </el-card>

    <!-- 新增 / 编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      draggable
      destroy-on-close
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="90px"
        label-position="right"
      >
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="form.materialName" placeholder="请输入物料名称" clearable />
        </el-form-item>

        <el-form-item label="规格型号" prop="specification">
          <el-input v-model="form.specification" placeholder="请输入规格型号" clearable />
        </el-form-item>

        <el-form-item label="计量单位" prop="unit">
          <el-select v-model="form.unit" placeholder="请选择计量单位" clearable style="width: 100%">
            <el-option
              v-for="item in unitOptions"
              :key="item.dictValue"
              :label="item.dictLabel"
              :value="item.dictValue"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="物料分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择物料分类" style="width:100%">
            <el-option v-for="c in categoryOptions" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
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
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus, Edit, Delete, Download } from '@element-plus/icons-vue'
import * as XLSX from 'xlsx'
import request from '@/utils/request'

// ── 查询参数（对应后端 /material/page 接口） ──────────────
const queryParams = reactive({
  keyword: '',
  pageNum: 1,
  pageSize: 10,
})

const tableLoading = ref(false)
const tableData = ref([])
const total = ref(0)

// ── 计量单位字典（来自 /dict/type/material_unit） ─────────
const unitOptions = ref([])

// ── 物料分类 ──────────────────────────────────────────────
const categoryOptions = [
  { id: 1, name: '原材料' },
  { id: 2, name: '半成品' },
  { id: 3, name: '成品' },
  { id: 4, name: '辅材' },
  { id: 5, name: '备件' },
]
const categoryLabel = (id) => categoryOptions.find(c => c.id === id)?.name || `分类${id}`

// ── 弹窗 ─────────────────────────────────────────────────
const dialogVisible = ref(false)
const dialogTitle = ref('新增物料')
const submitLoading = ref(false)
const formRef = ref(null)
const isEdit = ref(false)

const defaultForm = () => ({
  materialId: null,
  materialName: '',
  specification: '',
  unit: '',
  categoryId: null,
})
const form = reactive(defaultForm())

// ── 校验规则 ─────────────────────────────────────────────
const rules = {
  materialName: [
    { required: true, message: '请输入物料名称', trigger: 'blur' },
    { max: 50, message: '物料名称不超过 50 个字符', trigger: 'blur' },
  ],
  unit: [
    { required: true, message: '请选择计量单位', trigger: 'change' },
  ],
  categoryId: [
    { required: true, message: '请选择物料分类', trigger: 'change' },
  ],
}

// ── 初始化 ───────────────────────────────────────────────
onMounted(() => {
  fetchList()
  fetchUnitOptions()
})

// ── 获取物料分页列表（GET /material/page） ────────────────
const fetchList = async () => {
  tableLoading.value = true
  try {
    const res = await request({
      url: '/material/page',
      method: 'get',
      params: queryParams,
    })
    // 后端返回 data: { total, list }
    tableData.value = res.data.list
    total.value = res.data.total
  } finally {
    tableLoading.value = false
  }
}

// ── 获取计量单位字典（GET /dict/type/material_unit） ──────
const fetchUnitOptions = async () => {
  try {
    const res = await request({ url: '/dict/type/material_unit', method: 'get' })
    unitOptions.value = res.data
  } catch {
    // 字典加载失败不影响主功能
  }
}

// ── 查询 / 重置 ───────────────────────────────────────────
const handleQuery = () => {
  queryParams.pageNum = 1
  fetchList()
}

const handleReset = () => {
  queryParams.keyword = ''
  queryParams.pageNum = 1
  fetchList()
}

// ── 新增 ─────────────────────────────────────────────────
const handleAdd = () => {
  isEdit.value = false
  dialogTitle.value = '新增物料'
  Object.assign(form, defaultForm())
  dialogVisible.value = true
}

// ── 编辑（当前后端无单条查询接口，用行数据填充） ──────────
const handleEdit = (row) => {
  isEdit.value = true
  dialogTitle.value = '编辑物料'
  Object.assign(form, {
    materialId: row.materialId,
    materialName: row.materialName,
    specification: row.specification,
    unit: row.unit,
    categoryId: row.categoryId,
  })
  dialogVisible.value = true
}

// ── 提交 ─────────────────────────────────────────────────
const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const payload = { materialName: form.materialName, specification: form.specification, unit: form.unit, categoryId: form.categoryId }
    if (isEdit.value) {
      await request({ url: `/material/${form.materialId}`, method: 'put', data: payload })
    } else {
      await request({ url: '/material/add', method: 'post', data: payload })
    }
    ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    fetchList()
  } finally {
    submitLoading.value = false
  }
}

// ── 删除 ─────────────────────────────────────────────────
const handleDelete = async (row) => {
  await ElMessageBox.confirm(`确定删除物料「${row.materialName}」吗？删除后无法恢复。`, '删除确认', {
    type: 'warning', confirmButtonText: '确定删除', confirmButtonClass: 'el-button--danger',
  })
  await request({ url: `/material/${row.materialId}`, method: 'delete' })
  ElMessage.success('删除成功')
  fetchList()
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
}

// ── Excel 导出（当前分页全量数据） ────────────────────────
const handleExport = async () => {
  try {
    // 拉取所有数据（不分页）
    const res = await request({ url: '/material/page', method: 'get', params: { keyword: queryParams.keyword, pageNum: 1, pageSize: 9999 } })
    const list = res.data.list || []
    const rows = list.map(m => ({
      '物料ID': m.materialId,
      '物料名称': m.materialName,
      '规格型号': m.specification || '',
      '计量单位': m.unit,
      '分类ID': m.categoryId,
      '创建时间': m.createTime ? m.createTime.replace('T', ' ') : '',
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, '物料台账')
    XLSX.writeFile(wb, `物料台账_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.xlsx`)
    ElMessage.success(`已导出 ${rows.length} 条数据`)
  } catch {
    ElMessage.error('导出失败')
  }
}
</script>

<style scoped>
.page-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar-card :deep(.el-card__body) {
  padding: 16px 20px 0;
}

.toolbar-actions {
  padding: 0 0 16px;
}

.table-card :deep(.el-card__body) {
  padding: 0;
}

.table-card :deep(.el-table) {
  border-radius: 0;
}

.pagination-wrap {
  display: flex;
  justify-content: flex-end;
  padding: 16px 20px;
}
</style>
