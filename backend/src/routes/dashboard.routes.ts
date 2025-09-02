import { Router } from 'express';
import { DashboardController } from '../controllers/dashboard.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard analytics and reporting endpoints
 */

// All routes are protected by authMiddleware (applied in app.ts)

/**
 * @swagger
 * /api/dashboard/overview:
 *   get:
 *     summary: Get dashboard overview
 *     description: Retrieve comprehensive dashboard overview with key metrics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard overview retrieved successfully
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
 *                         occupancy:
 *                           type: object
 *                           properties:
 *                             current:
 *                               type: number
 *                               description: Current occupancy percentage
 *                             total:
 *                               type: integer
 *                               description: Total number of rooms
 *                             occupied:
 *                               type: integer
 *                               description: Number of occupied rooms
 *                         revenue:
 *                           type: object
 *                           properties:
 *                             today:
 *                               type: number
 *                               description: Today's revenue
 *                             month:
 *                               type: number
 *                               description: Current month revenue
 *                             year:
 *                               type: number
 *                               description: Current year revenue
 *                         reservations:
 *                           type: object
 *                           properties:
 *                             checkins:
 *                               type: integer
 *                               description: Today's check-ins
 *                             checkouts:
 *                               type: integer
 *                               description: Today's check-outs
 *                             pending:
 *                               type: integer
 *                               description: Pending reservations
 *                         guests:
 *                           type: object
 *                           properties:
 *                             inHouse:
 *                               type: integer
 *                               description: Guests currently in house
 *                             arriving:
 *                               type: integer
 *                               description: Guests arriving today
 *                             departing:
 *                               type: integer
 *                               description: Guests departing today
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnauthorizedError'
 */
router.get('/overview', DashboardController.getOverview);

/**
 * @swagger
 * /api/dashboard/room-status:
 *   get:
 *     summary: Get room status grid
 *     description: Retrieve current status of all rooms in a grid format
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Room status grid retrieved successfully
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
 *                           roomId:
 *                             type: string
 *                           roomNumber:
 *                             type: string
 *                           category:
 *                             type: string
 *                           status:
 *                             type: string
 *                             enum: [AVAILABLE, OCCUPIED, OUT_OF_ORDER, MAINTENANCE, DIRTY]
 *                           guestName:
 *                             type: string
 *                             description: Name of current guest (if occupied)
 *                           checkIn:
 *                             type: string
 *                             format: date
 *                             description: Check-in date (if occupied)
 *                           checkOut:
 *                             type: string
 *                             format: date
 *                             description: Check-out date (if occupied)
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnauthorizedError'
 */
router.get('/room-status', DashboardController.getRoomStatus);

/**
 * @swagger
 * /api/dashboard/daily-stats:
 *   get:
 *     summary: Get daily statistics
 *     description: Retrieve detailed statistics for a specific date
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         schema:
 *           type: string
 *           format: date
 *         description: Date for statistics (defaults to today)
 *     responses:
 *       200:
 *         description: Daily statistics retrieved successfully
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
 *                         date:
 *                           type: string
 *                           format: date
 *                         occupancy:
 *                           type: object
 *                           properties:
 *                             rate:
 *                               type: number
 *                               description: Occupancy rate percentage
 *                             roomsOccupied:
 *                               type: integer
 *                             roomsAvailable:
 *                               type: integer
 *                         revenue:
 *                           type: object
 *                           properties:
 *                             room:
 *                               type: number
 *                               description: Room revenue
 *                             services:
 *                               type: number
 *                               description: Additional services revenue
 *                             total:
 *                               type: number
 *                               description: Total revenue
 *                         movements:
 *                           type: object
 *                           properties:
 *                             arrivals:
 *                               type: integer
 *                               description: Number of arrivals
 *                             departures:
 *                               type: integer
 *                               description: Number of departures
 *                             noShows:
 *                               type: integer
 *                               description: Number of no-shows
 *                         averages:
 *                           type: object
 *                           properties:
 *                             adr:
 *                               type: number
 *                               description: Average Daily Rate
 *                             revpar:
 *                               type: number
 *                               description: Revenue Per Available Room
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnauthorizedError'
 */
router.get('/daily-stats', DashboardController.getDailyStats);

/**
 * @swagger
 * /api/dashboard/occupancy-trend:
 *   get:
 *     summary: Get occupancy trend
 *     description: Retrieve occupancy trend data for the specified time period
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 365
 *           default: 30
 *         description: Number of days to include in the trend
 *     responses:
 *       200:
 *         description: Occupancy trend retrieved successfully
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
 *                             days:
 *                               type: integer
 *                         trend:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               date:
 *                                 type: string
 *                                 format: date
 *                               occupancyRate:
 *                                 type: number
 *                                 description: Occupancy rate percentage
 *                               roomsOccupied:
 *                                 type: integer
 *                               revenue:
 *                                 type: number
 *                               adr:
 *                                 type: number
 *                                 description: Average Daily Rate
 *                         summary:
 *                           type: object
 *                           properties:
 *                             averageOccupancy:
 *                               type: number
 *                               description: Average occupancy rate
 *                             totalRevenue:
 *                               type: number
 *                               description: Total revenue for the period
 *                             averageAdr:
 *                               type: number
 *                               description: Average ADR for the period
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UnauthorizedError'
 */
router.get('/occupancy-trend', DashboardController.getOccupancyTrend);

export default router;