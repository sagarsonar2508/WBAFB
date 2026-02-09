import { Request, Response } from 'express';
import { paymentService } from './razorpay.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class PaymentController {
  async createSubscription(req: AuthRequest, res: Response) {
    try {
      const { plan } = req.body;
      
      if (!plan || !['BASIC', 'PRO', 'PREMIUM'].includes(plan)) {
        return sendError(res, 'Invalid plan', 400);
      }

      // Get business phone
      const { phone } = req.body;
      
      const result = await paymentService.createSubscription(
        req.businessId!,
        phone,
        plan
      );
      
      sendSuccess(res, result, 'Subscription created successfully', 201);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  async webhook(req: Request, res: Response) {
    try {
      const { event } = req.body;
      const signature = req.headers['x-razorpay-signature'] as string;
      
      await paymentService.handleRazorpayWebhook(event, req.body, signature);
      
      res.status(200).json({ success: true });
    } catch (error: any) {
      console.error('Razorpay webhook error:', error);
      res.status(400).json({ error: error.message });
    }
  }
}

export const paymentController = new PaymentController();
