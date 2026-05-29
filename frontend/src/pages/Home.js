import React from 'react';
import QRGenerator from '../components/QrGenerator';
import { useAuth } from '../context/AuthContext';
import { Zap, Shield, BarChart3, Download, Globe, Layers } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  const features = [
    { icon: Zap, title: 'Fast Generation', description: 'Generate QR codes instantly with our optimized engine' },
    { icon: Shield, title: 'Secure & Reliable', description: 'Enterprise-grade security for all your data' },
    { icon: BarChart3, title: 'Detailed Analytics', description: 'Track scans, locations, and devices' },
    { icon: Download, title: 'Multiple Formats', description: 'Download as PNG, SVG, PDF, and EPS' },
    { icon: Globe, title: 'Global CDN', description: 'Fast loading from anywhere in the world' },
    { icon: Layers, title: 'Bulk Generation', description: 'Generate thousands of QR codes at once' }
  ];

  return (
    <div>
          {/* Hero Section */}
          <div className="hero">
            <div className="hero-subtle">
              <h1 className="text-5xl md:text-6xl font-extrabold mb-4">
                Create Custom QR Codes
              </h1>
              <p className="text-xl md:text-2xl mb-8 opacity-90">
                Professional QR code generator with analytics, customization, and bulk features
              </p>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => document.getElementById('generator').scrollIntoView({ behavior: 'smooth' })}
                  className="btn-primary px-8 py-3 rounded-lg font-semibold"
                >
                  Try for Free
                </button>
                <a
                  href="/pricing"
                  className="btn-secondary px-8 py-3 rounded-lg font-semibold"
                >
                  View Pricing
                </a>
              </div>
            </div>
          </div>

      {/* QR Generator Section */}
      <div id="generator" className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-8">QR Code Generator</h2>
        <QRGenerator user={user} />
      </div>

      {/* Features Section */}
      <div className="bg-gray-50 dark:bg-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Why Choose QRGenius?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="text-center">
                <div className="inline-block p-3 bg-purple-100 dark:bg-purple-900 rounded-full mb-4">
                  <feature.icon className="h-8 w-8 text-purple-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to get started?</h2>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
          Join thousands of businesses using QRGenius
        </p>
        <a href="/register" className="btn-primary inline-block px-8 py-3 text-lg">
          Create Free Account
        </a>
      </div>
    </div>
  );
};

export default Home;