import { prisma } from '../../config/db';
import { sendWhatsAppMessage } from '../../config/whatsapp';

export class ReminderService {
  async createReminder(
    businessId: string,
    customerPhone: string,
    message: string,
    scheduledFor: Date
  ) {
    return prisma.reminder.create({
      data: {
        businessId,
        customerPhone,
        message,
        scheduledFor,
      },
    });
  }

  async processReminders() {
    const now = new Date();
    
    const reminders = await prisma.reminder.findMany({
      where: {
        status: 'pending',
        scheduledFor: { lte: now },
      },
    });

    for (const reminder of reminders) {
      try {
        await sendWhatsAppMessage(reminder.customerPhone, reminder.message);
        
        await prisma.reminder.update({
          where: { id: reminder.id },
          data: {
            status: 'sent',
            sentAt: new Date(),
          },
        });
      } catch (error) {
        console.error(`Failed to send reminder ${reminder.id}:`, error);
        
        await prisma.reminder.update({
          where: { id: reminder.id },
          data: { status: 'failed' },
        });
      }
    }
  }
}

export const reminderService = new ReminderService();
