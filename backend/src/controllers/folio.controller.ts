import { Response } from 'express';
import { FolioService } from '../services/folio.service';
import { responseUtil } from '../utils/response.util';
import { AuthenticatedRequest } from '../types';

export class FolioController {
  // Get folio for a reservation
  static async getFolio(req: AuthenticatedRequest, res: Response) {
    try {
      const { reservationId } = req.params;
      const hotelId = req.user!.hotelId;
      
      const folio = await FolioService.getFolioByReservation(reservationId, hotelId);
      
      responseUtil.success(res, folio);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  // Add charge to folio
  static async addCharge(req: AuthenticatedRequest, res: Response) {
    try {
      const { folioId } = req.params;
      const { productId, quantity = 1, amount, description } = req.body;
      const hotelId = req.user!.hotelId;
      const userId = req.user!.userId;

      const transaction = await FolioService.addCharge({
        folioId,
        productId,
        quantity,
        amount,
        description,
        userId,
        hotelId
      });

      responseUtil.success(res, transaction, 'Charge added successfully', 201);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  // Add payment to folio
  static async addPayment(req: AuthenticatedRequest, res: Response) {
    try {
      const { folioId } = req.params;
      const { amount, paymentMethodId, description, cashSessionId } = req.body;
      const hotelId = req.user!.hotelId;
      const userId = req.user!.userId;

      const transaction = await FolioService.addPayment({
        folioId,
        amount,
        paymentMethodId,
        description,
        cashSessionId,
        userId,
        hotelId
      });

      responseUtil.success(res, transaction, 'Payment added successfully', 201);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  // Get folio transactions
  static async getFolioTransactions(req: AuthenticatedRequest, res: Response) {
    try {
      const { folioId } = req.params;
      const hotelId = req.user!.hotelId;

      const transactions = await FolioService.getFolioTransactions(folioId, hotelId);

      responseUtil.success(res, transactions);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  // Close folio (mark as closed)
  static async closeFolio(req: AuthenticatedRequest, res: Response) {
    try {
      const { folioId } = req.params;
      const hotelId = req.user!.hotelId;

      const folio = await FolioService.closeFolio(folioId, hotelId);

      responseUtil.success(res, folio, 'Folio closed successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  // Transfer charges between folios
  static async transferCharges(req: AuthenticatedRequest, res: Response) {
    try {
      const { fromFolioId, toFolioId, transactionIds } = req.body;
      const hotelId = req.user!.hotelId;
      const userId = req.user!.userId;

      const result = await FolioService.transferCharges({
        fromFolioId,
        toFolioId,
        transactionIds,
        userId,
        hotelId
      });

      responseUtil.success(res, result, 'Charges transferred successfully');
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 400);
    }
  }

  // Generate folio statement/invoice
  static async generateStatement(req: AuthenticatedRequest, res: Response) {
    try {
      const { folioId } = req.params;
      const hotelId = req.user!.hotelId;

      const statement = await FolioService.generateFolioStatement(folioId, hotelId);

      responseUtil.success(res, statement);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error', 404);
    }
  }

  // Get all products (for charging)
  static async getProducts(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { category } = req.query;

      const products = await FolioService.getProducts(hotelId, category as string);

      responseUtil.success(res, products);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }

  // Get payment methods
  static async getPaymentMethods(req: AuthenticatedRequest, res: Response) {
    try {
      const paymentMethods = await FolioService.getPaymentMethods();

      responseUtil.success(res, paymentMethods);
    } catch (error) {
      responseUtil.error(res, error instanceof Error ? error.message : 'Unknown error');
    }
  }
}