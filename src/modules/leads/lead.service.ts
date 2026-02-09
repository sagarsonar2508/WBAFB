import { prisma } from '../../config/db';

export class LeadService {
  async getLeads(businessId: string) {
    return prisma.lead.findMany({
      where: { businessId },
      orderBy: { lastMessageAt: 'desc' },
    });
  }

  async getLead(businessId: string, leadId: string) {
    return prisma.lead.findFirst({
      where: { id: leadId, businessId },
    });
  }
}

export const leadService = new LeadService();
