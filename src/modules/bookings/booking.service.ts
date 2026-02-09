import { prisma } from '../../config/db';
import { sendWhatsAppMessage } from '../../config/whatsapp';

export interface CreateBookingRequest {
  customerName: string;
  customerPhone: string;
  date: string; // "2024-01-15"
  time: string; // "14:30"
  notes?: string;
}

export class BookingService {
  async createBooking(businessId: string, data: CreateBookingRequest) {
    const booking = await prisma.booking.create({
      data: {
        businessId,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        date: data.date,
        time: data.time,
        notes: data.notes,
      },
    });

    // Send confirmation via WhatsApp
    const confirmationMessage = `Booking confirmed!\n\n📅 Date: ${data.date}\n⏰ Time: ${data.time}\n👤 Name: ${data.customerName}\n\nWe look forward to seeing you!`;
    await sendWhatsAppMessage(data.customerPhone, confirmationMessage);

    return booking;
  }

  async getBookings(businessId: string, status?: string) {
    return prisma.booking.findMany({
      where: {
        businessId,
        ...(status && { status }),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateBooking(businessId: string, bookingId: string, data: any) {
    return prisma.booking.update({
      where: { id: bookingId },
      data,
    });
  }

  async deleteBooking(businessId: string, bookingId: string) {
    return prisma.booking.delete({
      where: { id: bookingId },
    });
  }
}

export const bookingService = new BookingService();
