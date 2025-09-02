import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      
      const result = await AuthService.login({ email, password });
      
      responseUtil.success(res, result, 'Login successful');
    } catch (error: any) {
      responseUtil.error(res, error.message, 401);
    }
  }

  static async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return responseUtil.error(res, 'Refresh token required', 400);
      }
      
      const result = await AuthService.refreshToken(refreshToken);
      
      responseUtil.success(res, result, 'Token refreshed');
    } catch (error: any) {
      responseUtil.error(res, error.message, 401);
    }
  }

  static async logout(req: Request, res: Response) {
    // In a real implementation, you might want to blacklist the token
    responseUtil.success(res, null, 'Logout successful');
  }

  static async getCurrentUser(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      
      const user = await AuthService.getCurrentUser(userId);
      
      responseUtil.success(res, user, 'User data retrieved');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }
}