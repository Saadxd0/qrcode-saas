const QRCode = require('qrcode');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');

async function generateQRCode(text, options = {}) {
  const {
    size = 500,
    color = '#000000',
    bgColor = '#FFFFFF',
    margin = 2,
    errorCorrection = 'M'
  } = options;

  const qrOptions = {
    width: size,
    margin: margin,
    color: {
      dark: color,
      light: bgColor
    },
    errorCorrectionLevel: errorCorrection
  };

  try {
    const qrCodeDataURL = await QRCode.toDataURL(text, qrOptions);
    return qrCodeDataURL;
  } catch (error) {
    throw new Error(`QR generation failed: ${error.message}`);
  }
}

async function generateQRCodeWithLogo(text, logoBuffer, options = {}) {
  const qrBuffer = await QRCode.toBuffer(text, {
    width: options.size || 500,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: options.color || '#000000',
      light: options.bgColor || '#FFFFFF'
    }
  });

  const qrImage = sharp(qrBuffer);
  const metadata = await qrImage.metadata();
  
  const logoSize = metadata.width * 0.2;
  const logo = sharp(logoBuffer)
    .resize(logoSize, logoSize, { fit: 'contain' })
    .toBuffer();
  
  const logoPosition = (metadata.width - logoSize) / 2;
  
  const result = await sharp(qrBuffer)
    .composite([{
      input: await logo,
      top: logoPosition,
      left: logoPosition
    }])
    .png()
    .toBuffer();
  
  return `data:image/png;base64,${result.toString('base64')}`;
}

function generateShortCode() {
  return uuidv4().substring(0, 8);
}

module.exports = {
  generateQRCode,
  generateQRCodeWithLogo,
  generateShortCode
};