import { prisma } from '../../config/db';
import { sendWhatsAppMessage } from '../../config/whatsapp';

export class WhatsAppService {
  async processIncomingMessage(
    businessPhone: string,
    customerPhone: string,
    messageText: string
  ) {
    // Find business by WhatsApp number
    const business = await prisma.business.findUnique({
      where: { whatsappNumber: businessPhone },
    });

    if (!business || !business.isActive) {
      return { processed: false };
    }

    // Store or update lead
    await prisma.lead.upsert({
      where: { businessId_phone: { businessId: business.id, phone: customerPhone } },
      update: {
        lastMessage: messageText,
        messageCount: { increment: 1 },
        lastMessageAt: new Date(),
      },
      create: {
        businessId: business.id,
        phone: customerPhone,
        lastMessage: messageText,
      },
    });

    // Get message templates
    const templates = await prisma.messageTemplate.findMany({
      where: { businessId: business.id, isActive: true },
    });

    // Match message with templates
    let responseText: string | null = null;

    for (const template of templates) {
      const keywords = template.triggerKeywords || [];
      const messageLC = messageText.toLowerCase();

        if (keywords.some((kw: string) => messageLC.includes(kw.toLowerCase()))) {
        responseText = template.responseText;
        break;
        }
    }

    // Send response if matched
    if (responseText) {
      await sendWhatsAppMessage(customerPhone, responseText);
      return { processed: true, matched: true };
    }

    return { processed: true, matched: false };
  }

  async handleWhatsAppWebhook(webhookData: any) {
    // This is simplified - actual Twilio webhook structure may vary
    const { Messages } = webhookData;

    if (!Messages || Messages.length === 0) {
      return;
    }

    for (const message of Messages) {
      const { From, Body, To } = message;
      
      // Process only text messages
      if (Body) {
        await this.processIncomingMessage(To, From, Body);
      }
    }
  }
}

export const whatsappService = new WhatsAppService();
