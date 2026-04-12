<template>
  <div class="page-container">
    <el-row :gutter="16">
      <!-- 左侧：字典类型列表 -->
      <el-col :span="6">
        <el-card shadow="never" header="字典类型">
          <div
            v-for="type in typeList" :key="type"
            :class="['type-item', activeType === type ? 'active' : '']"
            @click="selectType(type)"
          >{{ type }}</div>
          <el-empty v-if="typeList.length === 0" description="暂无字典类型" :image-size="60" />
        </el-card>
      </el-col>

      <!-- 右侧：字典项列表 -->
      <el-col :span="18">
        <el-card shadow="never">
          <template #header>
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span>{{ activeType || '请选择字典类型' }} - 字典项列表</span>
              <el-button v-if="activeType" type="primary" :icon="Plus" size="small" @click="handleAdd">新增字典项</el-button>
            </div>
          </template>
          <el-table v-loading="tableLoading" :data="dictList" border stripe size="small">
            <el-table-column prop="dictLabel" label="显示名称" min-width="120" />
            <el-table-column prop="dictValue" label="数据值"   width="120" />
            <el-table-column prop="sortOrder" label="排序"     width="80"  align="center" />
            <el-table-column prop="status"    label="状态"     width="90"  align="center">
              <template #default="{ row }">
                <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
                  {{ row.status === 1 ? '正常' : '停用' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="140" align="center" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" link :icon="Edit"   @click="handleEdit(row)">编辑</el-button>
                <el-divider direction="vertical" />
                <el-button type="danger"  link :icon="Delete" @click="handleDelete(row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑字典项' : '新增字典项'" width="440px" draggable destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="字典类型" prop="dictType">
          <el-input v-model="form.dictType" placeholder="如：material_unit" clearable />
        </el-form-item>
        <el-form-item label="显示名称" prop="dictLabel">
          <el-input v-model="form.dictLabel" placeholder="如：千克" clearable />
        </el-form-item>
        <el-form-item label="数据值" prop="dictValue">
          <el-input v-model="form.dictValue" placeholder="如：kg" clearable />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sortOrder" :min="0" style="width:100%" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :value="1">正常</el-radio>
            <el-radio :value="0">停用</el-radio>
          </el-radio-group>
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
import { Plus, Edit, Delete } from '@element-plus/icons-vue'
import request from '@/utils/request'

const typeList = ref([])
const activeType = ref('')
const tableLoading = ref(false)
const dictList = ref([])

const dialogVisible = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)
const form = reactive({ dictId: null, dictType: '', dictLabel: '', dictValue: '', sortOrder: 0, status: 1 })
const rules = {
  dictType:  [{ required: true, message: '请输入字典类型', trigger: 'blur' }],
  dictLabel: [{ required: true, message: '请输入显示名称', trigger: 'blur' }],
  dictValue: [{ required: true, message: '请输入数据值',   trigger: 'blur' }],
}

const fetchTypes = async () => {
  const res = await request({ url: '/dict/types', method: 'get' })
  typeList.value = res.data
  if (res.data.length > 0 && !activeType.value) selectType(res.data[0])
}

const selectType = async (type) => {
  activeType.value = type
  tableLoading.value = true
  try {
    const res = await request({ url: `/dict/all/${type}`, method: 'get' })
    dictList.value = res.data
  } finally { tableLoading.value = false }
}

onMounted(fetchTypes)

const handleAdd = () => {
  isEdit.value = false
  Object.assign(form, { dictId: null, dictType: activeType.value, dictLabel: '', dictValue: '', sortOrder: 0, status: 1 })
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
      await request({ url: `/dict/${form.dictId}`, method: 'put', data: form })
    } else {
      await request({ url: '/dict/add', method: 'post', data: form })
    }
    ElMessage.success(isEdit.value ? '编辑成功' : '新增成功')
    dialogVisible.value = false
    fetchTypes()
    selectType(form.dictType)
  } finally { submitLoading.value = false }
}

const handleDelete = async (row) => {
  await ElMessageBox.confirm(`确定删除字典项「${row.dictLabel}」吗？`, '删除确认', { type: 'warning' })
  await request({ url: `/dict/${row.dictId}`, method: 'delete' })
  ElMessage.success('删除成功')
  selectType(activeType.value)
}
</script>

<style scoped>
.page-container { display: flex; flex-direction: column; gap: 16px; }
.type-item {
  padding: 10px 14px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  margin-bottom: 4px;
  transition: background 0.2s;
}
.type-item:hover { background: #f0f2f5; }
.type-item.active { background: #e6f4ff; color: #1890ff; font-weight: 600; }
</style>
