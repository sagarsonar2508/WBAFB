import twilio from 'twilio';
import { env } from './env';

// Initialize Twilio Client
export const twilioClient = twilio(
  env.TWILIO_ACCOUNT_SID,
  env.TWILIO_AUTH_TOKEN
);

// Default WhatsApp number (from Twilio)
export const TWILIO_WHATSAPP_FROM = env.TWILIO_WHATSAPP_NUMBER;

// Send WhatsApp message via Twilio
export const sendWhatsAppMessage = async (
  to: string,
  message: string
) => {
  try {
    const result = await twilioClient.messages.create({
      from: `whatsapp:${TWILIO_WHATSAPP_FROM}`,
      to: `whatsapp:${to}`,
      body: message,
    });
    return result;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    throw error;
  }
};
