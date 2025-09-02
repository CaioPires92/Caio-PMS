import prisma from '../prisma';
import { RoomCategory } from '@prisma/client';
import { CreateRoomData, DateRange } from '../types';

export class RoomService {
  static async getAllRooms(hotelId: string) {
    return await prisma.room.findMany({
      where: { 
        hotelId,
        active: true 
      },
      include: {
        reservations: {
          where: {
            status: {
              in: ['CONFIRMED', 'CHECKED_IN']
            },
            OR: [
              {
                checkInDate: {
                  lte: new Date()
                },
                checkOutDate: {
                  gte: new Date()
                }
              }
            ]
          },
          include: {
            guest: {
              select: {
                fullName: true,
                phone: true
              }
            }
          }
        },
        roomBlocks: {
          where: {
            startDate: {
              lte: new Date()
            },
            endDate: {
              gte: new Date()
            }
          }
        }
      },
      orderBy: {
        number: 'asc'
      }
    });
  }

  static async getRoomById(id: string, hotelId: string) {
    const room = await prisma.room.findFirst({
      where: { id, hotelId },
      include: {
        reservations: {
          include: {
            guest: {
              select: {
                fullName: true,
                email: true,
                phone: true
              }
            }
          },
          orderBy: {
            checkInDate: 'desc'
          }
        },
        roomBlocks: true
      }
    });

    if (!room) {
      throw new Error('Room not found');
    }

    return room;
  }

  static async createRoom(data: CreateRoomData) {
    // Check if room number already exists
    const existingRoom = await prisma.room.findFirst({
      where: {
        hotelId: data.hotelId,
        number: data.number
      }
    });

    if (existingRoom) {
      throw new Error('Room number already exists');
    }

    return await prisma.room.create({
      data: {
        hotelId: data.hotelId,
        number: data.number,
        name: data.name,
        category: data.category as RoomCategory,
        maxOccupancy: data.maxOccupancy,
        description: data.description,
        amenities: data.amenities || []
      }
    });
  }

  static async updateRoom(id: string, data: Partial<CreateRoomData>, hotelId: string) {
    // Verify room belongs to hotel
    const room = await prisma.room.findFirst({
      where: { id, hotelId }
    });

    if (!room) {
      throw new Error('Room not found');
    }

    // Check if updating room number and it already exists
    if (data.number && data.number !== room.number) {
      const existingRoom = await prisma.room.findFirst({
        where: {
          hotelId,
          number: data.number,
          id: { not: id }
        }
      });

      if (existingRoom) {
        throw new Error('Room number already exists');
      }
    }

    return await prisma.room.update({
      where: { id },
      data: {
        ...data,
        category: data.category as RoomCategory
      }
    });
  }

  static async deleteRoom(id: string, hotelId: string) {
    // Check for active reservations
    const activeReservations = await prisma.reservation.count({
      where: {
        roomId: id,
        status: {
          in: ['CONFIRMED', 'CHECKED_IN']
        }
      }
    });

    if (activeReservations > 0) {
      throw new Error('Cannot delete room with active reservations');
    }

    // Soft delete by setting active to false
    return await prisma.room.update({
      where: { id },
      data: { active: false }
    });
  }

  static async checkAvailability(hotelId: string, startDate: Date, endDate: Date) {
    const rooms = await prisma.room.findMany({
      where: {
        hotelId,
        active: true
      },
      include: {
        reservations: {
          where: {
            status: {
              in: ['CONFIRMED', 'CHECKED_IN']
            },
            OR: [
              {
                checkInDate: {
                  lt: endDate
                },
                checkOutDate: {
                  gt: startDate
                }
              }
            ]
          }
        },
        roomBlocks: {
          where: {
            startDate: {
              lt: endDate
            },
            endDate: {
              gt: startDate
            }
          }
        }
      }
    });

    return rooms.map(room => ({
      ...room,
      available: room.reservations.length === 0 && room.roomBlocks.length === 0
    }));
  }

  static async getRoomStatus(roomId: string): Promise<string> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Check for current reservation
    const currentReservation = await prisma.reservation.findFirst({
      where: {
        roomId,
        status: 'CHECKED_IN',
        checkInDate: { lte: new Date() },
        checkOutDate: { gte: new Date() }
      }
    });

    if (currentReservation) {
      return 'OCCUPIED';
    }

    // Check for today's arrival
    const todayArrival = await prisma.reservation.findFirst({
      where: {
        roomId,
        status: 'CONFIRMED',
        checkInDate: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    if (todayArrival) {
      return 'RESERVED';
    }

    // Check for room blocks
    const roomBlock = await prisma.roomBlock.findFirst({
      where: {
        roomId,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() }
      }
    });

    if (roomBlock) {
      return 'BLOCKED';
    }

    // Check if room needs cleaning (recent checkout)
    const recentCheckout = await prisma.reservation.findFirst({
      where: {
        roomId,
        status: 'CHECKED_OUT',
        checkedOutAt: {
          gte: today
        }
      }
    });

    if (recentCheckout) {
      return 'CLEANING';
    }

    return 'AVAILABLE';
  }

  static async updateRoomStatus(roomId: string, status: string, hotelId: string) {
    // Verify room belongs to hotel
    const room = await prisma.room.findFirst({
      where: { id: roomId, hotelId }
    });

    if (!room) {
      throw new Error('Room not found');
    }

    // For now, we'll handle status updates through room blocks
    // In a full implementation, you might have a separate room_status table
    
    if (status === 'BLOCKED') {
      // Create a room block for maintenance
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      await prisma.roomBlock.create({
        data: {
          roomId,
          startDate: new Date(),
          endDate: tomorrow,
          reason: 'MAINTENANCE',
          description: 'Manual room block'
        }
      });
    }

    return { success: true, message: 'Room status updated' };
  }
}