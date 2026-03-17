const express = require('express');
const {
  registerUser,
  loginUser,
  getUserProfile,
  verifyEmail
} = require('../controllers/authController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', protect, getUserProfile);
router.get('/verifyemail/:token', verifyEmail);

module.exports = router;
