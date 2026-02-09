import Razorpay from 'razorpay';
import { env } from './env';

export const razorpay = new Razorpay({
  key_id: env.RAZORPAY_KEY_ID,
  key_secret: env.RAZORPAY_KEY_SECRET,
});

// Subscription Plans
export const PLANS = {
  BASIC: {
    id: 'plan_basic',
    name: 'Basic',
    price: 29900, // ₹299 in paise
    interval: 1,
    period: 'monthly',
    description: 'Basic WhatsApp Bot',
  },
  PRO: {
    id: 'plan_pro',
    name: 'Pro',
    price: 59900, // ₹599 in paise
    interval: 1,
    period: 'monthly',
    description: 'Pro WhatsApp Bot with Priority Support',
  },
  PREMIUM: {
    id: 'plan_premium',
    name: 'Premium',
    price: 99900, // ₹999 in paise
    interval: 1,
    period: 'monthly',
    description: 'Premium WhatsApp Bot with Analytics',
  },
};
