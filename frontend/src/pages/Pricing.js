import React from 'react';
import PricingCard from '../components/PricingCard';
import { useAuth } from '../context/AuthContext';
import { Check } from 'lucide-react';

const Pricing = () => {
  const { user } = useAuth();

  const freeFeatures = [
    { text: 'Generate QR codes from text/URL', included: true },
    { text: 'Custom size (100px-2000px)', included: true },
    { text: 'Custom colors', included: true },
    { text: 'Download as PNG', included: true },
    { text: '10 QR codes per day', included: true },
    { text: 'Add logo to QR', included: false },
    { text: 'Download as SVG, PDF, EPS', included: false },
    { text: 'Save to dashboard', included: false },
    { text: 'Analytics dashboard', included: false },
    { text: 'Bulk generation (CSV)', included: false },
    { text: 'API access', included: false }
  ];

  const proFeatures = [
    { text: 'Generate QR codes from text/URL', included: true },
    { text: 'Custom size (100px-2000px)', included: true },
    { text: 'Custom colors', included: true },
    { text: 'Download as PNG', included: true },
    { text: 'Unlimited QR codes', included: true },
    { text: 'Add logo to QR', included: true },
    { text: 'Download as SVG, PDF, EPS', included: true },
    { text: 'Save to dashboard', included: true },
    { text: 'Analytics dashboard', included: true },
    { text: 'Bulk generation (CSV)', included: true },
    { text: 'API access with keys', included: true }
  ];

  return (
    <div className="site-container py-16">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          Choose the perfect plan for your needs
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <PricingCard
          plan="Free"
          price="$0"
          period="/month"
          features={freeFeatures}
          isPopular={false}
          user={user}
        />
        
        <PricingCard
          plan="Pro"
          price="$9"
          period="/month"
          features={proFeatures}
          isPopular={true}
          user={user}
        />
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold mb-4">Enterprise Ready</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Need custom features or higher volume? Contact us for enterprise pricing.
        </p>
        <button className="btn-secondary">
          Contact Sales
        </button>
      </div>

      <div className="mt-16 bg-gray-50 dark:bg-gray-800 rounded-xl p-8">
        <h3 className="text-xl font-bold text-center mb-6">Frequently Asked Questions</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-2">Can I cancel my subscription anytime?</h4>
            <p className="text-gray-600 dark:text-gray-400">Yes, you can cancel your Pro subscription at any time. No questions asked.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Do I need a credit card for the free plan?</h4>
            <p className="text-gray-600 dark:text-gray-400">No, the free plan doesn't require any payment information.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">What happens when I upgrade to Pro?</h4>
            <p className="text-gray-600 dark:text-gray-400">You get immediate access to all Pro features including analytics, bulk generation, and API access.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">Is there a team plan?</h4>
            <p className="text-gray-600 dark:text-gray-400">Yes, contact our sales team for team and enterprise pricing.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Pricing;