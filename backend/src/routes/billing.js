const express = require('express');
const { authenticate, requirePro } = require('../middleware/auth');
const {
  createCheckoutSession,
  getSubscriptionStatus,
  createCustomerPortal
} = require('../controllers/billingController');

const router = express.Router();

router.use(authenticate);
router.post('/create-checkout-session', createCheckoutSession);
router.get('/subscription-status', getSubscriptionStatus);
router.post('/create-portal-session', createCustomerPortal);

module.exports = router;