import { PrismaClient, Reservation, Prisma } from '@prisma/client';
import { IReservationRepository } from '../interfaces/repositories.interface';
import { CreateReservationData } from '../types';
import { NotFoundError, DatabaseError } from '../errors/custom-errors';

export class ReservationRepository implements IReservationRepository {
  private prisma: PrismaClient;

  constructor(prisma?: PrismaClient) {
    this.prisma = prisma || new PrismaClient();
  }

  async findAll(filters: {
    hotelId: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    limit: number;
    offset: number;
  }): Promise<{ reservations: Reservation[]; total: number }> {
    try {
      const where: Prisma.ReservationWhereInput = {
        room: {
          hotelId: filters.hotelId
        }
      };

      if (filters.status) {
        where.status = filters.status as any;
      }

      if (filters.startDate || filters.endDate) {
        where.OR = [];
        
        if (filters.startDate && filters.endDate) {
          where.OR.push(
            {
              checkInDate: {
                gte: new Date(filters.startDate),
                lte: new Date(filters.endDate)
              }
            },
            {
              checkOutDate: {
                gte: new Date(filters.startDate),
                lte: new Date(filters.endDate)
              }
            },
            {
              AND: [
                { checkInDate: { lte: new Date(filters.startDate) } },
                { checkOutDate: { gte: new Date(filters.endDate) } }
              ]
            }
          );
        }
      }

      const [reservations, total] = await Promise.all([
        this.prisma.reservation.findMany({
          where,
          include: {
            guest: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                phone: true
              }
            },
            room: {
              select: {
                id: true,
                number: true,
                type: true,
                floor: true
              }
            }
          },
          orderBy: { createdAt: 'desc' },
          take: filters.limit,
          skip: filters.offset
        }),
        this.prisma.reservation.count({ where })
      ]);

      return { reservations, total };
    } catch (error) {
      throw new DatabaseError(`Failed to fetch reservations: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async findById(id: string, hotelId?: string): Promise<Reservation | null> {
    try {
      const where: Prisma.ReservationWhereInput = { id };
      
      if (hotelId) {
        where.room = { hotelId };
      }

      const reservation = await this.prisma.reservation.findFirst({
        where,
        include: {
          guest: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
              cpf: true,
              dateOfBirth: true,
              nationality: true
            }
          },
          room: {
            select: {
              id: true,
              number: true,
              type: true,
              floor: true,
              amenities: true,
              pricePerNight: true
            }
          }
        }
      });

      return reservation;
    } catch (error) {
      throw new DatabaseError(`Failed to fetch reservation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async create(data: CreateReservationData & { hotelId: string }): Promise<Reservation> {
    try {
      const reservation = await this.prisma.reservation.create({
        data: {
          guestId: data.guestId,
          roomId: data.roomId,
          checkInDate: new Date(data.checkInDate),
          checkOutDate: new Date(data.checkOutDate),
          adults: data.adults || 1,
          children: data.children || 0,
          totalAmount: data.totalAmount,
          status: data.status || 'PENDING',
          specialRequests: data.specialRequests
        },
        include: {
          guest: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          },
          room: {
            select: {
              id: true,
              number: true,
              type: true,
              floor: true
            }
          }
        }
      });

      return reservation;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new DatabaseError('Reservation conflict: Room may already be booked for these dates');
        }
        if (error.code === 'P2003') {
          throw new DatabaseError('Invalid guest or room ID provided');
        }
      }
      throw new DatabaseError(`Failed to create reservation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async update(id: string, data: Partial<CreateReservationData>, hotelId?: string): Promise<Reservation> {
    try {
      // First check if reservation exists and belongs to hotel
      const existingReservation = await this.findById(id, hotelId);
      if (!existingReservation) {
        throw new NotFoundError('Reservation not found');
      }

      const updateData: Prisma.ReservationUpdateInput = {};
      
      if (data.checkInDate) updateData.checkInDate = new Date(data.checkInDate);
      if (data.checkOutDate) updateData.checkOutDate = new Date(data.checkOutDate);
      if (data.adults !== undefined) updateData.adults = data.adults;
      if (data.children !== undefined) updateData.children = data.children;
      if (data.totalAmount !== undefined) updateData.totalAmount = data.totalAmount;
      if (data.status) updateData.status = data.status as any;
      if (data.specialRequests !== undefined) updateData.specialRequests = data.specialRequests;

      const reservation = await this.prisma.reservation.update({
        where: { id },
        data: updateData,
        include: {
          guest: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true
            }
          },
          room: {
            select: {
              id: true,
              number: true,
              type: true,
              floor: true
            }
          }
        }
      });

      return reservation;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new DatabaseError('Reservation conflict: Room may already be booked for these dates');
        }
      }
      throw new DatabaseError(`Failed to update reservation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async delete(id: string, hotelId?: string): Promise<{ success: boolean; message: string }> {
    try {
      // First check if reservation exists and belongs to hotel
      const existingReservation = await this.findById(id, hotelId);
      if (!existingReservation) {
        throw new NotFoundError('Reservation not found');
      }

      await this.prisma.reservation.delete({
        where: { id }
      });

      return {
        success: true,
        message: 'Reservation deleted successfully'
      };
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(`Failed to delete reservation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async count(hotelId: string, filters?: { status?: string }): Promise<number> {
    try {
      const where: Prisma.ReservationWhereInput = {
        room: { hotelId }
      };

      if (filters?.status) {
        where.status = filters.status as any;
      }

      return await this.prisma.reservation.count({ where });
    } catch (error) {
      throw new DatabaseError(`Failed to count reservations: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async findByDateRange(hotelId: string, startDate: Date, endDate: Date): Promise<Reservation[]> {
    try {
      const reservations = await this.prisma.reservation.findMany({
        where: {
          room: { hotelId },
          OR: [
            {
              checkInDate: {
                gte: startDate,
                lte: endDate
              }
            },
            {
              checkOutDate: {
                gte: startDate,
                lte: endDate
              }
            },
            {
              AND: [
                { checkInDate: { lte: startDate } },
                { checkOutDate: { gte: endDate } }
              ]
            }
          ]
        },
        include: {
          guest: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          room: {
            select: {
              id: true,
              number: true,
              type: true
            }
          }
        },
        orderBy: { checkInDate: 'asc' }
      });

      return reservations;
    } catch (error) {
      throw new DatabaseError(`Failed to fetch reservations by date range: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async findByGuestId(guestId: string): Promise<Reservation[]> {
    try {
      const reservations = await this.prisma.reservation.findMany({
        where: { guestId },
        include: {
          room: {
            select: {
              id: true,
              number: true,
              type: true,
              floor: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });

      return reservations;
    } catch (error) {
      throw new DatabaseError(`Failed to fetch reservations by guest: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async findByRoomId(roomId: string, startDate?: Date, endDate?: Date): Promise<Reservation[]> {
    try {
      const where: Prisma.ReservationWhereInput = { roomId };

      if (startDate && endDate) {
        where.OR = [
          {
            checkInDate: {
              gte: startDate,
              lte: endDate
            }
          },
          {
            checkOutDate: {
              gte: startDate,
              lte: endDate
            }
          },
          {
            AND: [
              { checkInDate: { lte: startDate } },
              { checkOutDate: { gte: endDate } }
            ]
          }
        ];
      }

      const reservations = await this.prisma.reservation.findMany({
        where,
        include: {
          guest: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          }
        },
        orderBy: { checkInDate: 'asc' }
      });

      return reservations;
    } catch (error) {
      throw new DatabaseError(`Failed to fetch reservations by room: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}