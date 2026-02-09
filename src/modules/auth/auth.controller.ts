import { Request, Response } from 'express';
import { authService } from './auth.service';
import { sendSuccess, sendError } from '../../utils/response';
import { SendOtpRequest, VerifyOtpRequest } from './auth.types';

export class AuthController {
  async sendOtp(req: Request, res: Response) {
    try {
      const { phone } = req.body as SendOtpRequest;
      
      if (!phone) {
        return sendError(res, 'Phone number is required', 400);
      }
      
      // Validate phone format (basic check)
      if (!/^\+\d{10,15}$/.test(phone)) {
        return sendError(res, 'Invalid phone number format. Use +countrycode...', 400);
      }
      
      await authService.sendOtp(phone);
      sendSuccess(res, { message: 'OTP sent to WhatsApp' }, 'OTP sent successfully');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  async verifyOtp(req: Request, res: Response) {
    try {
      const { phone, otp } = req.body as VerifyOtpRequest;
      
      if (!phone || !otp) {
        return sendError(res, 'Phone and OTP are required', 400);
      }
      
      const { token, isNewBusiness } = await authService.verifyOtp(phone, otp);
      
      sendSuccess(res, { token, isNewBusiness }, 'OTP verified successfully', 200);
    } catch (error: any) {
      sendError(res, error.message, 400);
    }
  }
}

export const authController = new AuthController();
