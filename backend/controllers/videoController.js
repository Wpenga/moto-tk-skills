const { Video, VideoCategory } = require('../models');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 配置文件上传
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'video-' + uniqueSuffix + ext);
  }
});

const upload = multer({ storage });

// 上传视频文件
const uploadVideoFile = upload.single('video');

// 获取视频分类列表
const getVideoCategories = async (req, res) => {
  try {
    const categories = await VideoCategory.findAll();
    res.json(categories);
  } catch (error) {
    console.error('获取视频分类列表失败:', error);
    res.status(500).json({ message: '获取视频分类列表失败' });
  }
};

// 创建视频分类
const createVideoCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const category = await VideoCategory.create({ name });
    res.status(201).json(category);
  } catch (error) {
    console.error('创建视频分类失败:', error);
    res.status(500).json({ message: '创建视频分类失败' });
  }
};

// 更新视频分类
const updateVideoCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const category = await VideoCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({ message: '视频分类不存在' });
    }
    await category.update({ name });
    res.json(category);
  } catch (error) {
    console.error('更新视频分类失败:', error);
    res.status(500).json({ message: '更新视频分类失败' });
  }
};

// 删除视频分类
const deleteVideoCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const category = await VideoCategory.findByPk(id);
    if (!category) {
      return res.status(404).json({ message: '视频分类不存在' });
    }
    await category.destroy();
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除视频分类失败:', error);
    res.status(500).json({ message: '删除视频分类失败' });
  }
};

// 获取视频列表
const getVideos = async (req, res) => {
  try {
    const { categoryId, isVip, page = 1, pageSize = 10 } = req.query;
    
    const where = {};
    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (isVip !== undefined) {
      where.isVip = isVip === 'true';
    }
    
    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);
    
    const { count, rows } = await Video.findAndCountAll({
      where,
      include: [{ model: VideoCategory, as: 'category' }],
      offset,
      limit
    });
    
    res.json({ items: rows, total: count });
  } catch (error) {
    console.error('获取视频列表失败:', error);
    res.status(500).json({ message: '获取视频列表失败' });
  }
};

// 获取视频详情
const getVideoById = async (req, res) => {
  try {
    const { id } = req.params;
    const video = await Video.findByPk(id, {
      include: [{ model: VideoCategory, as: 'category' }]
    });
    if (!video) {
      return res.status(404).json({ message: '视频不存在' });
    }
    res.json(video);
  } catch (error) {
    console.error('获取视频详情失败:', error);
    res.status(500).json({ message: '获取视频详情失败' });
  }
};

// 上传视频文件
const uploadVideo = (req, res) => {
  uploadVideoFile(req, res, (error) => {
    if (error) {
      console.error('上传视频失败:', error);
      return res.status(500).json({ message: '上传视频失败' });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: '请选择视频文件' });
    }
    
    const videoPath = '/' + path.basename(req.file.path);
    res.json({ videoPath });
  });
};

// 创建视频
const createVideo = async (req, res) => {
  try {
    const { title, description, videoPath, categoryId, isVip } = req.body;
    
    const video = await Video.create({
      title,
      description,
      videoPath,
      categoryId,
      isVip: isVip === 'true' || isVip === true
    });
    
    res.status(201).json(video);
  } catch (error) {
    console.error('创建视频失败:', error);
    res.status(500).json({ message: '创建视频失败' });
  }
};

// 更新视频
const updateVideo = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, categoryId, isVip } = req.body;
    
    const video = await Video.findByPk(id);
    if (!video) {
      return res.status(404).json({ message: '视频不存在' });
    }
    
    await video.update({
      title,
      description,
      categoryId,
      isVip: isVip === 'true' || isVip === true
    });
    
    res.json(video);
  } catch (error) {
    console.error('更新视频失败:', error);
    res.status(500).json({ message: '更新视频失败' });
  }
};

// 删除视频
const deleteVideo = async (req, res) => {
  try {
    const { id } = req.params;
    
    const video = await Video.findByPk(id);
    if (!video) {
      return res.status(404).json({ message: '视频不存在' });
    }
    
    // 删除视频文件
    const videoFilePath = path.join(uploadDir, path.basename(video.videoPath));
    if (fs.existsSync(videoFilePath)) {
      fs.unlinkSync(videoFilePath);
    }
    
    // 删除视频记录
    await video.destroy();
    
    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除视频失败:', error);
    res.status(500).json({ message: '删除视频失败' });
  }
};

module.exports = {
  getVideoCategories,
  createVideoCategory,
  updateVideoCategory,
  deleteVideoCategory,
  getVideos,
  getVideoById,
  uploadVideo,
  createVideo,
  updateVideo,
  deleteVideo
};