import prisma from '../prisma';
import { CreateGuestData } from '../types';

export class GuestService {
  static async getAllGuests(hotelId: string, search?: string, limit = 50, offset = 0) {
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

    const total = await prisma.guest.count({ where: whereClause });

    return {
      guests,
      total,
      hasMore: offset + limit < total
    };
  }

  static async getGuestById(id: string) {
    const guest = await prisma.guest.findUnique({
      where: { id },
      include: {
        company: true,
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
      throw new Error('Guest not found');
    }

    return guest;
  }

  static async createGuest(data: CreateGuestData) {
    // Check if CPF already exists (if provided)
    if (data.cpf) {
      const existingGuest = await prisma.guest.findUnique({
        where: { cpf: data.cpf }
      });

      if (existingGuest) {
        throw new Error('Guest with this CPF already exists');
      }
    }

    // Check if email already exists (if provided)
    if (data.email) {
      const existingGuest = await prisma.guest.findFirst({
        where: { email: data.email }
      });

      if (existingGuest) {
        throw new Error('Guest with this email already exists');
      }
    }

    return await prisma.guest.create({
      data: {
        fullName: data.fullName,
        email: data.email,
        cpf: data.cpf,
        rg: data.rg,
        passport: data.passport,
        birthDate: data.birthDate,
        gender: data.gender as any,
        phone: data.phone,
        address: data.address,
        companyId: data.companyId,
        preferences: data.preferences,
        notes: data.notes
      },
      include: {
        company: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
  }

  static async updateGuest(id: string, data: Partial<CreateGuestData>) {
    const guest = await prisma.guest.findUnique({
      where: { id }
    });

    if (!guest) {
      throw new Error('Guest not found');
    }

    // Check if CPF already exists for another guest (if updating CPF)
    if (data.cpf && data.cpf !== guest.cpf) {
      const existingGuest = await prisma.guest.findUnique({
        where: { cpf: data.cpf }
      });

      if (existingGuest) {
        throw new Error('Guest with this CPF already exists');
      }
    }

    // Check if email already exists for another guest (if updating email)
    if (data.email && data.email !== guest.email) {
      const existingGuest = await prisma.guest.findFirst({
        where: { 
          email: data.email,
          id: { not: id }
        }
      });

      if (existingGuest) {
        throw new Error('Guest with this email already exists');
      }
    }

    return await prisma.guest.update({
      where: { id },
      data: {
        ...data,
        gender: data.gender as any
      },
      include: {
        company: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
  }

  static async deleteGuest(id: string) {
    // Check for active reservations
    const activeReservations = await prisma.reservation.count({
      where: {
        guestId: id,
        status: {
          in: ['CONFIRMED', 'CHECKED_IN']
        }
      }
    });

    if (activeReservations > 0) {
      throw new Error('Cannot delete guest with active reservations');
    }

    return await prisma.guest.delete({
      where: { id }
    });
  }

  static async getGuestHistory(id: string) {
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
      throw new Error('Guest not found');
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
      totalSpent: reservations.reduce((sum, res) => sum + Number(res.totalAmount), 0),
      averageStayValue: 0,
      lastStayDate: reservations[0]?.checkInDate || null,
      favoriteRoomCategory: null as string | null
    };

    if (stats.totalStays > 0) {
      stats.averageStayValue = stats.totalSpent / stats.totalStays;
      
      // Find most common room category
      const categoryCount: { [key: string]: number } = {};
      reservations.forEach(res => {
        if (res.room?.category) {
          categoryCount[res.room.category] = (categoryCount[res.room.category] || 0) + 1;
        }
      });
      
      const categories = Object.keys(categoryCount);
      if (categories.length > 0) {
        stats.favoriteRoomCategory = categories.reduce((a, b) => 
          categoryCount[a] > categoryCount[b] ? a : b
        );
      }
    }

    return {
      guest,
      reservations,
      stats
    };
  }

  static async searchGuests(query: string, limit = 10) {
    return await prisma.guest.findMany({
      where: {
        OR: [
          { fullName: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
          { cpf: { contains: query } },
          { phone: { contains: query } }
        ]
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        cpf: true,
        company: {
          select: {
            name: true
          }
        }
      },
      orderBy: {
        fullName: 'asc'
      },
      take: limit
    });
  }
}