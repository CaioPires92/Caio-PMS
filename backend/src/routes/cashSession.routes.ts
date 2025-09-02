import { Router } from 'express';
import { CashSessionController } from '../controllers/cashSession.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Cash Sessions
 *   description: Cash session management for staff operations
 */

// All routes are protected by authMiddleware (applied in app.ts)

/**
 * @swagger
 * /api/cash-sessions/current:
 *   get:
 *     summary: Get current cash session
 *     description: Retrieve the current open cash session for the authenticated user
 *     tags: [Cash Sessions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current session retrieved successfully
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
 *                         userId:
 *                           type: string
 *                         openingAmount:
 *                           type: number
 *                         currentAmount:
 *                           type: number
 *                         status:
 *                           type: string
 *                           enum: [OPEN, CLOSED]
 *                         openedAt:
 *                           type: string
 *                           format: date-time
 *       404:
 *         description: No open session found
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
// Cash session management
router.get('/current', CashSessionController.getCurrentSession);

/**
 * @swagger
 * /api/cash-sessions/open:
 *   post:
 *     summary: Open new cash session
 *     description: Open a new cash session with initial cash amount
 *     tags: [Cash Sessions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - openingAmount
 *             properties:
 *               openingAmount:
 *                 type: number
 *                 minimum: 0
 *                 description: Initial cash amount in the drawer
 *               notes:
 *                 type: string
 *                 description: Optional notes about the session opening
 *           example:
 *             openingAmount: 200.00
 *             notes: "Starting shift with float"
 *     responses:
 *       201:
 *         description: Cash session opened successfully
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
 *                         openingAmount:
 *                           type: number
 *                         status:
 *                           type: string
 *                         openedAt:
 *                           type: string
 *                           format: date-time
 *       400:
 *         description: Session already open or validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnauthorizedError'
 */
router.post('/open', CashSessionController.openSession);

/**
 * @swagger
 * /api/cash-sessions/close:
 *   post:
 *     summary: Close current cash session
 *     description: Close the current open cash session and perform reconciliation
 *     tags: [Cash Sessions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - closingAmount
 *             properties:
 *               closingAmount:
 *                 type: number
 *                 minimum: 0
 *                 description: Actual cash amount counted at closing
 *               notes:
 *                 type: string
 *                 description: Optional notes about the session closing
 *           example:
 *             closingAmount: 450.00
 *             notes: "End of shift reconciliation"
 *     responses:
 *       200:
 *         description: Cash session closed successfully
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
 *                         status:
 *                           type: string
 *                         closedAt:
 *                           type: string
 *                           format: date-time
 *                         reconciliation:
 *                           type: object
 *                           properties:
 *                             expectedAmount:
 *                               type: number
 *                             actualAmount:
 *                               type: number
 *                             variance:
 *                               type: number
 *       400:
 *         description: No open session or validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ValidationError'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnauthorizedError'
 */
router.post('/close', CashSessionController.closeSession);

/**
 * @swagger
 * /api/cash-sessions/history:
 *   get:
 *     summary: Get user's session history
 *     description: Retrieve the cash session history for the authenticated user
 *     tags: [Cash Sessions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Number of sessions to retrieve
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           minimum: 0
 *           default: 0
 *         description: Number of sessions to skip
 *     responses:
 *       200:
 *         description: Session history retrieved successfully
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
 *                           openingAmount:
 *                             type: number
 *                           closingAmount:
 *                             type: number
 *                           status:
 *                             type: string
 *                           openedAt:
 *                             type: string
 *                             format: date-time
 *                           closedAt:
 *                             type: string
 *                             format: date-time
 *                           variance:
 *                             type: number
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnauthorizedError'
 */
router.get('/history', CashSessionController.getUserSessions);

/**
 * @swagger
 * /api/cash-sessions/{sessionId}/summary:
 *   get:
 *     summary: Get session summary
 *     description: Get detailed summary of a specific cash session
 *     tags: [Cash Sessions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *         description: Cash session ID
 *     responses:
 *       200:
 *         description: Session summary retrieved successfully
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
 *                         session:
 *                           type: object
 *                           properties:
 *                             id:
 *                               type: string
 *                             openingAmount:
 *                               type: number
 *                             closingAmount:
 *                               type: number
 *                             status:
 *                               type: string
 *                             openedAt:
 *                               type: string
 *                               format: date-time
 *                             closedAt:
 *                               type: string
 *                               format: date-time
 *                         transactions:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               type:
 *                                 type: string
 *                               amount:
 *                                 type: number
 *                               createdAt:
 *                                 type: string
 *                                 format: date-time
 *                         summary:
 *                           type: object
 *                           properties:
 *                             totalCashIn:
 *                               type: number
 *                             totalCashOut:
 *                               type: number
 *                             expectedClosing:
 *                               type: number
 *                             actualClosing:
 *                               type: number
 *                             variance:
 *                               type: number
 *       404:
 *         description: Session not found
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
router.get('/:sessionId/summary', CashSessionController.getSessionSummary);

export default router;