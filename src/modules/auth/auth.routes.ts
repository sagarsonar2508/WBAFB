import { Router } from 'express';
import { authController } from './auth.controller';

const router = Router();

router.post('/send-otp', (req, res) => authController.sendOtp(req, res));
router.post('/verify-otp', (req, res) => authController.verifyOtp(req, res));

export default router;
