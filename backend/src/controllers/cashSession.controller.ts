import { Response } from 'express';
import { CashSessionService } from '../services/cashSession.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';

export class CashSessionController {
  // Get current cash session for user
  static async getCurrentSession(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      
      const session = await CashSessionService.getCurrentSession(userId);
      
      responseUtil.success(res, session);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  // Open new cash session
  static async openSession(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const { openingAmount, notes } = req.body;
      
      const session = await CashSessionService.openSession(userId, openingAmount, notes);
      
      responseUtil.success(res, session, 'Cash session opened successfully', 201);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  // Close current cash session
  static async closeSession(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const { closingAmount, notes } = req.body;
      
      const session = await CashSessionService.closeSession(userId, closingAmount, notes);
      
      responseUtil.success(res, session, 'Cash session closed successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  // Get cash session summary
  static async getSessionSummary(req: AuthenticatedRequest, res: Response) {
    try {
      const { sessionId } = req.params;
      const userId = req.user!.userId;
      
      const summary = await CashSessionService.getSessionSummary(sessionId, userId);
      
      responseUtil.success(res, summary);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  // Get all cash sessions for user
  static async getUserSessions(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      const { page = 1, limit = 20 } = req.query;
      
      const sessions = await CashSessionService.getUserSessions(
        userId, 
        parseInt(page as string), 
        parseInt(limit as string)
      );
      
      responseUtil.success(res, sessions);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }
}