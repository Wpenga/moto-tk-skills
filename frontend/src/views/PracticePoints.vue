<template>
  <div class="practice-points-container">
    <el-card class="filter-card">
      <div class="filter-form">
        <el-form :inline="true" :model="filterForm" class="demo-form-inline">
          <el-form-item label="练习点名称">
            <el-input v-model="filterForm.name" placeholder="请输入练习点名称"></el-input>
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
          <span>添加练习点</span>
        </el-button>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="practicePointsData" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" label="练习点名称"></el-table-column>
        <el-table-column prop="address" label="地址"></el-table-column>
        <el-table-column prop="phone" label="联系电话" width="150"></el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="success" size="small" @click="manageDrivingSchools(scope.row)">管理驾校</el-button>
            <el-button type="danger" size="small" @click="deletePracticePoint(scope.row.id)">删除</el-button>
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

    <!-- 添加/编辑练习点对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
    >
      <el-form :model="practicePointForm" :rules="rules" ref="practicePointFormRef" label-width="100px">
        <el-form-item label="练习点名称" prop="name">
          <el-input v-model="practicePointForm.name" placeholder="请输入练习点名称"></el-input>
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="practicePointForm.address" type="textarea" :rows="2" placeholder="请输入地址"></el-input>
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="practicePointForm.phone" placeholder="请输入联系电话"></el-input>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="practicePointForm.description" type="textarea" :rows="3" placeholder="请输入描述"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="savePracticePoint">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 驾校管理对话框 -->
    <el-dialog
      v-model="drivingSchoolsDialogVisible"
      title="驾校管理"
      width="800px"
    >
      <div class="driving-schools-container">
        <div class="action-buttons">
          <el-button type="primary" @click="openAddDrivingSchoolDialog">
            <el-icon><Plus /></el-icon>
            <span>添加驾校</span>
          </el-button>
        </div>
        <el-table :data="drivingSchoolsData" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80"></el-table-column>
          <el-table-column prop="name" label="驾校名称"></el-table-column>
          <el-table-column prop="address" label="地址"></el-table-column>
          <el-table-column prop="phone" label="联系电话" width="150"></el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="scope">
              <el-button type="primary" size="small" @click="openEditDrivingSchoolDialog(scope.row)">编辑</el-button>
              <el-button type="danger" size="small" @click="deleteDrivingSchool(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="drivingSchoolsDialogVisible = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加/编辑驾校对话框 -->
    <el-dialog
      v-model="drivingSchoolDialogVisible"
      :title="drivingSchoolDialogTitle"
      width="600px"
    >
      <el-form :model="drivingSchoolForm" :rules="drivingSchoolRules" ref="drivingSchoolFormRef" label-width="100px">
        <el-form-item label="驾校名称" prop="name">
          <el-input v-model="drivingSchoolForm.name" placeholder="请输入驾校名称"></el-input>
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="drivingSchoolForm.address" type="textarea" :rows="2" placeholder="请输入地址"></el-input>
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="drivingSchoolForm.phone" placeholder="请输入联系电话"></el-input>
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="drivingSchoolForm.description" type="textarea" :rows="3" placeholder="请输入描述"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="drivingSchoolDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveDrivingSchool">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const practicePointsData = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const filterForm = reactive({
  name: ''
})
const dialogVisible = ref(false)
const dialogTitle = ref('添加练习点')
const practicePointFormRef = ref(null)
const practicePointForm = reactive({
  id: '',
  name: '',
  address: '',
  phone: '',
  description: ''
})

const rules = {
  name: [
    { required: true, message: '请输入练习点名称', trigger: 'blur' }
  ],
  address: [
    { required: true, message: '请输入地址', trigger: 'blur' }
  ]
}

// 驾校管理相关
const drivingSchoolsDialogVisible = ref(false)
const drivingSchoolDialogVisible = ref(false)
const drivingSchoolDialogTitle = ref('添加驾校')
const drivingSchoolsData = ref([])
const currentPracticePointId = ref(null)
const drivingSchoolFormRef = ref(null)
const drivingSchoolForm = reactive({
  id: '',
  name: '',
  address: '',
  phone: '',
  description: ''
})

const drivingSchoolRules = {
  name: [
    { required: true, message: '请输入驾校名称', trigger: 'blur' }
  ],
  address: [
    { required: true, message: '请输入地址', trigger: 'blur' }
  ]
}

// 获取练习点列表
const getPracticePoints = async () => {
  try {
    const response = await axios.get('/practice-points', {
      params: {
        name: filterForm.name,
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    practicePointsData.value = response.data.items
    total.value = response.data.total
  } catch (error) {
    ElMessage.error('获取练习点列表失败')
    console.error(error)
  }
}

// 处理查询
const handleFilter = () => {
  currentPage.value = 1
  getPracticePoints()
}

// 重置查询
const resetFilter = () => {
  filterForm.name = ''
  currentPage.value = 1
  getPracticePoints()
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  getPracticePoints()
}

// 处理分页当前页变化
const handleCurrentChange = (current) => {
  currentPage.value = current
  getPracticePoints()
}

// 打开添加对话框
const openAddDialog = () => {
  dialogTitle.value = '添加练习点'
  practicePointForm.id = ''
  practicePointForm.name = ''
  practicePointForm.address = ''
  practicePointForm.phone = ''
  practicePointForm.description = ''
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (row) => {
  dialogTitle.value = '编辑练习点'
  practicePointForm.id = row.id
  practicePointForm.name = row.name
  practicePointForm.address = row.address
  practicePointForm.phone = row.phone
  practicePointForm.description = row.description
  dialogVisible.value = true
}

// 保存练习点
const savePracticePoint = async () => {
  if (!practicePointFormRef.value) return
  await practicePointFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (practicePointForm.id) {
          // 编辑练习点
          await axios.put(`/practice-points/${practicePointForm.id}`, practicePointForm)
          ElMessage.success('编辑成功')
        } else {
          // 添加练习点
          await axios.post('/practice-points', practicePointForm)
          ElMessage.success('添加成功')
        }
        dialogVisible.value = false
        getPracticePoints()
      } catch (error) {
        ElMessage.error('保存失败')
        console.error(error)
      }
    }
  })
}

// 删除练习点
const deletePracticePoint = async (id) => {
  try {
    await axios.delete(`/practice-points/${id}`)
    ElMessage.success('删除成功')
    getPracticePoints()
  } catch (error) {
    ElMessage.error('删除失败')
    console.error(error)
  }
}

// 管理驾校
const manageDrivingSchools = async (row) => {
  currentPracticePointId.value = row.id
  drivingSchoolsDialogVisible.value = true
  // 获取该练习点下的驾校列表
  try {
    const response = await axios.get(`/driving-schools`, {
      params: {
        practicePointId: row.id
      }
    })
    drivingSchoolsData.value = response.data
  } catch (error) {
    ElMessage.error('获取驾校列表失败')
    console.error(error)
  }
}

// 打开添加驾校对话框
const openAddDrivingSchoolDialog = () => {
  drivingSchoolDialogTitle.value = '添加驾校'
  drivingSchoolForm.id = ''
  drivingSchoolForm.name = ''
  drivingSchoolForm.address = ''
  drivingSchoolForm.phone = ''
  drivingSchoolForm.description = ''
  drivingSchoolDialogVisible.value = true
}

// 打开编辑驾校对话框
const openEditDrivingSchoolDialog = (row) => {
  drivingSchoolDialogTitle.value = '编辑驾校'
  drivingSchoolForm.id = row.id
  drivingSchoolForm.name = row.name
  drivingSchoolForm.address = row.address
  drivingSchoolForm.phone = row.phone
  drivingSchoolForm.description = row.description
  drivingSchoolDialogVisible.value = true
}

// 保存驾校
const saveDrivingSchool = async () => {
  if (!drivingSchoolFormRef.value) return
  await drivingSchoolFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const data = {
          ...drivingSchoolForm,
          practicePointId: currentPracticePointId.value
        }
        if (drivingSchoolForm.id) {
          // 编辑驾校
          await axios.put(`/driving-schools/${drivingSchoolForm.id}`, data)
          ElMessage.success('编辑成功')
        } else {
          // 添加驾校
          await axios.post('/driving-schools', data)
          ElMessage.success('添加成功')
        }
        drivingSchoolDialogVisible.value = false
        // 重新获取驾校列表
        const response = await axios.get(`/driving-schools`, {
          params: {
            practicePointId: currentPracticePointId.value
          }
        })
        drivingSchoolsData.value = response.data
      } catch (error) {
        ElMessage.error('保存失败')
        console.error(error)
      }
    }
  })
}

// 删除驾校
const deleteDrivingSchool = async (id) => {
  try {
    await axios.delete(`/driving-schools/${id}`)
    ElMessage.success('删除成功')
    // 重新获取驾校列表
    const response = await axios.get(`/driving-schools`, {
      params: {
        practicePointId: currentPracticePointId.value
      }
    })
    drivingSchoolsData.value = response.data
  } catch (error) {
    ElMessage.error('删除失败')
    console.error(error)
  }
}

// 初始化
onMounted(() => {
  getPracticePoints()
})
</script>

<style scoped>
.practice-points-container {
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
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.driving-schools-container {
  padding: 20px 0;
}
</style>