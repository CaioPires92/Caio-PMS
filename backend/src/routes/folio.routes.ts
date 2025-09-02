import { Router } from 'express';
import { FolioController } from '../controllers/folio.controller';
import { validateCharge, validatePayment, validateTransferCharges } from '../middleware/validation.middleware';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Folio Management
 *   description: Guest billing and folio management endpoints
 */

// All routes are protected by authMiddleware (applied in app.ts)

/**
 * @swagger
 * /api/folios/reservation/{reservationId}:
 *   get:
 *     summary: Get folio for reservation
 *     description: Retrieve the folio (bill) for a specific reservation
 *     tags: [Folio Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: reservationId
 *         required: true
 *         schema:
 *           type: string
 *         description: Reservation ID
 *     responses:
 *       200:
 *         description: Folio retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                         reservationId:
 *                           type: string
 *                         balance:
 *                           type: number
 *                         status:
 *                           type: string
 *                           enum: [OPEN, CLOSED]
 *                         createdAt:
 *                           type: string
 *                           format: date-time
 *       404:
 *         description: Reservation or folio not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotFoundError'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnauthorizedError'
 */
// Folio management
router.get('/reservation/:reservationId', FolioController.getFolio);

/**
 * @swagger
 * /api/folios/{folioId}/transactions:
 *   get:
 *     summary: Get folio transactions
 *     description: Retrieve all transactions (charges and payments) for a folio
 *     tags: [Folio Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: folioId
 *         required: true
 *         schema:
 *           type: string
 *         description: Folio ID
 *     responses:
 *       200:
 *         description: Transactions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           type:
 *                             type: string
 *                             enum: [CHARGE, PAYMENT]
 *                           amount:
 *                             type: number
 *                           description:
 *                             type: string
 *                           createdAt:
 *                             type: string
 *                             format: date-time
 */
router.get('/:folioId/transactions', FolioController.getFolioTransactions);

/**
 * @swagger
 * /api/folios/{folioId}/charges:
 *   post:
 *     summary: Add charge to folio
 *     description: Add a new charge to the guest's folio
 *     tags: [Folio Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: folioId
 *         required: true
 *         schema:
 *           type: string
 *         description: Folio ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - description
 *             properties:
 *               productId:
 *                 type: string
 *                 description: Product ID (optional)
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 default: 1
 *                 description: Quantity of the product/service
 *               amount:
 *                 type: number
 *                 minimum: 0.01
 *                 description: Charge amount
 *               description:
 *                 type: string
 *                 description: Description of the charge
 *           example:
 *             productId: "prod123"
 *             quantity: 2
 *             amount: 50.00
 *             description: "Room service - breakfast"
 *     responses:
 *       201:
 *         description: Charge added successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         description: Folio not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotFoundError'
 */
router.post('/:folioId/charges', validateCharge, FolioController.addCharge);

/**
 * @swagger
 * /api/folios/{folioId}/payments:
 *   post:
 *     summary: Add payment to folio
 *     description: Record a payment against the guest's folio
 *     tags: [Folio Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: folioId
 *         required: true
 *         schema:
 *           type: string
 *         description: Folio ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - amount
 *               - paymentMethodId
 *             properties:
 *               amount:
 *                 type: number
 *                 minimum: 0.01
 *                 description: Payment amount
 *               paymentMethodId:
 *                 type: string
 *                 description: Payment method ID
 *               reference:
 *                 type: string
 *                 description: Payment reference (check number, card transaction ID, etc.)
 *           example:
 *             amount: 100.00
 *             paymentMethodId: "pm_cash"
 *             reference: "CASH-001"
 *     responses:
 *       201:
 *         description: Payment recorded successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         description: Folio not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotFoundError'
 */
router.post('/:folioId/payments', validatePayment, FolioController.addPayment);

/**
 * @swagger
 * /api/folios/{folioId}/close:
 *   post:
 *     summary: Close folio
 *     description: Close a folio (mark as final, no more charges allowed)
 *     tags: [Folio Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: folioId
 *         required: true
 *         schema:
 *           type: string
 *         description: Folio ID
 *     responses:
 *       200:
 *         description: Folio closed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Cannot close folio (pending balance or other issues)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         description: Folio not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotFoundError'
 */
router.post('/:folioId/close', FolioController.closeFolio);

/**
 * @swagger
 * /api/folios/{folioId}/statement:
 *   get:
 *     summary: Generate folio statement
 *     description: Generate a detailed statement/invoice for the folio
 *     tags: [Folio Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: folioId
 *         required: true
 *         schema:
 *           type: string
 *         description: Folio ID
 *     responses:
 *       200:
 *         description: Statement generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         folio:
 *                           type: object
 *                         transactions:
 *                           type: array
 *                         summary:
 *                           type: object
 *                           properties:
 *                             totalCharges:
 *                               type: number
 *                             totalPayments:
 *                               type: number
 *                             balance:
 *                               type: number
 *       404:
 *         description: Folio not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotFoundError'
 */
router.get('/:folioId/statement', FolioController.generateStatement);

/**
 * @swagger
 * /api/folios/transfer:
 *   post:
 *     summary: Transfer charges between folios
 *     description: Transfer charges from one folio to another
 *     tags: [Folio Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fromFolioId
 *               - toFolioId
 *               - transactionIds
 *             properties:
 *               fromFolioId:
 *                 type: string
 *                 description: Source folio ID
 *               toFolioId:
 *                 type: string
 *                 description: Destination folio ID
 *               transactionIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: List of transaction IDs to transfer
 *           example:
 *             fromFolioId: "folio123"
 *             toFolioId: "folio456"
 *             transactionIds: ["tx001", "tx002"]
 *     responses:
 *       200:
 *         description: Charges transferred successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Validation error or transfer not allowed
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       404:
 *         description: One or more folios not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/NotFoundError'
 */
// Charge transfers
router.post('/transfer', validateTransferCharges, FolioController.transferCharges);

/**
 * @swagger
 * /api/folios/products:
 *   get:
 *     summary: Get available products
 *     description: Retrieve all available products and services for billing
 *     tags: [Folio Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Products retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           price:
 *                             type: number
 *                           category:
 *                             type: string
 *                           isActive:
 *                             type: boolean
 */
// Support data
router.get('/products', FolioController.getProducts);

/**
 * @swagger
 * /api/folios/payment-methods:
 *   get:
 *     summary: Get payment methods
 *     description: Retrieve all available payment methods
 *     tags: [Folio Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Payment methods retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           type:
 *                             type: string
 *                             enum: [CASH, CREDIT_CARD, DEBIT_CARD, CHECK, TRANSFER]
 *                           isActive:
 *                             type: boolean
 */
router.get('/payment-methods', FolioController.getPaymentMethods);

export default router;