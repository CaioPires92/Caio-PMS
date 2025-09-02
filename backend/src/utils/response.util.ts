import { Response } from 'express';
import { ApiResponse } from '../types';

export const responseUtil = {
  success: (res: Response, data: any = null, message: string = 'Success', statusCode: number = 200) => {
    const response: ApiResponse = {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    };
    
    res.status(statusCode).json(response);
  },

  error: (res: Response, message: string = 'Internal server error', statusCode: number = 500) => {
    const response: ApiResponse = {
      success: false,
      error: message,
      timestamp: new Date().toISOString()
    };
    
    res.status(statusCode).json(response);
  }
};