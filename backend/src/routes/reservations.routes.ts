import { Router } from 'express';
import { ReservationsController } from '../controllers/reservations.controller';
import { requireRole } from '../middleware/auth.middleware';
import { validateCreateReservation } from '../middleware/validation.middleware';
import { UserRole } from '@prisma/client';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Reservations
 *   description: Reservation management endpoints
 */

// All routes are protected by authMiddleware (applied in app.ts)

/**
 * @swagger
 * /api/reservations:
 *   get:
 *     summary: Get all reservations
 *     description: Retrieve all reservations for the hotel
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED, NO_SHOW]
 *         description: Filter by reservation status
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by check-in date (from)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter by check-in date (to)
 *     responses:
 *       200:
 *         description: Reservations retrieved successfully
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
 *                           guestName:
 *                             type: string
 *                           roomNumber:
 *                             type: string
 *                           checkInDate:
 *                             type: string
 *                             format: date
 *                           checkOutDate:
 *                             type: string
 *                             format: date
 *                           status:
 *                             type: string
 *                           totalAmount:
 *                             type: number
 */
router.get('/', ReservationsController.getAllReservations);

/**
 * @swagger
 * /api/reservations/occupancy-calendar:
 *   get:
 *     summary: Get occupancy calendar
 *     description: Retrieve occupancy calendar view for room planning
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Calendar start date
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *         description: Calendar end date
 *     responses:
 *       200:
 *         description: Occupancy calendar retrieved successfully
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
 *                         period:
 *                           type: object
 *                           properties:
 *                             startDate:
 *                               type: string
 *                               format: date
 *                             endDate:
 *                               type: string
 *                               format: date
 *                         rooms:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               roomId:
 *                                 type: string
 *                               roomNumber:
 *                                 type: string
 *                               category:
 *                                 type: string
 *                               reservations:
 *                                 type: array
 *                                 items:
 *                                   type: object
 *                                   properties:
 *                                     id:
 *                                       type: string
 *                                     guestName:
 *                                       type: string
 *                                     checkIn:
 *                                       type: string
 *                                       format: date
 *                                     checkOut:
 *                                       type: string
 *                                       format: date
 *                                     status:
 *                                       type: string
 */
router.get('/occupancy-calendar', ReservationsController.getOccupancyCalendar);
router.get('/:id', ReservationsController.getReservationById);

/**
 * @swagger
 * /api/reservations:
 *   post:
 *     summary: Create new reservation
 *     description: Create a new reservation
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - guestId
 *               - roomId
 *               - checkInDate
 *               - checkOutDate
 *               - adultsCount
 *               - totalAmount
 *               - salesChannel
 *             properties:
 *               guestId:
 *                 type: string
 *               roomId:
 *                 type: string
 *               checkInDate:
 *                 type: string
 *                 format: date
 *               checkOutDate:
 *                 type: string
 *                 format: date
 *               adultsCount:
 *                 type: integer
 *                 minimum: 1
 *               childrenCount:
 *                 type: integer
 *                 minimum: 0
 *                 default: 0
 *               totalAmount:
 *                 type: number
 *                 minimum: 0
 *               salesChannel:
 *                 type: string
 *                 enum: [WALK_IN, PHONE, WEBSITE, BOOKING_COM, AIRBNB, EXPEDIA, CORPORATE, AGENT, OTHER]
 *               observations:
 *                 type: string
 *     responses:
 *       201:
 *         description: Reservation created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.post('/', 
  validateCreateReservation, 
  ReservationsController.createReservation
);

router.put('/:id', 
  ReservationsController.updateReservation
);

/**
 * @swagger
 * /api/reservations/{id}/cancel:
 *   patch:
 *     summary: Cancel reservation
 *     description: Cancel an existing reservation
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reservation ID
 *     responses:
 *       200:
 *         description: Reservation cancelled successfully
 */
router.patch('/:id/cancel', 
  requireRole([UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTIONIST]), 
  ReservationsController.cancelReservation
);

/**
 * @swagger
 * /api/reservations/{id}/checkin:
 *   post:
 *     summary: Check-in guest
 *     description: Perform guest check-in
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reservation ID
 *     responses:
 *       200:
 *         description: Check-in completed successfully
 */
router.post('/:id/checkin', 
  requireRole([UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTIONIST]), 
  ReservationsController.checkIn
);

/**
 * @swagger
 * /api/reservations/{id}/checkout:
 *   post:
 *     summary: Check-out guest
 *     description: Perform guest check-out
 *     tags: [Reservations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Reservation ID
 *     responses:
 *       200:
 *         description: Check-out completed successfully
 */
router.post('/:id/checkout', 
  requireRole([UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTIONIST]), 
  ReservationsController.checkOut
);

export default router;