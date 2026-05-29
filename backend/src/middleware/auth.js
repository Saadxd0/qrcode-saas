const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    logger.error('Auth error:', error);
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

const requirePro = (req, res, next) => {
  if (req.user.subscriptionPlan !== 'pro') {
    return res.status(403).json({ error: 'Pro subscription required' });
  }
  
  if (req.user.subscriptionEnd && new Date(req.user.subscriptionEnd) < new Date()) {
    return res.status(403).json({ error: 'Subscription expired' });
  }
  
  next();
};

module.exports = { authenticate, requirePro };