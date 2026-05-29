const express = require('express');
const multer = require('multer');
const { authenticate, requirePro } = require('../middleware/auth');
const { checkUserRateLimit } = require('../middleware/rateLimit');
const {
  generatePublicQR,
  saveQR,
  getUserQRCodes,
  redirectQR,
  getAnalytics,
  bulkGenerate,
  deleteQR
} = require('../controllers/qrController');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// Public routes
router.post('/generate', checkUserRateLimit, generatePublicQR);
router.get('/:shortCode', redirectQR);

// Protected routes
router.use(authenticate);
router.post('/save', saveQR);
router.get('/user/list', getUserQRCodes);
router.delete('/:id', deleteQR);
router.get('/:id/analytics', requirePro, getAnalytics);
router.post('/bulk', requirePro, upload.single('file'), bulkGenerate);

module.exports = router;