/**
 * Guest Repository Implementation
 * Implements IGuestRepository interface following Dependency Inversion Principle
 */

import prisma from '../prisma';
import { IGuestRepository } from '../interfaces/repositories.interface';
import { DatabaseError, NotFoundError } from '../errors/custom-errors';
import { CreateGuestData } from '../types';

export class GuestRepository implements IGuestRepository {
  async findAll(hotelId: string, search?: string, limit = 50, offset = 0): Promise<any> {
    try {
      const whereClause: any = {};

      if (search) {
        whereClause.OR = [
          { fullName: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
          { cpf: { contains: search } },
          { phone: { contains: search } }
        ];
      }

      const guests = await prisma.guest.findMany({
        where: whereClause,
        include: {
          company: {
            select: {
              id: true,
              name: true
            }
          },
          reservations: {
            select: {
              id: true,
              checkInDate: true,
              checkOutDate: true,
              status: true,
              totalAmount: true
            },
            orderBy: {
              checkInDate: 'desc'
            },
            take: 5
          },
          _count: {
            select: {
              reservations: true
            }
          }
        },
        orderBy: {
          fullName: 'asc'
        },
        take: limit,
        skip: offset
      });

      const total = await this.count(whereClause);

      return {
        guests,
        total,
        hasMore: offset + limit < total
      };
    } catch (error) {
      throw new DatabaseError(`Failed to fetch guests: ${error}`);
    }
  }

  async findById(id: string): Promise<any> {
    try {
      const guest = await prisma.guest.findUnique({
        where: { id },
        include: {
          company: {
            select: {
              id: true,
              name: true
            }
          },
          reservations: {
            include: {
              room: {
                select: {
                  number: true,
                  category: true
                }
              }
            },
            orderBy: {
              checkInDate: 'desc'
            }
          }
        }
      });

      if (!guest) {
        throw new NotFoundError('Guest', id);
      }

      return guest;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      throw new DatabaseError(`Failed to find guest: ${error}`);
    }
  }

  async create(data: CreateGuestData): Promise<any> {
    try {
      const createData = {
        ...data,
        ...(data.birthDate && { birthDate: new Date(data.birthDate) })
      };
      
      const guest = await prisma.guest.create({
        data: createData,
        include: {
          company: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      return guest;
    } catch (error) {
      throw new DatabaseError(`Failed to create guest: ${error}`);
    }
  }

  async update(id: string, data: Partial<CreateGuestData>): Promise<any> {
    try {
      const updateData = {
        ...data,
        ...(data.birthDate && { birthDate: new Date(data.birthDate) })
      };
      
      const guest = await prisma.guest.update({
        where: { id },
        data: updateData,
        include: {
          company: {
            select: {
              id: true,
              name: true
            }
          }
        }
      });

      return guest;
    } catch (error) {
      throw new DatabaseError(`Failed to update guest: ${error}`);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await prisma.guest.delete({
        where: { id }
      });
    } catch (error) {
      throw new DatabaseError(`Failed to delete guest: ${error}`);
    }
  }

  async count(whereClause: any): Promise<number> {
    try {
      return await prisma.guest.count({ where: whereClause });
    } catch (error) {
      throw new DatabaseError(`Failed to count guests: ${error}`);
    }
  }

  async findByEmail(email: string): Promise<any> {
    try {
      return await prisma.guest.findFirst({
        where: { email }
      });
    } catch (error) {
      throw new DatabaseError(`Failed to find guest by email: ${error}`);
    }
  }

  async findByCPF(cpf: string): Promise<any> {
    try {
      return await prisma.guest.findFirst({
        where: { cpf }
      });
    } catch (error) {
      throw new DatabaseError(`Failed to find guest by CPF: ${error}`);
    }
  }

  async searchGuests(query: string, limit: number = 50): Promise<any> {
    try {
      return await prisma.guest.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
            { cpf: { contains: query } },
            { phone: { contains: query } }
          ]
        },
        take: limit,
        include: {
          company: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: {
          fullName: 'asc'
        }
      });
    } catch (error) {
      throw new DatabaseError(`Failed to search guests: ${error}`);
    }
  }

  async getGuestHistory(id: string): Promise<any> {
    try {
      const guest = await prisma.guest.findUnique({
        where: { id },
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true
        }
      });

      if (!guest) {
        return null;
      }

      const reservations = await prisma.reservation.findMany({
        where: { guestId: id },
        include: {
          room: {
            select: {
              number: true,
              category: true
            }
          },
          folios: {
            include: {
              transactions: {
                select: {
                  type: true,
                  amount: true,
                  description: true
                }
              }
            }
          }
        },
        orderBy: {
          checkInDate: 'desc'
        }
      });

      // Calculate statistics
      const stats = {
        totalStays: reservations.length,
        totalSpent: reservations.reduce((sum: number, res: any) => sum + Number(res.totalAmount), 0),
        averageStayValue: 0,
        lastStayDate: reservations[0]?.checkInDate || null,
        favoriteRoomCategory: null as string | null
      };

      if (stats.totalStays > 0) {
        stats.averageStayValue = stats.totalSpent / stats.totalStays;
        
        // Find most common room category
        const categoryCount: { [key: string]: number } = {};
        reservations.forEach((res: any) => {
          if (res.room?.category) {
            categoryCount[res.room.category] = (categoryCount[res.room.category] || 0) + 1;
          }
        });
        
        const categories = Object.keys(categoryCount);
        if (categories.length > 0) {
          stats.favoriteRoomCategory = categories.reduce((a: string, b: string) => 
          categoryCount[a] > categoryCount[b] ? a : b
        );
        }
      }

      return {
        guest,
        reservations,
        stats
      };
    } catch (error) {
      throw new DatabaseError(`Failed to get guest history: ${error}`);
    }
  }
}