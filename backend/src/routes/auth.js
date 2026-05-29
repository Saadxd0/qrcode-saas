const express = require('express');
const { body } = require('express-validator');
const { register, login, getMe, refreshToken } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').optional().trim()
], register);

router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], login);

router.post('/refresh', refreshToken);
router.get('/me', authenticate, getMe);

module.exports = router;