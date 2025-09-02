import { Router } from 'express';
import { GuestsController } from '../controllers/guests.controller';
import { requireRole } from '../middleware/auth.middleware';
import { validateCreateGuest } from '../middleware/validation.middleware';
import { UserRole } from '@prisma/client';

const router = Router();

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
router.get('/', GuestsController.getAllGuests);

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
router.get('/search', GuestsController.searchGuests);
router.get('/:id', GuestsController.getGuestById);
router.get('/:id/history', GuestsController.getGuestHistory);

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
  validateCreateGuest, 
  GuestsController.createGuest
);

router.put('/:id', 
  GuestsController.updateGuest
);

router.delete('/:id', 
  requireRole([UserRole.ADMIN, UserRole.MANAGER]), 
  GuestsController.deleteGuest
);

export default router;