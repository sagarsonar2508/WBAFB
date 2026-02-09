import { prisma } from '../../config/db';
import { sendWhatsAppMessage } from '../../config/whatsapp';
import jwt, { SignOptions } from 'jsonwebtoken';
import { env } from '../../config/env';

export class AuthService {
  async sendOtp(phone: string): Promise<void> {
    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP in database (expires in 10 minutes)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    
    await prisma.otpSession.upsert({
      where: { phone },
      update: { otp, expiresAt, isVerified: false },
      create: { phone, otp, expiresAt, isVerified: false },
    });
    
    // Send OTP via WhatsApp
    const message = `Your WhatsApp Business verification code is: ${otp}\n\nDo not share this code with anyone.`;
    await sendWhatsAppMessage(phone, message);
  }

  async verifyOtp(phone: string, otp: string): Promise<{ token: string; isNewBusiness: boolean }> {
    // Check if OTP exists and is valid
    const otpSession = await prisma.otpSession.findUnique({
      where: { phone },
    });
    
    if (!otpSession) {
      throw new Error('OTP not found. Request a new one.');
    }
    
    if (otpSession.otp !== otp) {
      throw new Error('Invalid OTP');
    }
    
    if (new Date() > otpSession.expiresAt) {
      throw new Error('OTP has expired');
    }
    
    // Mark OTP as verified
    await prisma.otpSession.update({
      where: { phone },
      data: { isVerified: true },
    });
    
    // Find or create business
    let business = await prisma.business.findUnique({
      where: { phone },
    });
    
    const isNewBusiness = !business;
    
    if (!business) {
      business = await prisma.business.create({
        data: {
          phone,
          name: phone, // temp name
          category: 'other',
          whatsappNumber: phone,
        },
      });
    }
    
    if (!env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined");
    }

    const token = jwt.sign(
    { businessId: business.id, phone },
    env.JWT_SECRET,
    {
        expiresIn: env.JWT_EXPIRY as SignOptions["expiresIn"],
    }
    );
    return { token, isNewBusiness };
  }
}

export const authService = new AuthService();
