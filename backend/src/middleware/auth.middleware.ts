import { Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
import { jwtUtil } from '../utils/jwt.util';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';

export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return responseUtil.error(res, 'Access token required', 401);
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    const decoded = jwtUtil.verifyAccessToken(token);
    
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      hotelId: decoded.hotelId
    };

    next();
  } catch (error) {
    responseUtil.error(res, 'Invalid or expired token', 401);
  }
};

export const requireRole = (roles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return responseUtil.error(res, 'Insufficient permissions', 403);
    }
    next();
  };
};