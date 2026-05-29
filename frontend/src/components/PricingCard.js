import React from 'react';
import { Check, X } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import api from '../services/api';
import toast from 'react-hot-toast';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY);

const PricingCard = ({ plan, features, price, period, isPopular, user }) => {
  const handleSubscribe = async () => {
    if (!user) {
      toast.error('Please login first');
      window.location.href = '/login';
      return;
    }

    try {
      const response = await api.post('/billing/create-checkout-session', {
        priceId: 'price_pro_monthly',
        successUrl: `${window.location.origin}/dashboard`,
        cancelUrl: `${window.location.origin}/pricing`
      });
      
      const stripe = await stripePromise;
      await stripe.redirectToCheckout({ sessionId: response.data.sessionId });
    } catch (error) {
      toast.error('Failed to start checkout process');
    }
  };

  return (
    <div className={`card relative ${isPopular ? 'ring-2 ring-purple-500 transform scale-105' : ''}`}>
      {isPopular && (
        <div className="absolute top-0 right-0 bg-purple-500 text-white px-3 py-1 rounded-bl-lg rounded-tr-lg text-sm">
          Popular
        </div>
      )}
      
      <h3 className="text-2xl font-bold mb-2">{plan}</h3>
      <div className="mb-4">
        <span className="text-4xl font-bold">{price}</span>
        <span className="text-gray-500">{period}</span>
      </div>
      
      <ul className="space-y-3 mb-6">
        {features.map((feature, idx) => (
          <li key={idx} className="flex items-center gap-2">
            {feature.included ? (
              <Check className="h-5 w-5 text-green-500" />
            ) : (
              <X className="h-5 w-5 text-red-500" />
            )}
            <span className={!feature.included ? 'text-gray-400' : ''}>{feature.text}</span>
          </li>
        ))}
      </ul>
      
      {plan === 'Pro' ? (
        <button
          onClick={handleSubscribe}
          className="btn-primary w-full"
          disabled={user?.subscriptionPlan === 'pro'}
        >
          {user?.subscriptionPlan === 'pro' ? 'Current Plan' : 'Upgrade to Pro'}
        </button>
      ) : (
        <button className="btn-secondary w-full" disabled={user?.subscriptionPlan === 'free'}>
          {user?.subscriptionPlan === 'free' ? 'Current Plan' : 'Get Started'}
        </button>
      )}
    </div>
  );
};

export default PricingCard;