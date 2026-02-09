<template>
  <div class="questions-container">
    <el-card class="filter-card">
      <div class="filter-form">
        <el-form :inline="true" :model="filterForm" class="demo-form-inline">
          <el-form-item label="题目类型">
            <el-select v-model="filterForm.type" placeholder="请选择">
              <el-option label="全部" value=""></el-option>
              <el-option label="单选题" value="single"></el-option>
              <el-option label="多选题" value="multiple"></el-option>
              <el-option label="判断题" value="judgment"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleFilter">查询</el-button>
            <el-button @click="resetFilter">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="action-buttons">
        <el-button type="primary" @click="openAddDialog">
          <el-icon><Plus /></el-icon>
          <span>添加题目</span>
        </el-button>
        <el-button @click="batchImport">
          <el-icon><Upload /></el-icon>
          <span>批量导入</span>
        </el-button>
        <el-button @click="batchExport">
          <el-icon><Download /></el-icon>
          <span>批量导出</span>
        </el-button>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="questionsData" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="type" label="类型" width="120">
          <template #default="scope">
            <el-tag v-if="scope.row.type === 'single'">单选题</el-tag>
            <el-tag v-else-if="scope.row.type === 'multiple'" type="warning">多选题</el-tag>
            <el-tag v-else-if="scope.row.type === 'judgment'" type="success">判断题</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="题目内容"></el-table-column>
        <el-table-column prop="score" label="分值" width="80"></el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteQuestion(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 添加/编辑题目对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
    >
      <el-form :model="questionForm" :rules="rules" ref="questionFormRef" label-width="100px">
        <el-form-item label="题目类型" prop="type">
          <el-select v-model="questionForm.type" placeholder="请选择">
            <el-option label="单选题" value="single"></el-option>
            <el-option label="多选题" value="multiple"></el-option>
            <el-option label="判断题" value="judgment"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="题目内容" prop="content">
          <el-input v-model="questionForm.content" type="textarea" :rows="3" placeholder="请输入题目内容"></el-input>
        </el-form-item>
        <el-form-item v-if="questionForm.type !== 'judgment'" label="选项" prop="options">
          <div v-for="(option, index) in questionForm.options" :key="index" class="option-item">
            <el-input v-model="option.content" placeholder="请输入选项内容"></el-input>
            <el-button type="danger" size="small" @click="removeOption(index)">-</el-button>
          </div>
          <el-button type="primary" size="small" @click="addOption">+ 添加选项</el-button>
        </el-form-item>
        <el-form-item label="正确答案" prop="correctAnswer">
          <el-input v-model="questionForm.correctAnswer" placeholder="请输入正确答案"></el-input>
        </el-form-item>
        <el-form-item label="分值" prop="score">
          <el-input-number v-model="questionForm.score" :min="1" :max="10" :step="1"></el-input-number>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveQuestion">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Upload, Download } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const questionsData = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const filterForm = reactive({
  type: ''
})
const dialogVisible = ref(false)
const dialogTitle = ref('添加题目')
const questionFormRef = ref(null)
const questionForm = reactive({
  id: '',
  type: 'single',
  content: '',
  options: [
    { content: '' },
    { content: '' }
  ],
  correctAnswer: '',
  score: 1
})

const rules = {
  type: [
    { required: true, message: '请选择题目类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入题目内容', trigger: 'blur' }
  ],
  correctAnswer: [
    { required: true, message: '请输入正确答案', trigger: 'blur' }
  ],
  score: [
    { required: true, message: '请输入分值', trigger: 'blur' }
  ]
}

// 获取题目列表
const getQuestions = async () => {
  try {
    const response = await axios.get('/questions', {
      params: {
        type: filterForm.type,
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    questionsData.value = response.data.items
    total.value = response.data.total
  } catch (error) {
    ElMessage.error('获取题目列表失败')
    console.error(error)
  }
}

// 处理查询
const handleFilter = () => {
  currentPage.value = 1
  getQuestions()
}

// 重置查询
const resetFilter = () => {
  filterForm.type = ''
  currentPage.value = 1
  getQuestions()
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  getQuestions()
}

// 处理分页当前页变化
const handleCurrentChange = (current) => {
  currentPage.value = current
  getQuestions()
}

// 打开添加对话框
const openAddDialog = () => {
  dialogTitle.value = '添加题目'
  questionForm.id = ''
  questionForm.type = 'single'
  questionForm.content = ''
  questionForm.options = [
    { content: '' },
    { content: '' }
  ]
  questionForm.correctAnswer = ''
  questionForm.score = 1
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (row) => {
  dialogTitle.value = '编辑题目'
  questionForm.id = row.id
  questionForm.type = row.type
  questionForm.content = row.content
  questionForm.options = row.options || []
  questionForm.correctAnswer = row.correctAnswer
  questionForm.score = row.score
  dialogVisible.value = true
}

// 添加选项
const addOption = () => {
  questionForm.options.push({ content: '' })
}

// 移除选项
const removeOption = (index) => {
  questionForm.options.splice(index, 1)
}

// 保存题目
const saveQuestion = async () => {
  if (!questionFormRef.value) return
  await questionFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (questionForm.id) {
          // 编辑题目
          await axios.put(`/questions/${questionForm.id}`, questionForm)
          ElMessage.success('编辑成功')
        } else {
          // 添加题目
          await axios.post('/questions', questionForm)
          ElMessage.success('添加成功')
        }
        dialogVisible.value = false
        getQuestions()
      } catch (error) {
        ElMessage.error('保存失败')
        console.error(error)
      }
    }
  })
}

// 删除题目
const deleteQuestion = async (id) => {
  try {
    await axios.delete(`/questions/${id}`)
    ElMessage.success('删除成功')
    getQuestions()
  } catch (error) {
    ElMessage.error('删除失败')
    console.error(error)
  }
}

// 批量导入
const batchImport = () => {
  // 实现批量导入功能
  ElMessage.info('批量导入功能开发中')
}

// 批量导出
const batchExport = () => {
  // 实现批量导出功能
  ElMessage.info('批量导出功能开发中')
}

// 初始化
onMounted(() => {
  getQuestions()
})
</script>

<style scoped>
.questions-container {
  padding: 20px 0;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-form {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.table-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.option-item {
  display: flex;
  gap: 10px;
  margin-bottom: 10px;
  align-items: center;
}

.option-item .el-input {
  flex: 1;
}
</style>