import { Request, Response } from 'express';
import { bookingService } from './booking.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthRequest } from '../../middlewares/auth.middleware';
import { CreateBookingRequest } from './booking.service';

export class BookingController {
  async createBooking(req: AuthRequest, res: Response) {
    try {
      const data = req.body as CreateBookingRequest;
      
      if (!data.customerName || !data.customerPhone || !data.date || !data.time) {
        return sendError(res, 'Missing required fields', 400);
      }
      
      const booking = await bookingService.createBooking(req.businessId!, data);
      sendSuccess(res, booking, 'Booking created successfully', 201);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  async getBookings(req: AuthRequest, res: Response) {
    try {
      const { status } = req.query;
      const bookings = await bookingService.getBookings(req.businessId!, status as string);
      sendSuccess(res, bookings, 'Bookings retrieved successfully');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  async updateBooking(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const data = req.body;
      
      const booking = await bookingService.updateBooking(req.businessId!, id, data);
      sendSuccess(res, booking, 'Booking updated successfully');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  async deleteBooking(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      
      await bookingService.deleteBooking(req.businessId!, id);
      sendSuccess(res, { message: 'Booking deleted' }, 'Booking deleted successfully');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export const bookingController = new BookingController();
