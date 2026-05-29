const { PrismaClient } = require('@prisma/client');
const { generateQRCode, generateQRCodeWithLogo, generateShortCode } = require('../utils/qrGenerator');
const logger = require('../utils/logger');
const csv = require('csv-parser');
const { Readable } = require('stream');
const sharp = require('sharp');

const prisma = new PrismaClient();

const generatePublicQR = async (req, res) => {
  try {
    const { text, size, color, bgColor } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text or URL is required' });
    }

    const qrCode = await generateQRCode(text, { size, color, bgColor });
    
    if (req.user) {
      await prisma.user.update({
        where: { id: req.user.id },
        data: { requestsToday: { increment: 1 } }
      });
    }

    res.json({ qrCode });
  } catch (error) {
    logger.error('QR generation error:', error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
};

const saveQR = async (req, res) => {
  try {
    const { originalText, config, title } = req.body;
    const shortCode = generateShortCode();

    const qrCode = await prisma.qRCode.create({
      data: {
        userId: req.user.id,
        shortCode,
        originalText,
        title: title || originalText.substring(0, 50),
        config
      }
    });

    res.status(201).json(qrCode);
  } catch (error) {
    logger.error('Save QR error:', error);
    res.status(500).json({ error: 'Failed to save QR code' });
  }
};

const getUserQRCodes = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const skip = (page - 1) * limit;

    const where = {
      userId: req.user.id,
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { originalText: { contains: search, mode: 'insensitive' } }
        ]
      })
    };

    const [qrCodes, total] = await Promise.all([
      prisma.qRCode.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' }
      }),
      prisma.qRCode.count({ where })
    ]);

    res.json({
      qrCodes,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    logger.error('Get user QRs error:', error);
    res.status(500).json({ error: 'Failed to fetch QR codes' });
  }
};

const redirectQR = async (req, res) => {
  try {
    const { shortCode } = req.params;

    const qrCode = await prisma.qRCode.findUnique({
      where: { shortCode }
    });

    if (!qrCode) {
      return res.status(404).send('QR Code not found');
    }

    await prisma.qRCode.update({
      where: { id: qrCode.id },
      data: { scans: { increment: 1 } }
    });

    const userAgent = req.headers['user-agent'];
    const ipAddress = req.ip || req.connection.remoteAddress;
    
    let deviceType = 'desktop';
    if (userAgent) {
      if (/mobile/i.test(userAgent)) deviceType = 'mobile';
      if (/tablet/i.test(userAgent)) deviceType = 'tablet';
      if (/bot|crawler|spider/i.test(userAgent)) deviceType = 'bot';
    }

    await prisma.analytics.create({
      data: {
        qrCodeId: qrCode.id,
        ipAddress,
        userAgent,
        deviceType,
        country: req.headers['cf-ipcountry'] || 'Unknown',
        city: req.headers['cf-ipcity'] || 'Unknown',
        browser: req.headers['sec-ch-ua'] || 'Unknown'
      }
    });

    res.redirect(qrCode.originalText);
  } catch (error) {
    logger.error('Redirect error:', error);
    res.status(500).send('Server error');
  }
};

const getAnalytics = async (req, res) => {
  try {
    const { id } = req.params;

    const qrCode = await prisma.qRCode.findFirst({
      where: {
        id: parseInt(id),
        userId: req.user.id
      }
    });

    if (!qrCode) {
      return res.status(404).json({ error: 'QR Code not found' });
    }

    const analytics = await prisma.analytics.findMany({
      where: { qrCodeId: parseInt(id) },
      orderBy: { scannedAt: 'desc' },
      take: 100
    });

    const totalScans = qrCode.scans;
    const uniqueIPs = new Set(analytics.map(a => a.ipAddress)).size;
    
    const scansByDay = analytics.reduce((acc, curr) => {
      const day = curr.scannedAt.toISOString().split('T')[0];
      acc[day] = (acc[day] || 0) + 1;
      return acc;
    }, {});

    const deviceBreakdown = analytics.reduce((acc, curr) => {
      acc[curr.deviceType || 'unknown'] = (acc[curr.deviceType || 'unknown'] || 0) + 1;
      return acc;
    }, {});

    const topCountries = analytics.reduce((acc, curr) => {
      if (curr.country && curr.country !== 'Unknown') {
        acc[curr.country] = (acc[curr.country] || 0) + 1;
      }
      return acc;
    }, {});

    res.json({
      totalScans,
      uniqueIPs,
      scansByDay: Object.entries(scansByDay).map(([date, count]) => ({ date, count })),
      deviceBreakdown,
      topCountries: Object.entries(topCountries).map(([country, count]) => ({ country, count })),
      recentScans: analytics.slice(0, 20)
    });
  } catch (error) {
    logger.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};

const bulkGenerate = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'CSV file required' });
    }

    const results = [];
    const stream = Readable.from(req.file.buffer.toString());
    
    await new Promise((resolve, reject) => {
      stream
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', resolve)
        .on('error', reject);
    });

    const qrCodes = [];
    for (const row of results) {
      if (row.text || row.url) {
        const text = row.text || row.url;
        const shortCode = generateShortCode();
        
        const qrCode = await prisma.qRCode.create({
          data: {
            userId: req.user.id,
            shortCode,
            originalText: text,
            title: row.title || text.substring(0, 50),
            config: {
              size: row.size || 500,
              color: row.color || '#000000',
              bgColor: row.bgColor || '#FFFFFF'
            }
          }
        });
        qrCodes.push(qrCode);
      }
    }

    res.json({
      message: `Generated ${qrCodes.length} QR codes`,
      qrCodes
    });
  } catch (error) {
    logger.error('Bulk generate error:', error);
    res.status(500).json({ error: 'Failed to generate bulk QR codes' });
  }
};

const deleteQR = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.qRCode.deleteMany({
      where: {
        id: parseInt(id),
        userId: req.user.id
      }
    });

    res.json({ message: 'QR Code deleted successfully' });
  } catch (error) {
    logger.error('Delete QR error:', error);
    res.status(500).json({ error: 'Failed to delete QR code' });
  }
};

module.exports = {
  generatePublicQR,
  saveQR,
  getUserQRCodes,
  redirectQR,
  getAnalytics,
  bulkGenerate,
  deleteQR
};