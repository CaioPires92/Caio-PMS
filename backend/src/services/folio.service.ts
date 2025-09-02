import prisma from '../prisma';
import { FolioStatus, TransactionType } from '@prisma/client';

interface AddChargeParams {
  folioId: string;
  productId?: string;
  quantity: number;
  amount: number;
  description: string;
  userId: string;
  hotelId: string;
}

interface AddPaymentParams {
  folioId: string;
  amount: number;
  paymentMethodId: string;
  description?: string;
  cashSessionId?: string;
  userId: string;
  hotelId: string;
}

interface TransferChargesParams {
  fromFolioId: string;
  toFolioId: string;
  transactionIds: string[];
  userId: string;
  hotelId: string;
}

export class FolioService {
  // Get or create folio for reservation
  static async getFolioByReservation(reservationId: string, hotelId: string) {
    // First check if reservation exists and belongs to hotel
    const reservation = await prisma.reservation.findFirst({
      where: {
        id: reservationId,
        room: { hotelId }
      },
      include: {
        guest: { select: { fullName: true, email: true } },
        room: { select: { number: true, category: true } }
      }
    });

    if (!reservation) {
      throw new Error('Reservation not found');
    }

    // Get or create folio
    let folio = await prisma.folio.findFirst({
      where: { reservationId },
      include: {
        transactions: {
          include: {
            product: true,
            paymentMethod: true
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!folio) {
      // Generate folio number
      const folioNumber = await this.generateFolioNumber();
      
      folio = await prisma.folio.create({
        data: {
          reservationId,
          folioNumber,
          status: 'OPEN',
          balance: 0
        },
        include: {
          transactions: {
            include: {
              product: true,
              paymentMethod: true
            }
          }
        }
      });

      // Add room charges automatically
      await this.addRoomCharges(folio.id, reservation, hotelId);
    }

    // Recalculate balance
    await this.updateFolioBalance(folio.id);

    // Return updated folio with reservation details
    return {
      ...folio,
      reservation: {
        confirmationCode: reservation.confirmationCode,
        checkInDate: reservation.checkInDate,
        checkOutDate: reservation.checkOutDate,
        guest: reservation.guest,
        room: reservation.room
      }
    };
  }

  // Add charge to folio
  static async addCharge(params: AddChargeParams) {
    const { folioId, productId, quantity, amount, description, userId, hotelId } = params;

    // Verify folio exists and is open
    const folio = await this.verifyFolioAccess(folioId, hotelId);
    if (folio.status !== 'OPEN') {
      throw new Error('Cannot add charges to closed folio');
    }

    // If product specified, get product details
    let product = null;
    let finalAmount = amount;
    if (productId) {
      product = await prisma.product.findFirst({
        where: { id: productId, hotelId }
      });
      if (!product) {
        throw new Error('Product not found');
      }
      finalAmount = Number(product.price) * quantity;
    }

    // Create transaction
    const transaction = await prisma.folioTransaction.create({
      data: {
        folioId,
        productId,
        type: 'CHARGE',
        amount: finalAmount,
        quantity,
        description: description || product?.name || 'Manual charge',
        createdBy: userId
      },
      include: {
        product: true,
        user: { select: { fullName: true } }
      }
    });

    // Update folio balance
    await this.updateFolioBalance(folioId);

    return transaction;
  }

  // Add payment to folio
  static async addPayment(params: AddPaymentParams) {
    const { folioId, amount, paymentMethodId, description, cashSessionId, userId, hotelId } = params;

    if (amount <= 0) {
      throw new Error('Payment amount must be positive');
    }

    // Verify folio exists
    const folio = await this.verifyFolioAccess(folioId, hotelId);

    // Verify payment method exists
    const paymentMethod = await prisma.paymentMethod.findUnique({
      where: { id: paymentMethodId }
    });
    if (!paymentMethod) {
      throw new Error('Payment method not found');
    }

    // Create payment transaction
    const transaction = await prisma.folioTransaction.create({
      data: {
        folioId,
        paymentMethodId,
        cashSessionId,
        type: 'PAYMENT',
        amount: -amount, // Negative for payment
        quantity: 1,
        description: description || `Payment via ${paymentMethod.name}`,
        createdBy: userId
      },
      include: {
        paymentMethod: true,
        user: { select: { fullName: true } }
      }
    });

    // Update folio balance
    await this.updateFolioBalance(folioId);

    return transaction;
  }

  // Get folio transactions
  static async getFolioTransactions(folioId: string, hotelId: string) {
    // Verify folio access
    await this.verifyFolioAccess(folioId, hotelId);

    return prisma.folioTransaction.findMany({
      where: { folioId },
      include: {
        product: true,
        paymentMethod: true,
        user: { select: { fullName: true } }
      },
      orderBy: { createdAt: 'asc' }
    });
  }

  // Close folio
  static async closeFolio(folioId: string, hotelId: string) {
    const folio = await this.verifyFolioAccess(folioId, hotelId);

    if (folio.status === 'CLOSED') {
      throw new Error('Folio is already closed');
    }

    // Update balance first
    await this.updateFolioBalance(folioId);

    // Get updated folio
    const updatedFolio = await prisma.folio.findUnique({
      where: { id: folioId }
    });

    if (updatedFolio && Number(updatedFolio.balance) > 0.01) { // Allow small rounding differences
      throw new Error('Cannot close folio with outstanding balance');
    }

    return prisma.folio.update({
      where: { id: folioId },
      data: { status: 'CLOSED' },
      include: {
        transactions: {
          include: {
            product: true,
            paymentMethod: true
          }
        }
      }
    });
  }

  // Transfer charges between folios
  static async transferCharges(params: TransferChargesParams) {
    const { fromFolioId, toFolioId, transactionIds, userId, hotelId } = params;

    // Verify both folios exist and belong to hotel
    const fromFolio = await this.verifyFolioAccess(fromFolioId, hotelId);
    const toFolio = await this.verifyFolioAccess(toFolioId, hotelId);

    if (fromFolio.status !== 'OPEN' || toFolio.status !== 'OPEN') {
      throw new Error('Both folios must be open for transfers');
    }

    // Get transactions to transfer
    const transactions = await prisma.folioTransaction.findMany({
      where: {
        id: { in: transactionIds },
        folioId: fromFolioId,
        type: 'CHARGE'
      }
    });

    if (transactions.length !== transactionIds.length) {
      throw new Error('Some transactions not found or not transferable');
    }

    const totalAmount = transactions.reduce((sum, t) => sum + Number(t.amount), 0);

    // Create transfer transactions
    await prisma.$transaction(async (tx) => {
      // Create reversal entries in from folio
      for (const transaction of transactions) {
        await tx.folioTransaction.create({
          data: {
            folioId: fromFolioId,
            type: 'TRANSFER',
            amount: -Number(transaction.amount),
            quantity: 1,
            description: `Transfer to folio ${toFolio.folioNumber}`,
            createdBy: userId
          }
        });

        // Create new charges in to folio
        await tx.folioTransaction.create({
          data: {
            folioId: toFolioId,
            productId: transaction.productId,
            type: 'TRANSFER',
            amount: Number(transaction.amount),
            quantity: transaction.quantity,
            description: `Transfer from folio ${fromFolio.folioNumber}: ${transaction.description}`,
            createdBy: userId
          }
        });
      }
    });

    // Update both folio balances
    await Promise.all([
      this.updateFolioBalance(fromFolioId),
      this.updateFolioBalance(toFolioId)
    ]);

    return { transferredAmount: totalAmount, transactionCount: transactions.length };
  }

  // Generate folio statement
  static async generateFolioStatement(folioId: string, hotelId: string) {
    const folio = await prisma.folio.findFirst({
      where: { 
        id: folioId,
        reservation: { room: { hotelId } }
      },
      include: {
        reservation: {
          include: {
            guest: true,
            room: { include: { hotel: true } }
          }
        },
        transactions: {
          include: {
            product: true,
            paymentMethod: true,
            user: { select: { fullName: true } }
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!folio) {
      throw new Error('Folio not found');
    }

    // Group transactions by type
    const charges = folio.transactions.filter(t => ['CHARGE', 'TRANSFER'].includes(t.type) && Number(t.amount) > 0);
    const payments = folio.transactions.filter(t => ['PAYMENT', 'TRANSFER'].includes(t.type) && Number(t.amount) < 0);
    
    const totalCharges = charges.reduce((sum, t) => sum + Number(t.amount), 0);
    const totalPayments = Math.abs(payments.reduce((sum, t) => sum + Number(t.amount), 0));
    const balance = totalCharges - totalPayments;

    return {
      folio: {
        folioNumber: folio.folioNumber,
        status: folio.status,
        balance
      },
      guest: folio.reservation.guest,
      room: folio.reservation.room,
      reservation: {
        confirmationCode: folio.reservation.confirmationCode,
        checkInDate: folio.reservation.checkInDate,
        checkOutDate: folio.reservation.checkOutDate
      },
      charges,
      payments,
      summary: {
        totalCharges,
        totalPayments,
        balance
      }
    };
  }

  // Get products for charging
  static async getProducts(hotelId: string, category?: string) {
    const where: any = { hotelId, active: true };
    if (category) {
      where.category = category;
    }

    return prisma.product.findMany({
      where,
      orderBy: [{ category: 'asc' }, { name: 'asc' }]
    });
  }

  // Get payment methods
  static async getPaymentMethods() {
    return prisma.paymentMethod.findMany({
      where: { active: true },
      orderBy: { name: 'asc' }
    });
  }

  // Private helper methods
  private static async verifyFolioAccess(folioId: string, hotelId: string) {
    const folio = await prisma.folio.findFirst({
      where: {
        id: folioId,
        reservation: { room: { hotelId } }
      }
    });

    if (!folio) {
      throw new Error('Folio not found');
    }

    return folio;
  }

  private static async updateFolioBalance(folioId: string) {
    const result = await prisma.folioTransaction.aggregate({
      where: { folioId },
      _sum: { amount: true }
    });

    const balance = Number(result._sum.amount || 0);

    return prisma.folio.update({
      where: { id: folioId },
      data: { balance }
    });
  }

  private static async generateFolioNumber(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear().toString().slice(-2);
    const month = (today.getMonth() + 1).toString().padStart(2, '0');
    
    // Get count of folios created today
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(today);
    endOfDay.setHours(23, 59, 59, 999);

    const count = await prisma.folio.count({
      where: {
        createdAt: {
          gte: startOfDay,
          lte: endOfDay
        }
      }
    });

    const sequence = (count + 1).toString().padStart(4, '0');
    return `F${year}${month}${sequence}`;
  }

  private static async addRoomCharges(folioId: string, reservation: any, hotelId: string) {
    // Calculate number of nights
    const checkIn = new Date(reservation.checkInDate);
    const checkOut = new Date(reservation.checkOutDate);
    const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    
    if (nights > 0) {
      // Add room charge
      const roomChargePerNight = Number(reservation.totalAmount) / nights;
      
      await prisma.folioTransaction.create({
        data: {
          folioId,
          type: 'CHARGE',
          amount: Number(reservation.totalAmount),
          quantity: nights,
          description: `Room ${reservation.room.number} - ${nights} night(s)`,
          createdBy: 'system' // System-generated charge
        }
      });
    }
  }
}