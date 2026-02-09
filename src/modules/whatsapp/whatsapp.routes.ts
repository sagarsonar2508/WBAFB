import { Router } from 'express';
import { whatsappController } from './whatsapp.controller';

const router = Router();

// Webhook (public)
router.post('/webhook', (req, res) => whatsappController.webhook(req, res));
router.get('/test', (req, res) => whatsappController.test(req, res));

export default router;
