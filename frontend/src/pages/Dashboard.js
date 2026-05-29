import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AnalyticsChart from '../components/AnalyticsChart';
import { Trash2, BarChart3, Upload, Crown, Loader, Copy, ExternalLink } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [qrCodes, setQrCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedQR, setSelectedQR] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchQRCodes();
  }, [page, search]);

  const fetchQRCodes = async () => {
    try {
      const response = await api.get(`/qr/user/list?page=${page}&search=${search}`);
      setQrCodes(response.data.qrCodes);
      setTotalPages(response.data.pagination.pages);
    } catch (error) {
      toast.error('Failed to fetch QR codes');
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async (id) => {
    if (user?.subscriptionPlan !== 'pro') {
      toast.error('Analytics available for Pro users only');
      return;
    }

    try {
      const response = await api.get(`/qr/${id}/analytics`);
      setAnalytics(response.data);
      setSelectedQR(id);
    } catch (error) {
      toast.error('Failed to fetch analytics');
    }
  };

  const deleteQR = async (id) => {
    if (window.confirm('Are you sure you want to delete this QR code?')) {
      try {
        await api.delete(`/qr/${id}`);
        toast.success('QR Code deleted');
        fetchQRCodes();
        if (selectedQR === id) {
          setSelectedQR(null);
          setAnalytics(null);
        }
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  const copyURL = (shortCode) => {
    const url = `${window.location.origin}/api/qr/${shortCode}`;
    navigator.clipboard.writeText(url);
    toast.success('URL copied to clipboard');
  };

  const onDrop = async (files) => {
    if (user?.subscriptionPlan !== 'pro') {
      toast.error('Bulk generation available for Pro users only');
      return;
    }

    const formData = new FormData();
    formData.append('file', files[0]);

    try {
      const response = await api.post('/qr/bulk', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success(`Generated ${response.data.qrCodes.length} QR codes`);
      fetchQRCodes();
    } catch (error) {
      toast.error('Failed to process CSV');
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },
    maxFiles: 1
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader className="animate-spin h-12 w-12 text-purple-600" />
      </div>
    );
  }

  return (
    <div className="site-container py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">My QR Codes</h1>
        {user?.subscriptionPlan === 'free' && (
          <a href="/pricing" className="btn-primary flex items-center gap-2">
            <Crown size={18} /> Upgrade to Pro
          </a>
        )}
      </div>

      {user?.subscriptionPlan === 'pro' && (
        <div {...getRootProps()} className="mb-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center cursor-pointer hover:border-purple-500 transition">
          <input {...getInputProps()} />
          <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
          <p className="text-lg font-semibold">Bulk Upload CSV</p>
          <p className="text-sm text-gray-500">Drag & drop or click to upload CSV file with columns: text, title, size, color, bgColor</p>
        </div>
      )}

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search QR codes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field max-w-md"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {qrCodes.length === 0 ? (
            <div className="card text-center py-12">
              <p className="text-gray-500">No QR codes yet. Generate your first QR code from the home page!</p>
            </div>
          ) : (
            qrCodes.map((qr) => (
              <div key={qr.id} className="card hover:shadow-xl transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{qr.title}</h3>
                    <p className="text-sm text-gray-500 mb-2">{qr.originalText.substring(0, 100)}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Scans: {qr.scans}</span>
                      <span>Created: {new Date(qr.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => copyURL(qr.shortCode)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                      title="Copy URL"
                    >
                      <Copy size={18} />
                    </button>
                    <a
                      href={`/api/qr/${qr.shortCode}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                      title="Open URL"
                    >
                      <ExternalLink size={18} />
                    </a>
                    <button
                      onClick={() => fetchAnalytics(qr.id)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                      title="View Analytics"
                    >
                      <BarChart3 size={18} />
                    </button>
                    <button
                      onClick={() => deleteQR(qr.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-900 rounded text-red-500"
                      title="Delete"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-secondary disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-secondary disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {selectedQR && analytics && (
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Analytics</h2>
                <button
                  onClick={() => {
                    setSelectedQR(null);
                    setAnalytics(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              <AnalyticsChart analytics={analytics} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;