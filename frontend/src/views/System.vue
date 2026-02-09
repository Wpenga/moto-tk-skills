<template>
  <div class="system-container">
    <el-card class="system-card">
      <template #header>
        <div class="card-header">
          <span>系统设置</span>
        </div>
      </template>
      <el-form :model="systemConfig" :rules="rules" ref="systemConfigRef" label-width="120px">
        <el-form-item label="系统名称" prop="systemName">
          <el-input v-model="systemConfig.systemName" placeholder="请输入系统名称"></el-input>
        </el-form-item>
        <el-form-item label="系统版本" prop="systemVersion">
          <el-input v-model="systemConfig.systemVersion" placeholder="请输入系统版本"></el-input>
        </el-form-item>
        <el-form-item label="系统描述">
          <el-input v-model="systemConfig.systemDescription" type="textarea" :rows="3" placeholder="请输入系统描述"></el-input>
        </el-form-item>
        <el-form-item label="管理员邮箱" prop="adminEmail">
          <el-input v-model="systemConfig.adminEmail" placeholder="请输入管理员邮箱"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="saveSystemConfig">保存设置</el-button>
          <el-button @click="resetSystemConfig">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="logs-card">
      <template #header>
        <div class="card-header">
          <span>操作日志</span>
        </div>
      </template>
      <el-table :data="logsData" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="userId" label="用户ID" width="100"></el-table-column>
        <el-table-column prop="action" label="操作内容"></el-table-column>
        <el-table-column prop="ipAddress" label="IP地址" width="150"></el-table-column>
        <el-table-column prop="createdAt" label="操作时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createdAt) }}
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="logsTotal"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const systemConfig = reactive({
  systemName: '摩托车考试后台管理系统',
  systemVersion: '1.0.0',
  systemDescription: '为摩托车驾驶证考试提供题库管理、练习点管理、教学视频管理等功能的后台管理系统',
  adminEmail: 'admin@example.com'
})

const rules = {
  systemName: [
    { required: true, message: '请输入系统名称', trigger: 'blur' }
  ],
  systemVersion: [
    { required: true, message: '请输入系统版本', trigger: 'blur' }
  ],
  adminEmail: [
    { required: true, message: '请输入管理员邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ]
}

const systemConfigRef = ref(null)
const logsData = ref([])
const logsTotal = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// 获取系统配置
const getSystemConfig = async () => {
  try {
    const response = await axios.get('/system-configs')
    if (response.data) {
      Object.assign(systemConfig, response.data)
    }
  } catch (error) {
    ElMessage.error('获取系统配置失败')
    console.error(error)
  }
}

// 获取操作日志
const getOperationLogs = async () => {
  try {
    const response = await axios.get('/operation-logs', {
      params: {
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    logsData.value = response.data.items
    logsTotal.value = response.data.total
  } catch (error) {
    ElMessage.error('获取操作日志失败')
    console.error(error)
  }
}

// 保存系统配置
const saveSystemConfig = async () => {
  if (!systemConfigRef.value) return
  await systemConfigRef.value.validate(async (valid) => {
    if (valid) {
      try {
        await axios.put('/system-configs', systemConfig)
        ElMessage.success('保存成功')
      } catch (error) {
        ElMessage.error('保存失败')
        console.error(error)
      }
    }
  })
}

// 重置系统配置
const resetSystemConfig = () => {
  systemConfig.systemName = '摩托车考试后台管理系统'
  systemConfig.systemVersion = '1.0.0'
  systemConfig.systemDescription = '为摩托车驾驶证考试提供题库管理、练习点管理、教学视频管理等功能的后台管理系统'
  systemConfig.adminEmail = 'admin@example.com'
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  getOperationLogs()
}

// 处理分页当前页变化
const handleCurrentChange = (current) => {
  currentPage.value = current
  getOperationLogs()
}

// 格式化日期
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

// 初始化
onMounted(() => {
  getSystemConfig()
  getOperationLogs()
})
</script>

<style scoped>
.system-container {
  padding: 20px 0;
}

.system-card {
  margin-bottom: 20px;
}

.logs-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>