import { Router } from 'express';
import { paymentController } from './razorpay.controller';
import { authMiddleware } from '../../middlewares/auth.middleware';

const router = Router();

router.post('/create-subscription', authMiddleware, (req, res) =>
  paymentController.createSubscription(req, res)
);
router.post('/webhook', (req, res) => paymentController.webhook(req, res));

export default router;
