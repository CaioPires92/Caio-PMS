import { Response } from 'express';
import { DashboardService } from '../services/dashboard.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';

export class DashboardController {
  static async getOverview(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      
      const overview = await DashboardService.getDashboardOverview(hotelId);
      
      responseUtil.success(res, overview);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }

  static async getRoomStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      
      const roomGrid = await DashboardService.getRoomStatusGrid(hotelId);
      
      responseUtil.success(res, roomGrid);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }

  static async getDailyStats(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { date } = req.query;
      
      const targetDate = date ? new Date(date as string) : new Date();
      
      const stats = await DashboardService.getDailyStats(hotelId, targetDate);
      
      responseUtil.success(res, stats);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }

  static async getOccupancyTrend(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { days = 30 } = req.query;
      
      const trend = await DashboardService.getOccupancyTrend(
        hotelId,
        parseInt(days as string)
      );
      
      responseUtil.success(res, trend);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }
}