const express = require('express');
const router = express.Router();
const { analyzeUserResume, getAnalysis } = require('../controllers/analysisController');
const protect = require('../middleware/authMiddleware');

router.post('/:resumeId', protect, analyzeUserResume);
router.get('/:resumeId', protect, getAnalysis);

module.exports = router;
