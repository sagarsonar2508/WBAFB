import { Request, Response } from 'express';
import { businessService } from './business.service';
import { sendSuccess, sendError } from '../../utils/response';
import { AuthRequest } from '../../middlewares/auth.middleware';

export class BusinessController {
  async getBusiness(req: AuthRequest, res: Response) {
    try {
      const business = await businessService.getBusiness(req.businessId!);
      
      if (!business) {
        return sendError(res, 'Business not found', 404);
      }
      
      sendSuccess(res, business, 'Business retrieved successfully');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  async updateBusiness(req: AuthRequest, res: Response) {
    try {
      const data = req.body;
      
      const business = await businessService.updateBusiness(req.businessId!, data);
      sendSuccess(res, business, 'Business updated successfully');
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }

  async setupTemplates(req: AuthRequest, res: Response) {
    try {
      await businessService.setupDefaultTemplates(req.businessId!);
      sendSuccess(res, { message: 'Default templates created' }, 'Templates setup successfully', 201);
    } catch (error: any) {
      sendError(res, error.message, 500);
    }
  }
}

export const businessController = new BusinessController();
