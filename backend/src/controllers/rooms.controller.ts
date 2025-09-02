import { Response } from 'express';
import { RoomService } from '../services/room.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';

export class RoomsController {
  static async getAllRooms(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const rooms = await RoomService.getAllRooms(hotelId);
      
      responseUtil.success(res, rooms);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }

  static async getRoomById(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const room = await RoomService.getRoomById(id, hotelId);
      
      responseUtil.success(res, room);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  static async createRoom(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const roomData = { ...req.body, hotelId };
      
      const room = await RoomService.createRoom(roomData);
      
      responseUtil.success(res, room, 'Room created successfully', 201);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async updateRoom(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const room = await RoomService.updateRoom(id, req.body, hotelId);
      
      responseUtil.success(res, room, 'Room updated successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async deleteRoom(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      await RoomService.deleteRoom(id, hotelId);
      
      responseUtil.success(res, null, 'Room deleted successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async checkAvailability(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        return responseUtil.error(res, 'Start date and end date are required', 400);
      }
      
      const availability = await RoomService.checkAvailability(
        hotelId,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      
      responseUtil.success(res, availability);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  static async getRoomStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      // Verify room belongs to hotel
      const room = await RoomService.getRoomById(id, hotelId);
      const status = await RoomService.getRoomStatus(id);
      
      responseUtil.success(res, { roomId: id, status });
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  static async updateRoomStatus(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const hotelId = req.user!.hotelId;
      
      if (!status) {
        return responseUtil.error(res, 'Status is required', 400);
      }
      
      const result = await RoomService.updateRoomStatus(id, status, hotelId);
      
      responseUtil.success(res, result, 'Room status updated successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }
}