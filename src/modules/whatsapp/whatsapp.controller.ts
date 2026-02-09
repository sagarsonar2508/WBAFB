import { Request, Response } from 'express';
import { whatsappService } from './whatsapp.service';
import { sendSuccess, sendError } from '../../utils/response';

export class WhatsAppController {
  // Webhook endpoint for incoming WhatsApp messages
  async webhook(req: Request, res: Response) {
    try {
      // Process webhook
      await whatsappService.handleWhatsAppWebhook(req.body);
      
      // Always return 200 to WhatsApp
      res.status(200).json({ success: true });
    } catch (error: any) {
      console.error('WhatsApp webhook error:', error);
      res.status(200).json({ success: true }); // Still return 200 to avoid retries
    }
  }

  // Test endpoint
  async test(req: Request, res: Response) {
    sendSuccess(res, { message: 'WhatsApp service is running' }, 'WhatsApp test successful');
  }
}

export const whatsappController = new WhatsAppController();
