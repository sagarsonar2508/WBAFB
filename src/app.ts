import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { authMiddleware, AuthRequest } from './middlewares/auth.middleware';
import { errorMiddleware } from './middlewares/error.middleware';
import { sendSuccess } from './utils/response';

// Import routes
import authRoutes from './modules/auth/auth.routes';
import businessRoutes from './modules/business/business.routes';
import whatsappRoutes from './modules/whatsapp/whatsapp.routes';
import bookingRoutes from './modules/bookings/booking.routes';
import paymentRoutes from './modules/payments/razorpay.routes';

const app = express();

// Middlewares
app.use(cors({ origin: env.FRONTEND_URL }));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  sendSuccess(res, { status: 'ok' }, 'Server is running');
});

// Public Routes
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes); // Webhooks are public

// Protected Routes (require JWT)
app.use('/api/business', authMiddleware, businessRoutes);
app.use('/api/whatsapp', whatsappRoutes); // Webhook route
app.use('/api/bookings', authMiddleware, bookingRoutes);

// Error handling
app.use(errorMiddleware);

export default app;
