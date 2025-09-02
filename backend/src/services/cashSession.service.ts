import prisma from '../prisma';

export class CashSessionService {
  // Get current open session for user
  static async getCurrentSession(userId: string) {
    const session = await prisma.cashSession.findFirst({
      where: { 
        userId, 
        closedAt: null 
      },
      include: {
        transactions: {
          where: {
            paymentMethod: { name: 'Dinheiro' } // Cash payments only
          },
          include: {
            folio: {
              include: {
                reservation: {
                  include: {
                    guest: { select: { fullName: true } },
                    room: { select: { number: true } }
                  }
                }
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!session) {
      throw new Error('No open cash session found');
    }

    // Calculate current cash total
    const cashTotal = session.transactions.reduce(
      (total, transaction) => total + Math.abs(Number(transaction.amount)), 
      Number(session.openingAmount)
    );

    return {
      ...session,
      currentCashTotal: cashTotal,
      transactionCount: session.transactions.length
    };
  }

  // Open new cash session
  static async openSession(userId: string, openingAmount: number, notes?: string) {
    // Check if user already has an open session
    const existingSession = await prisma.cashSession.findFirst({
      where: { 
        userId, 
        closedAt: null 
      }
    });

    if (existingSession) {
      throw new Error('User already has an open cash session');
    }

    if (openingAmount < 0) {
      throw new Error('Opening amount cannot be negative');
    }

    return prisma.cashSession.create({
      data: {
        userId,
        openingAmount,
        notes: notes || 'Cash session opened'
      }
    });
  }

  // Close current session
  static async closeSession(userId: string, closingAmount: number, notes?: string) {
    const session = await prisma.cashSession.findFirst({
      where: { 
        userId, 
        closedAt: null 
      },
      include: {
        transactions: {
          where: {
            paymentMethod: { name: 'Dinheiro' }
          }
        }
      }
    });

    if (!session) {
      throw new Error('No open cash session found');
    }

    if (closingAmount < 0) {
      throw new Error('Closing amount cannot be negative');
    }

    // Calculate expected cash amount
    const expectedAmount = session.transactions.reduce(
      (total, transaction) => total + Math.abs(Number(transaction.amount)), 
      Number(session.openingAmount)
    );

    const difference = closingAmount - expectedAmount;

    return prisma.cashSession.update({
      where: { id: session.id },
      data: {
        closingAmount,
        closedAt: new Date(),
        notes: notes ? `${session.notes || ''} | Closed: ${notes}` : session.notes
      },
      include: {
        transactions: {
          include: {
            folio: {
              include: {
                reservation: {
                  include: {
                    guest: { select: { fullName: true } },
                    room: { select: { number: true } }
                  }
                }
              }
            }
          }
        }
      }
    });
  }

  // Get session summary with all transactions
  static async getSessionSummary(sessionId: string, userId: string) {
    const session = await prisma.cashSession.findFirst({
      where: { 
        id: sessionId,
        userId // Ensure user can only see their own sessions
      },
      include: {
        user: { select: { fullName: true } },
        transactions: {
          where: {
            paymentMethod: { name: 'Dinheiro' }
          },
          include: {
            folio: {
              include: {
                reservation: {
                  include: {
                    guest: { select: { fullName: true } },
                    room: { select: { number: true } }
                  }
                }
              }
            },
            paymentMethod: true
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!session) {
      throw new Error('Cash session not found');
    }

    // Calculate totals
    const openingAmount = Number(session.openingAmount);
    const totalCashReceived = session.transactions.reduce(
      (total, transaction) => total + Math.abs(Number(transaction.amount)), 
      0
    );
    const expectedCashAmount = openingAmount + totalCashReceived;
    const closingAmount = session.closingAmount ? Number(session.closingAmount) : null;
    const difference = closingAmount !== null ? closingAmount - expectedCashAmount : null;

    return {
      session: {
        id: session.id,
        openedAt: session.openedAt,
        closedAt: session.closedAt,
        openingAmount,
        closingAmount,
        notes: session.notes,
        user: session.user
      },
      transactions: session.transactions.map(transaction => ({
        id: transaction.id,
        amount: Math.abs(Number(transaction.amount)),
        description: transaction.description,
        createdAt: transaction.createdAt,
        guest: transaction.folio.reservation.guest.fullName,
        room: transaction.folio.reservation.room.number,
        folioNumber: transaction.folio.folioNumber
      })),
      summary: {
        openingAmount,
        totalCashReceived,
        expectedCashAmount,
        closingAmount,
        difference,
        transactionCount: session.transactions.length,
        status: session.closedAt ? 'CLOSED' : 'OPEN'
      }
    };
  }

  // Get all sessions for user with pagination
  static async getUserSessions(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [sessions, total] = await Promise.all([
      prisma.cashSession.findMany({
        where: { userId },
        include: {
          transactions: {
            where: {
              paymentMethod: { name: 'Dinheiro' }
            }
          }
        },
        orderBy: { openedAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.cashSession.count({ where: { userId } })
    ]);

    const sessionsWithSummary = sessions.map(session => {
      const totalCashReceived = session.transactions.reduce(
        (total, transaction) => total + Math.abs(Number(transaction.amount)), 
        0
      );
      const expectedAmount = Number(session.openingAmount) + totalCashReceived;
      const closingAmount = session.closingAmount ? Number(session.closingAmount) : null;
      const difference = closingAmount !== null ? closingAmount - expectedAmount : null;

      return {
        id: session.id,
        openedAt: session.openedAt,
        closedAt: session.closedAt,
        openingAmount: Number(session.openingAmount),
        closingAmount,
        transactionCount: session.transactions.length,
        totalCashReceived,
        expectedAmount,
        difference,
        status: session.closedAt ? 'CLOSED' : 'OPEN'
      };
    });

    return {
      sessions: sessionsWithSummary,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }
}