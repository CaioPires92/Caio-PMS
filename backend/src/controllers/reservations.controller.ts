import { Request, Response } from 'express';
import { ReservationService } from '../services/reservation.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';
import { ValidationError, NotFoundError, BusinessRuleError } from '../errors/custom-errors';

export class ReservationsController {
  private reservationService: ReservationService;

  constructor(reservationService?: ReservationService) {
    this.reservationService = reservationService || new ReservationService();
  }
  async getAllReservations(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { 
        status, 
        startDate, 
        endDate, 
        limit = 50, 
        offset = 0 
      } = req.query;
      
      const result = await this.reservationService.getAllReservations(
        hotelId,
        status as string,
        startDate ? new Date(startDate as string) : undefined,
        endDate ? new Date(endDate as string) : undefined,
        parseInt(limit as string),
        parseInt(offset as string)
      );
      
      responseUtil.success(res, result, 'Reservations retrieved successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getReservationById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const reservation = await this.reservationService.getReservationById(id, hotelId);
      
      responseUtil.success(res, reservation, 'Reservation retrieved successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async createReservation(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      
      const reservation = await this.reservationService.createReservation(req.body, hotelId);
      
      responseUtil.success(res, reservation, 'Reservation created successfully', 201);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async updateReservation(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const reservation = await this.reservationService.updateReservation(id, req.body, hotelId);
      
      responseUtil.success(res, reservation, 'Reservation updated successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async cancelReservation(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const reservation = await this.reservationService.cancelReservation(id, hotelId);
      
      responseUtil.success(res, reservation, 'Reservation cancelled successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async checkIn(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      const userId = req.user!.userId;
      
      const result = await this.reservationService.checkIn(id, hotelId, userId);
      
      responseUtil.success(res, result, 'Guest checked in successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async checkOut(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const reservation = await this.reservationService.checkOut(id, hotelId);
      
      responseUtil.success(res, reservation, 'Guest checked out successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getOccupancyCalendar(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return responseUtil.error(res, 'Start date and end date are required', 400);
      }
      
      const calendar = await this.reservationService.getOccupancyCalendar(
        hotelId,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      
      responseUtil.success(res, calendar, 'Occupancy calendar retrieved successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  // Private method for centralized error handling following DRY principle
  private handleError(res: Response, error: any) {
    if (error instanceof ValidationError) {
      responseUtil.error(res, error.message, 400);
    } else if (error instanceof NotFoundError) {
      responseUtil.error(res, error.message, 404);
    } else if (error instanceof BusinessRuleError) {
      responseUtil.error(res, error.message, 409);
    } else {
      responseUtil.error(res, 'Internal server error', 500);
    }
  }
}