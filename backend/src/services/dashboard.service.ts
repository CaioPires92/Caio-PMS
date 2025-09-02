import prisma from '../prisma';
import { DashboardStats } from '../types';

export class DashboardService {
  static async getDashboardOverview(hotelId: string): Promise<DashboardStats> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get total rooms
    const totalRooms = await prisma.room.count({
      where: { hotelId, active: true }
    });

    // Get rooms with current status
    const roomsWithReservations = await prisma.room.findMany({
      where: { hotelId, active: true },
      include: {
        reservations: {
          where: {
            status: {
              in: ['CONFIRMED', 'CHECKED_IN']
            },
            checkInDate: { lte: new Date() },
            checkOutDate: { gte: new Date() }
          }
        },
        roomBlocks: {
          where: {
            startDate: { lte: new Date() },
            endDate: { gte: new Date() }
          }
        }
      }
    });

    let occupiedRooms = 0;
    let blockedRooms = 0;
    let cleaningRooms = 0;

    roomsWithReservations.forEach(room => {
      if (room.roomBlocks.length > 0) {
        blockedRooms++;
      } else if (room.reservations.some(res => res.status === 'CHECKED_IN')) {
        occupiedRooms++;
      }
    });

    // Check for rooms that need cleaning (recent checkouts)
    const recentCheckouts = await prisma.reservation.count({
      where: {
        room: { hotelId },
        status: 'CHECKED_OUT',
        checkedOutAt: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    cleaningRooms = recentCheckouts;

    const availableRooms = totalRooms - occupiedRooms - blockedRooms - cleaningRooms;

    // Today's arrivals
    const todayArrivals = await prisma.reservation.count({
      where: {
        room: { hotelId },
        status: 'CONFIRMED',
        checkInDate: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    // Today's departures
    const todayDepartures = await prisma.reservation.count({
      where: {
        room: { hotelId },
        status: 'CHECKED_IN',
        checkOutDate: {
          gte: today,
          lt: tomorrow
        }
      }
    });

    // Calculate occupancy rate
    const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;

    // Calculate today's revenue
    const todayRevenue = await prisma.reservation.aggregate({
      where: {
        room: { hotelId },
        status: 'CHECKED_IN',
        checkedInAt: {
          gte: today,
          lt: tomorrow
        }
      },
      _sum: {
        totalAmount: true
      }
    });

    return {
      totalRooms,
      availableRooms: Math.max(0, availableRooms),
      occupiedRooms,
      cleaningRooms,
      blockedRooms,
      todayArrivals,
      todayDepartures,
      occupancyRate: Math.round(occupancyRate * 100) / 100,
      revenue: Number(todayRevenue._sum.totalAmount || 0)
    };
  }

  static async getRoomStatusGrid(hotelId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const rooms = await prisma.room.findMany({
      where: { hotelId, active: true },
      include: {
        reservations: {
          where: {
            OR: [
              // Current occupant
              {
                status: 'CHECKED_IN',
                checkInDate: { lte: new Date() },
                checkOutDate: { gte: new Date() }
              },
              // Today's arrival
              {
                status: 'CONFIRMED',
                checkInDate: {
                  gte: today,
                  lt: tomorrow
                }
              },
              // Recent checkout
              {
                status: 'CHECKED_OUT',
                checkedOutAt: {
                  gte: today,
                  lt: tomorrow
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
          },
          orderBy: {
            checkInDate: 'desc'
          },
          take: 1
        },
        roomBlocks: {
          where: {
            startDate: { lte: new Date() },
            endDate: { gte: new Date() }
          },
          take: 1
        }
      },
      orderBy: [
        { category: 'asc' },
        { number: 'asc' }
      ]
    });

    return rooms.map(room => {
      let status = 'AVAILABLE';
      let guest = null;
      let reservation = null;

      if (room.roomBlocks.length > 0) {
        status = 'BLOCKED';
      } else if (room.reservations.length > 0) {
        const res = room.reservations[0];
        reservation = res;
        guest = res.guest;

        if (res.status === 'CHECKED_IN') {
          status = 'OCCUPIED';
        } else if (res.status === 'CONFIRMED') {
          status = 'RESERVED';
        } else if (res.status === 'CHECKED_OUT') {
          status = 'CLEANING';
        }
      }

      return {
        ...room,
        status,
        currentGuest: guest,
        currentReservation: reservation
      };
    });
  }

  static async getDailyStats(hotelId: string, date: Date) {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    // Arrivals
    const arrivals = await prisma.reservation.findMany({
      where: {
        room: { hotelId },
        checkInDate: {
          gte: startOfDay,
          lte: endOfDay
        }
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
            number: true
          }
        }
      }
    });

    // Departures
    const departures = await prisma.reservation.findMany({
      where: {
        room: { hotelId },
        checkOutDate: {
          gte: startOfDay,
          lte: endOfDay
        }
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
            number: true
          }
        }
      }
    });

    // Check-ins
    const checkIns = await prisma.reservation.findMany({
      where: {
        room: { hotelId },
        status: 'CHECKED_IN',
        checkedInAt: {
          gte: startOfDay,
          lte: endOfDay
        }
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
            number: true
          }
        }
      }
    });

    // Check-outs
    const checkOuts = await prisma.reservation.findMany({
      where: {
        room: { hotelId },
        status: 'CHECKED_OUT',
        checkedOutAt: {
          gte: startOfDay,
          lte: endOfDay
        }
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
            number: true
          }
        }
      }
    });

    // Revenue
    const revenue = await prisma.reservation.aggregate({
      where: {
        room: { hotelId },
        status: 'CHECKED_IN',
        checkedInAt: {
          gte: startOfDay,
          lte: endOfDay
        }
      },
      _sum: {
        totalAmount: true
      }
    });

    return {
      date,
      arrivals,
      departures,
      checkIns,
      checkOuts,
      revenue: Number(revenue._sum.totalAmount || 0),
      summary: {
        totalArrivals: arrivals.length,
        totalDepartures: departures.length,
        totalCheckIns: checkIns.length,
        totalCheckOuts: checkOuts.length,
        totalRevenue: Number(revenue._sum.totalAmount || 0)
      }
    };
  }

  static async getOccupancyTrend(hotelId: string, days = 30) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const totalRooms = await prisma.room.count({
      where: { hotelId, active: true }
    });

    const occupancyData = [];
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dayStart = new Date(d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);

      const occupiedRooms = await prisma.reservation.count({
        where: {
          room: { hotelId },
          status: 'CHECKED_IN',
          checkInDate: { lte: dayEnd },
          checkOutDate: { gte: dayStart }
        }
      });

      const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;

      occupancyData.push({
        date: new Date(d),
        occupiedRooms,
        totalRooms,
        occupancyRate: Math.round(occupancyRate * 100) / 100
      });
    }

    return occupancyData;
  }
}