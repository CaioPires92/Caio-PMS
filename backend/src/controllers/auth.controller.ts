import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';
import { ValidationError, AuthenticationError, NotFoundError } from '../errors/custom-errors';

export class AuthController {
  private authService: AuthService;

  constructor(authService?: AuthService) {
    this.authService = authService || new AuthService();
  }
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      
      const result = await this.authService.login({ email, password });
      
      responseUtil.success(res, result, 'Login successful');
    } catch (error: any) {
      this.handleError(res, error);
    }
  }

  async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      
      if (!refreshToken) {
        return responseUtil.error(res, 'Refresh token required', 400);
      }
      
      const result = await this.authService.refreshToken(refreshToken);
      
      responseUtil.success(res, result, 'Token refreshed');
    } catch (error: any) {
      this.handleError(res, error);
    }
  }

  async logout(req: Request, res: Response) {
    try {
      // In a real implementation, you might want to blacklist the token
      responseUtil.success(res, null, 'Logout successful');
    } catch (error: any) {
      this.handleError(res, error);
    }
  }

  async getCurrentUser(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.userId;
      
      const user = await this.authService.getCurrentUser(userId);
      
      responseUtil.success(res, user, 'User data retrieved');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  // Private method for centralized error handling following DRY principle
  private handleError(res: Response, error: any) {
    if (error instanceof ValidationError) {
      responseUtil.error(res, error.message, 400);
    } else if (error instanceof AuthenticationError) {
      responseUtil.error(res, error.message, 401);
    } else if (error instanceof NotFoundError) {
      responseUtil.error(res, error.message, 404);
    } else {
      responseUtil.error(res, 'Internal server error', 500);
    }
  }
}