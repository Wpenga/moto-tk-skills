<template>
  <div class="videos-container">
    <el-card class="filter-card">
      <div class="filter-form">
        <el-form :inline="true" :model="filterForm" class="demo-form-inline">
          <el-form-item label="视频分类">
            <el-select v-model="filterForm.categoryId" placeholder="请选择">
              <el-option label="全部" value=""></el-option>
              <el-option v-for="category in categories" :key="category.id" :label="category.name" :value="category.id"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="是否VIP">
            <el-select v-model="filterForm.isVip" placeholder="请选择">
              <el-option label="全部" value=""></el-option>
              <el-option label="是" value="true"></el-option>
              <el-option label="否" value="false"></el-option>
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
          <span>上传视频</span>
        </el-button>
        <el-button type="primary" @click="openCategoryDialog">
          <el-icon><Folder /></el-icon>
          <span>管理分类</span>
        </el-button>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="videosData" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="title" label="视频标题"></el-table-column>
        <el-table-column prop="categoryName" label="分类" width="120">
          <template #default="scope">
            <el-tag>{{ scope.row.categoryName || '未分类' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isVip" label="是否VIP" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.isVip" type="danger">是</el-tag>
            <el-tag v-else type="success">否</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button type="danger" size="small" @click="deleteVideo(scope.row.id)">删除</el-button>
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

    <!-- 上传/编辑视频对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="800px"
    >
      <el-form :model="videoForm" :rules="rules" ref="videoFormRef" label-width="100px">
        <el-form-item label="视频标题" prop="title">
          <el-input v-model="videoForm.title" placeholder="请输入视频标题"></el-input>
        </el-form-item>
        <el-form-item label="视频分类" prop="categoryId">
          <el-select v-model="videoForm.categoryId" placeholder="请选择">
            <el-option v-for="category in categories" :key="category.id" :label="category.name" :value="category.id"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="是否VIP" prop="isVip">
          <el-switch v-model="videoForm.isVip"></el-switch>
        </el-form-item>
        <el-form-item label="视频文件" prop="videoFile" v-if="!videoForm.id">
          <el-upload
            class="upload-demo"
            :action="uploadUrl"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :before-upload="beforeUpload"
            drag
            multiple="false"
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              拖放文件到此处，或 <em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                只能上传 mp4 文件，且不超过 100MB
              </div>
            </template>
          </el-upload>
        </el-form-item>
        <el-form-item label="视频描述">
          <el-input v-model="videoForm.description" type="textarea" :rows="3" placeholder="请输入视频描述"></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="saveVideo">保存</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 分类管理对话框 -->
    <el-dialog
      v-model="categoryDialogVisible"
      title="视频分类管理"
      width="600px"
    >
      <div class="categories-container">
        <div class="action-buttons">
          <el-button type="primary" @click="openAddCategoryDialog">
            <el-icon><Plus /></el-icon>
            <span>添加分类</span>
          </el-button>
        </div>
        <el-table :data="categories" style="width: 100%">
          <el-table-column prop="id" label="ID" width="80"></el-table-column>
          <el-table-column prop="name" label="分类名称"></el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="scope">
              <el-button type="primary" size="small" @click="openEditCategoryDialog(scope.row)">编辑</el-button>
              <el-button type="danger" size="small" @click="deleteCategory(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 添加/编辑分类对话框 -->
      <el-dialog
        v-model="addCategoryDialogVisible"
        :title="addCategoryDialogTitle"
        width="400px"
      >
        <el-form :model="categoryForm" :rules="categoryRules" ref="categoryFormRef" label-width="80px">
          <el-form-item label="分类名称" prop="name">
            <el-input v-model="categoryForm.name" placeholder="请输入分类名称"></el-input>
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="addCategoryDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="saveCategory">保存</el-button>
          </span>
        </template>
      </el-dialog>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Plus, Folder, UploadFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const videosData = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const categories = ref([])
const filterForm = reactive({
  categoryId: '',
  isVip: ''
})
const dialogVisible = ref(false)
const dialogTitle = ref('上传视频')
const videoFormRef = ref(null)
const videoForm = reactive({
  id: '',
  title: '',
  categoryId: '',
  isVip: false,
  description: '',
  videoPath: ''
})
const uploadUrl = '/videos/upload'

const rules = {
  title: [
    { required: true, message: '请输入视频标题', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择视频分类', trigger: 'change' }
  ],
  videoFile: [
    { required: true, message: '请上传视频文件', trigger: 'change' }
  ]
}

// 分类管理相关
const categoryDialogVisible = ref(false)
const addCategoryDialogVisible = ref(false)
const addCategoryDialogTitle = ref('添加分类')
const categoryFormRef = ref(null)
const categoryForm = reactive({
  id: '',
  name: ''
})

const categoryRules = {
  name: [
    { required: true, message: '请输入分类名称', trigger: 'blur' }
  ]
}

// 获取视频列表
const getVideos = async () => {
  try {
    const response = await axios.get('/videos', {
      params: {
        categoryId: filterForm.categoryId,
        isVip: filterForm.isVip,
        page: currentPage.value,
        pageSize: pageSize.value
      }
    })
    videosData.value = response.data.items
    total.value = response.data.total
  } catch (error) {
    ElMessage.error('获取视频列表失败')
    console.error(error)
  }
}

// 获取分类列表
const getCategories = async () => {
  try {
    const response = await axios.get('/video-categories')
    categories.value = response.data
  } catch (error) {
    ElMessage.error('获取分类列表失败')
    console.error(error)
  }
}

// 处理查询
const handleFilter = () => {
  currentPage.value = 1
  getVideos()
}

// 重置查询
const resetFilter = () => {
  filterForm.categoryId = ''
  filterForm.isVip = ''
  currentPage.value = 1
  getVideos()
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  getVideos()
}

// 处理分页当前页变化
const handleCurrentChange = (current) => {
  currentPage.value = current
  getVideos()
}

// 打开上传对话框
const openAddDialog = () => {
  dialogTitle.value = '上传视频'
  videoForm.id = ''
  videoForm.title = ''
  videoForm.categoryId = ''
  videoForm.isVip = false
  videoForm.description = ''
  videoForm.videoPath = ''
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (row) => {
  dialogTitle.value = '编辑视频'
  videoForm.id = row.id
  videoForm.title = row.title
  videoForm.categoryId = row.categoryId
  videoForm.isVip = row.isVip
  videoForm.description = row.description
  videoForm.videoPath = row.videoPath
  dialogVisible.value = true
}

// 处理上传成功
const handleUploadSuccess = (response) => {
  videoForm.videoPath = response.videoPath
  ElMessage.success('上传成功')
}

// 处理上传失败
const handleUploadError = () => {
  ElMessage.error('上传失败')
}

// 上传前校验
const beforeUpload = (file) => {
  const isMP4 = file.type === 'video/mp4'
  const isLt100M = file.size / 1024 / 1024 < 100

  if (!isMP4) {
    ElMessage.error('只能上传 mp4 文件')
  }
  if (!isLt100M) {
    ElMessage.error('视频大小不能超过 100MB')
  }

  return isMP4 && isLt100M
}

// 保存视频
const saveVideo = async () => {
  if (!videoFormRef.value) return
  await videoFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (videoForm.id) {
          // 编辑视频
          await axios.put(`/videos/${videoForm.id}`, videoForm)
          ElMessage.success('编辑成功')
        } else {
          // 添加视频
          await axios.post('/videos', videoForm)
          ElMessage.success('添加成功')
        }
        dialogVisible.value = false
        getVideos()
      } catch (error) {
        ElMessage.error('保存失败')
        console.error(error)
      }
    }
  })
}

// 删除视频
const deleteVideo = async (id) => {
  try {
    await axios.delete(`/videos/${id}`)
    ElMessage.success('删除成功')
    getVideos()
  } catch (error) {
    ElMessage.error('删除失败')
    console.error(error)
  }
}

// 打开分类管理对话框
const openCategoryDialog = () => {
  categoryDialogVisible.value = true
}

// 打开添加分类对话框
const openAddCategoryDialog = () => {
  addCategoryDialogTitle.value = '添加分类'
  categoryForm.id = ''
  categoryForm.name = ''
  addCategoryDialogVisible.value = true
}

// 打开编辑分类对话框
const openEditCategoryDialog = (row) => {
  addCategoryDialogTitle.value = '编辑分类'
  categoryForm.id = row.id
  categoryForm.name = row.name
  addCategoryDialogVisible.value = true
}

// 保存分类
const saveCategory = async () => {
  if (!categoryFormRef.value) return
  await categoryFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (categoryForm.id) {
          // 编辑分类
          await axios.put(`/video-categories/${categoryForm.id}`, categoryForm)
          ElMessage.success('编辑成功')
        } else {
          // 添加分类
          await axios.post('/video-categories', categoryForm)
          ElMessage.success('添加成功')
        }
        addCategoryDialogVisible.value = false
        getCategories()
      } catch (error) {
        ElMessage.error('保存失败')
        console.error(error)
      }
    }
  })
}

// 删除分类
const deleteCategory = async (id) => {
  try {
    await axios.delete(`/video-categories/${id}`)
    ElMessage.success('删除成功')
    getCategories()
  } catch (error) {
    ElMessage.error('删除失败')
    console.error(error)
  }
}

// 初始化
onMounted(() => {
  getVideos()
  getCategories()
})
</script>

<style scoped>
.videos-container {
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
  margin-bottom: 15px;
}

.table-card {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.categories-container {
  padding: 20px 0;
}

.upload-demo {
  margin-bottom: 20px;
}
</style>