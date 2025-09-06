import { Request, Response } from 'express';
import { GuestService } from '../services/guest.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';
import { ValidationError, NotFoundError, BusinessRuleError } from '../errors/custom-errors';

export class GuestsController {
  private guestService: GuestService;

  constructor(guestService?: GuestService) {
    this.guestService = guestService || new GuestService();
  }
  async getAllGuests(req: AuthenticatedRequest, res: Response) {
    try {
      const { search, limit = '50', offset = '0' } = req.query;
      const hotelId = req.user!.hotelId;
      
      const result = await this.guestService.getAllGuests(
        hotelId,
        search as string,
        parseInt(limit as string),
        parseInt(offset as string)
      );
      
      responseUtil.success(res, result, 'Guests retrieved successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getGuestById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const guest = await this.guestService.getGuestById(id);
      
      responseUtil.success(res, guest, 'Guest retrieved successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async createGuest(req: Request, res: Response) {
    try {
      const guest = await this.guestService.createGuest(req.body);
      
      responseUtil.success(res, guest, 'Guest created successfully', 201);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async updateGuest(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const guest = await this.guestService.updateGuest(id, req.body);
      
      responseUtil.success(res, guest, 'Guest updated successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async deleteGuest(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await this.guestService.deleteGuest(id);
      
      responseUtil.success(res, result, 'Guest deleted successfully');
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async getGuestHistory(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      
      const history = await this.guestService.getGuestHistory(id);
      
      responseUtil.success(res, history);
    } catch (error) {
      this.handleError(res, error);
    }
  }

  async searchGuests(req: AuthenticatedRequest, res: Response) {
    try {
      const { q, limit = 10 } = req.query;
      
      if (!q) {
        return responseUtil.error(res, 'Search query is required', 400);
      }
      
      const guests = await this.guestService.searchGuests(
        q as string,
        parseInt(limit as string)
      );
      
      responseUtil.success(res, guests);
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