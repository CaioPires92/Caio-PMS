import { Request, Response, NextFunction } from 'express';
import { responseUtil } from '../utils/response.util';

export const errorHandler = (error: any, req: Request, res: Response, next: NextFunction) => {
  console.error('❌ Error:', error);

  // Prisma errors
  if (error.code === 'P2002') {
    // Unique constraint error
    return responseUtil.error(res, 'Record already exists', 409);
  }

  if (error.code === 'P2025') {
    // Record not found
    return responseUtil.error(res, 'Record not found', 404);
  }

  if (error.code === 'P2003') {
    // Foreign key constraint error
    return responseUtil.error(res, 'Related record not found', 400);
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError') {
    return responseUtil.error(res, 'Invalid token', 401);
  }

  if (error.name === 'TokenExpiredError') {
    return responseUtil.error(res, 'Token expired', 401);
  }

  // Validation errors
  if (error.name === 'ValidationError') {
    return responseUtil.error(res, error.message, 400);
  }

  // Default error
  responseUtil.error(res, error.message || 'Internal server error', 500);
};