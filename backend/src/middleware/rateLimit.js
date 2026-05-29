const rateLimit = require('express-rate-limit');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const freeRateLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 10,
  keyGenerator: (req) => req.ip,
  handler: (req, res) => {
    res.status(429).json({ 
      error: 'Rate limit exceeded. Free tier allows 10 QR codes per day. Upgrade to Pro for unlimited access.' 
    });
  }
});

const proRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  keyGenerator: (req) => req.user?.id || req.ip
});

async function checkUserRateLimit(req, res, next) {
  if (!req.user) {
    return freeRateLimiter(req, res, next);
  }
  
  if (req.user.subscriptionPlan === 'pro') {
    return next();
  }
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (req.user.lastRequestReset < today) {
    await prisma.user.update({
      where: { id: req.user.id },
      data: { requestsToday: 0, lastRequestReset: new Date() }
    });
    req.user.requestsToday = 0;
  }
  
  if (req.user.requestsToday >= 10) {
    return res.status(429).json({ 
      error: 'Daily limit reached. Free tier allows 10 QR codes per day. Upgrade to Pro for unlimited access.' 
    });
  }
  
  next();
}

module.exports = { freeRateLimiter, proRateLimiter, checkUserRateLimit };