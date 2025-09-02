import { Response } from 'express';
import { GuestService } from '../services/guest.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';

export class GuestsController {
  static async getAllGuests(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { search, limit = 50, offset = 0 } = req.query;
      
      const result = await GuestService.getAllGuests(
        hotelId,
        search as string,
        parseInt(limit as string),
        parseInt(offset as string)
      );
      
      responseUtil.success(res, result);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }

  static async getGuestById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      
      const guest = await GuestService.getGuestById(id);
      
      responseUtil.success(res, guest);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  static async createGuest(req: AuthenticatedRequest, res: Response) {
    try {
      const guest = await GuestService.createGuest(req.body);
      
      responseUtil.success(res, guest, 'Guest created successfully', 201);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async updateGuest(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      
      const guest = await GuestService.updateGuest(id, req.body);
      
      responseUtil.success(res, guest, 'Guest updated successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async deleteGuest(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      
      await GuestService.deleteGuest(id);
      
      responseUtil.success(res, null, 'Guest deleted successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async getGuestHistory(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      
      const history = await GuestService.getGuestHistory(id);
      
      responseUtil.success(res, history);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  static async searchGuests(req: AuthenticatedRequest, res: Response) {
    try {
      const { q, limit = 10 } = req.query;
      
      if (!q) {
        return responseUtil.error(res, 'Search query is required', 400);
      }
      
      const guests = await GuestService.searchGuests(
        q as string,
        parseInt(limit as string)
      );
      
      responseUtil.success(res, guests);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }
}