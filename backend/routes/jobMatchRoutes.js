const express = require('express');
const router = express.Router();
const { matchJobDescription, getRecentMatches } = require('../controllers/jobMatchController');
const protect = require('../middleware/authMiddleware');

router.post('/match', protect, matchJobDescription);
router.get('/history', protect, getRecentMatches);

module.exports = router;
