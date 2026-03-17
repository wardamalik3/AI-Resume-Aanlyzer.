const express = require('express');
const router = express.Router();
const { uploadResume, getResumes, getResumeById } = require('../controllers/resumeController');
const upload = require('../middleware/uploadMiddleware');
const protect = require('../middleware/authMiddleware');

router.post('/upload', protect, upload.single('resumeFile'), uploadResume);
router.get('/', protect, getResumes);
router.get('/:id', protect, getResumeById);

module.exports = router;
