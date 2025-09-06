import { Router } from 'express';
import { GuestsController } from '../controllers/guests.controller';
import { requireRole } from '../middleware/auth.middleware';
import { validateCreateGuest } from '../middleware/validation.middleware';
import { UserRole } from '@prisma/client';

const router = Router();
const guestsController = new GuestsController();

/**
 * @swagger
 * tags:
 *   name: Guests
 *   description: Guest management endpoints
 */

// All routes are protected by authMiddleware (applied in app.ts)

/**
 * @swagger
 * /api/guests:
 *   get:
 *     summary: Get all guests
 *     description: Retrieve all guests for the hotel
 *     tags: [Guests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       200:
 *         description: Guests retrieved successfully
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
 *                         $ref: '#/components/schemas/Guest'
 */
router.get('/', guestsController.getAllGuests.bind(guestsController));

/**
 * @swagger
 * /api/guests/search:
 *   get:
 *     summary: Search guests
 *     description: Search guests by name, email, or document
 *     tags: [Guests]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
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
 *                         $ref: '#/components/schemas/Guest'
 */
router.get('/search', guestsController.searchGuests.bind(guestsController));
router.get('/:id', guestsController.getGuestById.bind(guestsController));
router.get('/:id/history', guestsController.getGuestHistory.bind(guestsController));

/**
 * @swagger
 * /api/guests:
 *   post:
 *     summary: Create new guest
 *     description: Create a new guest profile
 *     tags: [Guests]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *             properties:
 *               fullName:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               cpf:
 *                 type: string
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *     responses:
 *       201:
 *         description: Guest created successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/ApiResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Guest'
 */
router.post('/', 
  requireRole([UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTIONIST]), 
  validateCreateGuest,
  guestsController.createGuest.bind(guestsController)
);

router.put('/:id', 
  guestsController.updateGuest.bind(guestsController)
);

router.delete('/:id', 
  requireRole([UserRole.ADMIN, UserRole.MANAGER]), 
  guestsController.deleteGuest.bind(guestsController)
);

export default router;