import { Router } from 'express';
import { businessController } from './business.controller';

const router = Router();

router.get('/', (req, res) => businessController.getBusiness(req, res));
router.put('/', (req, res) => businessController.updateBusiness(req, res));
router.post('/setup-templates', (req, res) => businessController.setupTemplates(req, res));

export default router;
