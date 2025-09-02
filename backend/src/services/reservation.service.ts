import prisma from '../prisma';
import { CreateReservationData } from '../types';

export class ReservationService {
  static async getAllReservations(
    hotelId: string, 
    status?: string, 
    startDate?: Date, 
    endDate?: Date,
    limit = 50,
    offset = 0
  ) {
    const whereClause: any = {
      room: {
        hotelId
      }
    };

    if (status) {
      whereClause.status = status;
    }

    if (startDate && endDate) {
      whereClause.OR = [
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

    const reservations = await prisma.reservation.findMany({
      where: whereClause,
      include: {
        guest: {
          select: {
            fullName: true,
            email: true,
            phone: true,
            cpf: true
          }
        },
        room: {
          select: {
            number: true,
            category: true
          }
        },
        ratePlan: {
          select: {
            name: true,
            baseRate: true
          }
        }
      },
      orderBy: {
        checkInDate: 'desc'
      },
      take: limit,
      skip: offset
    });

    const total = await prisma.reservation.count({ where: whereClause });

    return {
      reservations,
      total,
      hasMore: offset + limit < total
    };
  }

  static async getReservationById(id: string, hotelId: string) {
    const reservation = await prisma.reservation.findFirst({
      where: { 
        id,
        room: {
          hotelId
        }
      },
      include: {
        guest: true,
        room: true,
        ratePlan: true,
        folios: {
          include: {
            transactions: {
              include: {
                product: true,
                paymentMethod: true,
                user: {
                  select: {
                    fullName: true
                  }
                }
              },
              orderBy: {
                transactionDate: 'desc'
              }
            }
          }
        }
      }
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    return reservation;
  }

  static async createReservation(data: CreateReservationData, hotelId: string) {
    // Validate guest exists
    const guest = await prisma.guest.findUnique({
      where: { id: data.guestId }
    });

    if (!guest) {
      throw new Error('Guest not found');
    }

    // Validate room exists and belongs to hotel
    const room = await prisma.room.findFirst({
      where: { 
        id: data.roomId,
        hotelId,
        active: true
      }
    });

    if (!room) {
      throw new Error('Room not found');
    }

    // Check room availability
    const conflictingReservation = await prisma.reservation.findFirst({
      where: {
        roomId: data.roomId,
        status: {
          in: ['CONFIRMED', 'CHECKED_IN']
        },
        OR: [
          {
            checkInDate: {
              lt: data.checkOutDate
            },
            checkOutDate: {
              gt: data.checkInDate
            }
          }
        ]
      }
    });

    if (conflictingReservation) {
      throw new Error('Room is not available for the selected dates');
    }

    // Generate confirmation code
    const confirmationCode = await this.generateConfirmationCode();

    // Create reservation
    const reservation = await prisma.reservation.create({
      data: {
        confirmationCode,
        guestId: data.guestId,
        roomId: data.roomId,
        ratePlanId: data.ratePlanId,
        checkInDate: data.checkInDate,
        checkOutDate: data.checkOutDate,
        adultsCount: data.adultsCount,
        childrenCount: data.childrenCount,
        totalAmount: data.totalAmount,
        salesChannel: data.salesChannel as any,
        vehiclePlate: data.vehiclePlate,
        observations: data.observations
      },
      include: {
        guest: {
          select: {
            fullName: true,
            email: true,
            phone: true
          }
        },
        room: {
          select: {
            number: true,
            category: true
          }
        },
        ratePlan: {
          select: {
            name: true
          }
        }
      }
    });

    return reservation;
  }

  static async updateReservation(id: string, data: Partial<CreateReservationData>, hotelId: string) {
    const reservation = await prisma.reservation.findFirst({
      where: { 
        id,
        room: {
          hotelId
        }
      }
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    // If updating dates or room, check availability
    if (data.checkInDate || data.checkOutDate || data.roomId) {
      const checkInDate = data.checkInDate || reservation.checkInDate;
      const checkOutDate = data.checkOutDate || reservation.checkOutDate;
      const roomId = data.roomId || reservation.roomId;

      const conflictingReservation = await prisma.reservation.findFirst({
        where: {
          roomId,
          id: { not: id },
          status: {
            in: ['CONFIRMED', 'CHECKED_IN']
          },
          OR: [
            {
              checkInDate: {
                lt: checkOutDate
              },
              checkOutDate: {
                gt: checkInDate
              }
            }
          ]
        }
      });

      if (conflictingReservation) {
        throw new Error('Room is not available for the selected dates');
      }
    }

    return await prisma.reservation.update({
      where: { id },
      data: {
        ...data,
        salesChannel: data.salesChannel as any
      },
      include: {
        guest: {
          select: {
            fullName: true,
            email: true,
            phone: true
          }
        },
        room: {
          select: {
            number: true,
            category: true
          }
        },
        ratePlan: {
          select: {
            name: true
          }
        }
      }
    });
  }

  static async cancelReservation(id: string, hotelId: string) {
    const reservation = await prisma.reservation.findFirst({
      where: { 
        id,
        room: {
          hotelId
        }
      }
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    if (reservation.status === 'CHECKED_IN') {
      throw new Error('Cannot cancel a checked-in reservation');
    }

    return await prisma.reservation.update({
      where: { id },
      data: { status: 'CANCELLED' }
    });
  }

  static async checkIn(id: string, hotelId: string, userId: string) {
    const reservation = await prisma.reservation.findFirst({
      where: { 
        id,
        room: {
          hotelId
        }
      }
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    if (reservation.status !== 'CONFIRMED') {
      throw new Error('Reservation cannot be checked in');
    }

    // Update reservation status
    const updatedReservation = await prisma.reservation.update({
      where: { id },
      data: { 
        status: 'CHECKED_IN',
        checkedInAt: new Date()
      }
    });

    // Create folio
    const folioNumber = await this.generateFolioNumber();
    const folio = await prisma.folio.create({
      data: {
        reservationId: id,
        folioNumber,
        status: 'OPEN'
      }
    });

    // Add room charge to folio
    await prisma.folioTransaction.create({
      data: {
        folioId: folio.id,
        type: 'CHARGE',
        amount: reservation.totalAmount,
        quantity: 1,
        description: `Room charge - ${reservation.checkInDate.toDateString()} to ${reservation.checkOutDate.toDateString()}`,
        createdBy: userId
      }
    });

    return { reservation: updatedReservation, folio };
  }

  static async checkOut(id: string, hotelId: string) {
    const reservation = await prisma.reservation.findFirst({
      where: { 
        id,
        room: {
          hotelId
        }
      },
      include: {
        folios: true
      }
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    if (reservation.status !== 'CHECKED_IN') {
      throw new Error('Reservation is not checked in');
    }

    // Check if folio is balanced
    const folio = reservation.folios[0];
    if (folio && Number(folio.balance) > 0) {
      throw new Error('Folio has outstanding balance. Please complete payment before checkout.');
    }

    // Update reservation status
    const updatedReservation = await prisma.reservation.update({
      where: { id },
      data: { 
        status: 'CHECKED_OUT',
        checkedOutAt: new Date()
      }
    });

    // Close folio
    if (folio) {
      await prisma.folio.update({
        where: { id: folio.id },
        data: { status: 'CLOSED' }
      });
    }

    return updatedReservation;
  }

  static async getOccupancyCalendar(hotelId: string, startDate: Date, endDate: Date) {
    const reservations = await prisma.reservation.findMany({
      where: {
        room: {
          hotelId
        },
        status: {
          in: ['CONFIRMED', 'CHECKED_IN', 'CHECKED_OUT']
        },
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
            fullName: true,
            phone: true
          }
        },
        room: {
          select: {
            number: true,
            category: true
          }
        }
      },
      orderBy: {
        checkInDate: 'asc'
      }
    });

    return reservations;
  }

  private static async generateConfirmationCode(): Promise<string> {
    let code: string;
    let isUnique = false;

    do {
      // Generate a 6-character alphanumeric code
      code = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      const existing = await prisma.reservation.findUnique({
        where: { confirmationCode: code }
      });
      
      isUnique = !existing;
    } while (!isUnique);

    return code;
  }

  private static async generateFolioNumber(): Promise<string> {
    let number: string;
    let isUnique = false;

    do {
      // Generate folio number with current date + random digits
      const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const random = Math.floor(1000 + Math.random() * 9000);
      number = `F${date}${random}`;
      
      const existing = await prisma.folio.findUnique({
        where: { folioNumber: number }
      });
      
      isUnique = !existing;
    } while (!isUnique);

    return number;
  }
}