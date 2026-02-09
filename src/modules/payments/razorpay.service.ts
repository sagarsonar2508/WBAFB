import { prisma } from '../../config/db';
import { razorpay, PLANS } from '../../config/razorpay';
import crypto from 'crypto';
import { env } from '../../config/env';

export class PaymentService {
  async createSubscription(
    businessId: string,
    businessPhone: string,
    plan: 'BASIC' | 'PRO' | 'PREMIUM'
  ) {
    const planConfig = PLANS[plan];
    
    if (!planConfig) {
      throw new Error('Invalid plan');
    }

    // Create or get Razorpay customer
    const business = await prisma.business.findUnique({
      where: { id: businessId },
    });

    if (!business) {
      throw new Error('Business not found');
    }

    // Create subscription
    const subscription = await razorpay.subscriptions.create({
      plan_id: planConfig.id,
      customer_notify: 1,
      quantity: 1,
      total_count: 12, // 1 year
      addons: [
        {
          item: {
            name: `${planConfig.name} Plan`,
            description: planConfig.description,
            amount: planConfig.price,
            currency: 'INR',
          },
        },
      ],
    });

    // Store subscription in DB
    const sub = await prisma.subscription.create({
      data: {
        businessId,
        plan,
        razorpaySubscriptionId: subscription.id,
        status: 'pending',
      },
    });

    return {
      subscriptionId: subscription.id,
      shortUrl: subscription.short_url,
    };
  }

  async handleRazorpayWebhook(event: string, data: any, signature: string) {
    // Verify signature
    const verified = this.verifyWebhookSignature(data, signature);
    
    if (!verified) {
      throw new Error('Invalid webhook signature');
    }

    if (event === 'subscription.activated') {
      const subscriptionId = data.subscription.id;
      
      // Find and update subscription
      const subscription = await prisma.subscription.findUnique({
        where: { razorpaySubscriptionId: subscriptionId },
      });

      if (subscription) {
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: { status: 'active' },
        });

        // Enable business bot
        await prisma.business.update({
          where: { id: subscription.businessId },
          data: { isActive: true },
        });
      }
    } else if (event === 'subscription.halted') {
      const subscriptionId = data.subscription.id;
      
      const subscription = await prisma.subscription.findUnique({
        where: { razorpaySubscriptionId: subscriptionId },
      });

      if (subscription) {
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: { status: 'halted' },
        });

        await prisma.business.update({
          where: { id: subscription.businessId },
          data: { isActive: false },
        });
      }
    }
  }

  private verifyWebhookSignature(data: any, signature: string): boolean {
    const shasum = crypto
      .createHmac('sha256', env.RAZORPAY_WEBHOOK_SECRET)
      .update(JSON.stringify(data))
      .digest('hex');

    return shasum === signature;
  }
}

export const paymentService = new PaymentService();
