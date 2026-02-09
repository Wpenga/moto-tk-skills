const express = require('express');
const router = express.Router();
const videoController = require('../controllers/videoController');
const auth = require('../middleware/auth');

// 视频分类路由
router.get('/categories', auth, videoController.getVideoCategories);
router.post('/categories', auth, videoController.createVideoCategory);
router.put('/categories/:id', auth, videoController.updateVideoCategory);
router.delete('/categories/:id', auth, videoController.deleteVideoCategory);

// 视频路由
router.get('/', auth, videoController.getVideos);
router.get('/:id', auth, videoController.getVideoById);
router.post('/upload', auth, videoController.uploadVideo);
router.post('/', auth, videoController.createVideo);
router.put('/:id', auth, videoController.updateVideo);
router.delete('/:id', auth, videoController.deleteVideo);

module.exports = router;