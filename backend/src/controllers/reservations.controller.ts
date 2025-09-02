import { Response } from 'express';
import { ReservationService } from '../services/reservation.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';

export class ReservationsController {
  static async getAllReservations(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { 
        status, 
        startDate, 
        endDate, 
        limit = 50, 
        offset = 0 
      } = req.query;
      
      const result = await ReservationService.getAllReservations(
        hotelId,
        status as string,
        startDate ? new Date(startDate as string) : undefined,
        endDate ? new Date(endDate as string) : undefined,
        parseInt(limit as string),
        parseInt(offset as string)
      );
      
      responseUtil.success(res, result);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }

  static async getReservationById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const reservation = await ReservationService.getReservationById(id, hotelId);
      
      responseUtil.success(res, reservation);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  static async createReservation(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      
      const reservation = await ReservationService.createReservation(req.body, hotelId);
      
      responseUtil.success(res, reservation, 'Reservation created successfully', 201);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async updateReservation(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const reservation = await ReservationService.updateReservation(id, req.body, hotelId);
      
      responseUtil.success(res, reservation, 'Reservation updated successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async cancelReservation(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const reservation = await ReservationService.cancelReservation(id, hotelId);
      
      responseUtil.success(res, reservation, 'Reservation cancelled successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async checkIn(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      const userId = req.user!.userId;
      
      const result = await ReservationService.checkIn(id, hotelId, userId);
      
      responseUtil.success(res, result, 'Guest checked in successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async checkOut(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const reservation = await ReservationService.checkOut(id, hotelId);
      
      responseUtil.success(res, reservation, 'Guest checked out successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async getOccupancyCalendar(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return responseUtil.error(res, 'Start date and end date are required', 400);
      }
      
      const calendar = await ReservationService.getOccupancyCalendar(
        hotelId,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      
      responseUtil.success(res, calendar);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }
}