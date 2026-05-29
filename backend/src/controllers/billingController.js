const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

const createCheckoutSession = async (req, res) => {
  try {
    const { priceId, successUrl, cancelUrl } = req.body;
    
    let customerId = req.user.stripeCustomerId;
    
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: req.user.email,
        name: req.user.name,
        metadata: {
          userId: req.user.id
        }
      });
      
      customerId = customer.id;
      
      await prisma.user.update({
        where: { id: req.user.id },
        data: { stripeCustomerId: customerId }
      });
    }
    
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId || 'price_pro_monthly',
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: successUrl || `${process.env.FRONTEND_URL}/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl || `${process.env.FRONTEND_URL}/pricing`,
      metadata: {
        userId: req.user.id
      }
    });
    
    res.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    logger.error('Checkout session error:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
};

const getSubscriptionStatus = async (req, res) => {
  try {
    const isPro = req.user.subscriptionPlan === 'pro' && 
                  (!req.user.subscriptionEnd || new Date(req.user.subscriptionEnd) > new Date());
    
    res.json({
      plan: req.user.subscriptionPlan,
      isActive: isPro,
      expiresAt: req.user.subscriptionEnd,
      features: {
        unlimitedQR: isPro,
        analytics: isPro,
        bulkUpload: isPro,
        apiAccess: isPro,
        logoSupport: isPro,
        svgPdfEps: isPro
      }
    });
  } catch (error) {
    logger.error('Get subscription error:', error);
    res.status(500).json({ error: 'Failed to get subscription status' });
  }
};

const createCustomerPortal = async (req, res) => {
  try {
    if (!req.user.stripeCustomerId) {
      return res.status(400).json({ error: 'No subscription found' });
    }
    
    const session = await stripe.billingPortal.sessions.create({
      customer: req.user.stripeCustomerId,
      return_url: `${process.env.FRONTEND_URL}/dashboard`
    });
    
    res.json({ url: session.url });
  } catch (error) {
    logger.error('Portal session error:', error);
    res.status(500).json({ error: 'Failed to create portal session' });
  }
};

const handleWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;
  
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    logger.error('Webhook signature verification failed:', err);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        const session = event.data.object;
        await handleCheckoutSession(session);
        break;
        
      case 'invoice.payment_succeeded':
        const invoice = event.data.object;
        await handleInvoicePayment(invoice);
        break;
        
      case 'customer.subscription.deleted':
        const subscription = event.data.object;
        await handleSubscriptionCancellation(subscription);
        break;
        
      default:
        logger.info(`Unhandled event type ${event.type}`);
    }
    
    res.json({ received: true });
  } catch (error) {
    logger.error('Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
};

async function handleCheckoutSession(session) {
  const userId = parseInt(session.metadata.userId);
  const subscriptionId = session.subscription;
  
  const subscriptionData = await stripe.subscriptions.retrieve(subscriptionId);
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      subscriptionPlan: 'pro',
      subscriptionEnd: new Date(subscriptionData.current_period_end * 1000),
      stripeSubscriptionId: subscriptionId
    }
  });
}

async function handleInvoicePayment(invoice) {
  if (invoice.subscription) {
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
    
    await prisma.user.updateMany({
      where: { stripeSubscriptionId: invoice.subscription },
      data: {
        subscriptionEnd: new Date(subscription.current_period_end * 1000)
      }
    });
  }
}

async function handleSubscriptionCancellation(subscription) {
  await prisma.user.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      subscriptionPlan: 'free',
      subscriptionEnd: null,
      stripeSubscriptionId: null
    }
  });
}

module.exports = {
  createCheckoutSession,
  getSubscriptionStatus,
  createCustomerPortal,
  handleWebhook
};