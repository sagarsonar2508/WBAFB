import { prisma } from '../../config/db';
import { sendWhatsAppMessage } from '../../config/whatsapp';

export interface UpdateBusinessRequest {
  name?: string;
  category?: string;
  workingHoursStart?: string;
  workingHoursEnd?: string;
}

export class BusinessService {
  async getBusiness(businessId: string) {
    return prisma.business.findUnique({
      where: { id: businessId },
      include: {
        subscription: true,
        templates: true,
      },
    });
  }

  async updateBusiness(businessId: string, data: UpdateBusinessRequest) {
    return prisma.business.update({
      where: { id: businessId },
      data: {
        ...data,
        isOnboarded: true,
      },
    });
  }

  async setupDefaultTemplates(businessId: string) {
    const defaultTemplates = [
      {
        trigger: 'price',
        triggerKeywords: ['price', 'cost', 'how much', 'charge'],
        responseText: 'Thanks for your interest! Our prices vary based on services. Please reply with your specific needs.',
      },
      {
        trigger: 'timing',
        triggerKeywords: ['timing', 'when', 'open', 'hours', 'available'],
        responseText: 'We are open Monday-Saturday, 9 AM to 6 PM. Sunday off.',
      },
      {
        trigger: 'location',
        triggerKeywords: ['location', 'where', 'address', 'directions'],
        responseText: 'We are located at the address you can find on our profile.',
      },
    ];

    for (const template of defaultTemplates) {
      await prisma.messageTemplate.create({
        data: {
          businessId,
          trigger: template.trigger,
          triggerKeywords: template.triggerKeywords,
          responseText: template.responseText,
        },
      });
    }
  }
}

export const businessService = new BusinessService();
