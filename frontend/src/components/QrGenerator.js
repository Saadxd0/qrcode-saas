import React, { useState, useRef } from 'react';
import api from '../services/api';
import { ChromePicker } from 'react-color';
import { Download, Upload, Loader } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';

const QRGenerator = ({ user, onSave }) => {
  const [text, setText] = useState('');
  const [size, setSize] = useState(500);
  const [color, setColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showBgPicker, setShowBgPicker] = useState(false);
  const qrRef = useRef();

  const generateQR = async () => {
    if (!text.trim()) {
      toast.error('Please enter text or URL');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/qr/generate', {
        text,
        size,
        color,
        bgColor
      });
      setQrCode(response.data.qrCode);
      toast.success('QR Code generated successfully!');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to generate QR code');
    } finally {
      setLoading(false);
    }
  };

  const downloadPNG = async () => {
    if (!qrRef.current) return;
    try {
      const canvas = await html2canvas(qrRef.current);
      const link = document.createElement('a');
      link.download = 'qrcode.png';
      link.href = canvas.toDataURL();
      link.click();
      toast.success('Downloaded as PNG');
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const downloadPDF = async () => {
    if (!qrRef.current) return;
    try {
      const canvas = await html2canvas(qrRef.current);
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save('qrcode.pdf');
      toast.success('Downloaded as PDF');
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const saveToDashboard = async () => {
    if (!qrCode) {
      toast.error('Generate a QR code first');
      return;
    }

    try {
      await api.post('/qr/save', {
        originalText: text,
        title: text.substring(0, 50),
        config: { size, color, bgColor }
      });
      toast.success('Saved to dashboard!');
      if (onSave) onSave();
    } catch (error) {
      toast.error('Failed to save');
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-8">
      <div className="card">
        <h2 className="text-2xl font-bold mb-4">Generate QR Code</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Text or URL</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text, URL, or any data..."
              className="input-field"
              rows="3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Size: {size}px</label>
            <input
              type="range"
              min="100"
              max="2000"
              value={size}
              onChange={(e) => setSize(parseInt(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Foreground Color</label>
              <div
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="w-full h-10 rounded border cursor-pointer"
                style={{ backgroundColor: color }}
              />
              {showColorPicker && (
                <div className="absolute z-10 mt-2">
                  <ChromePicker color={color} onChange={(c) => setColor(c.hex)} />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Background Color</label>
              <div
                onClick={() => setShowBgPicker(!showBgPicker)}
                className="w-full h-10 rounded border cursor-pointer"
                style={{ backgroundColor: bgColor }}
              />
              {showBgPicker && (
                <div className="absolute z-10 mt-2">
                  <ChromePicker color={bgColor} onChange={(c) => setBgColor(c.hex)} />
                </div>
              )}
            </div>
          </div>

          <button
            onClick={generateQR}
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? <Loader className="animate-spin mx-auto" /> : 'Generate QR Code'}
          </button>
        </div>
      </div>

      <div className="card">
        <h2 className="text-2xl font-bold mb-4">Preview</h2>
        
        {qrCode ? (
          <>
            <div ref={qrRef} className="flex justify-center mb-4 p-4 bg-white rounded">
              <img src={qrCode} alt="QR Code" style={{ width: size, height: size }} />
            </div>
            
            <div className="flex flex-wrap gap-2">
              <button onClick={downloadPNG} className="btn-secondary flex items-center gap-2">
                <Download size={16} /> PNG
              </button>
              
              {user?.subscriptionPlan === 'pro' && (
                <button onClick={downloadPDF} className="btn-secondary flex items-center gap-2">
                  <Download size={16} /> PDF
                </button>
              )}
              
              {user && (
                <button onClick={saveToDashboard} className="btn-primary flex items-center gap-2">
                  <Upload size={16} /> Save to Dashboard
                </button>
              )}
            </div>

            {user?.subscriptionPlan !== 'pro' && (
              <p className="text-sm text-gray-500 mt-4">
                💡 Upgrade to Pro to download as PDF, SVG, and EPS formats!
              </p>
            )}
          </>
        ) : (
          <div className="flex items-center justify-center h-64 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <p className="text-gray-500">Your QR code will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QRGenerator;