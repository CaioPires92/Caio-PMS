# Hotel Property Management System (PMS) - Backend

A comprehensive backend API for hotel property management built with Node.js, Express, TypeScript, and Prisma.

## 🚀 Features

- **Authentication & Authorization** - JWT-based auth with role-based access control
- **Dashboard Analytics** - Real-time occupancy, revenue, and operational metrics
- **Room Management** - Complete CRUD operations for rooms and availability tracking
- **Guest Management** - Guest profiles, history, and preferences
- **Reservation System** - Booking management with multiple channels
- **Folio Management** - Guest billing, charges, payments, and statements
- **Cash Session Management** - Cash handling and reconciliation for staff
- **Multi-tenant Support** - Hotel-based data isolation
- **Real-time Room Status** - Live room grid with current occupancy
- **Daily Operations** - Check-ins, check-outs, arrivals, and departures

## 🛠️ Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiting
- **Logging**: Morgan

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

## 🔧 Installation & Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Database Setup**
   
   Create a PostgreSQL database and update the connection string in `.env`:
   ```env
   DATABASE_URL="postgresql://username:password@localhost:5432/hotel_pms?schema=public"
   ```

3. **Environment Configuration**
   
   The `.env` file contains all necessary environment variables. Update the database URL and JWT secrets for production.

4. **Database Migration & Seeding**
   ```bash
   # Generate Prisma client
   npm run db:generate
   
   # Run database migrations
   npm run db:migrate
   
   # Seed sample data
   npm run db:seed
   ```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```
Server runs on `http://localhost:3001`

### Production Build
```bash
npm run build
npm start
```

### Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database with sample data
- `npm run db:studio` - Open Prisma Studio
- `npm run db:reset` - Reset database and reseed

## 📡 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token

### Dashboard
- `GET /api/dashboard/overview` - Dashboard statistics
- `GET /api/dashboard/room-status` - Live room grid
- `GET /api/dashboard/daily-stats` - Daily operational stats
- `GET /api/dashboard/occupancy-trend` - Occupancy trends

### Rooms
- `GET /api/rooms` - List all rooms
- `POST /api/rooms` - Create new room
- `GET /api/rooms/:id` - Get room details
- `PUT /api/rooms/:id` - Update room
- `DELETE /api/rooms/:id` - Delete room
- `GET /api/rooms/availability` - Check room availability

### Guests
- `GET /api/guests` - List all guests
- `POST /api/guests` - Create new guest
- `GET /api/guests/:id` - Get guest details
- `PUT /api/guests/:id` - Update guest
- `DELETE /api/guests/:id` - Delete guest
- `GET /api/guests/search` - Search guests

### Reservations
- `GET /api/reservations` - List reservations
- `POST /api/reservations` - Create reservation
- `GET /api/reservations/:id` - Get reservation details
- `PUT /api/reservations/:id` - Update reservation
- `DELETE /api/reservations/:id` - Cancel reservation
- `POST /api/reservations/:id/checkin` - Check-in guest
- `POST /api/reservations/:id/checkout` - Check-out guest

### Folios (Billing)
- `GET /api/folios/reservation/:reservationId` - Get folio for reservation
- `GET /api/folios/:folioId/transactions` - Get folio transactions
- `POST /api/folios/:folioId/charges` - Add charge to folio
- `POST /api/folios/:folioId/payments` - Add payment to folio
- `POST /api/folios/:folioId/close` - Close folio
- `GET /api/folios/:folioId/statement` - Generate folio statement
- `POST /api/folios/transfer` - Transfer charges between folios
- `GET /api/folios/products` - Get products for charging
- `GET /api/folios/payment-methods` - Get payment methods

### Cash Sessions
- `GET /api/cash-sessions/current` - Get current cash session
- `POST /api/cash-sessions/open` - Open new cash session
- `POST /api/cash-sessions/close` - Close current cash session
- `GET /api/cash-sessions/history` - Get cash session history
- `GET /api/cash-sessions/:sessionId/summary` - Get session summary

## 🔐 Sample Credentials

After running the seed script, you can login with:

**Admin User:**
- Email: `admin@demohotel.com.br`
- Password: `admin123`

**Receptionist User:**
- Email: `recepcao@demohotel.com.br`
- Password: `recep123`

## 🏗️ Database Schema

The system includes the following main entities:

- **Hotels** - Multi-tenant hotel instances
- **Users** - Staff members with role-based access
- **Rooms** - Hotel rooms with categories and amenities
- **Guests** - Guest profiles and preferences
- **Reservations** - Booking records with full lifecycle
- **Rate Plans** - Pricing strategies
- **Companies** - Corporate accounts
- **Products** - Minibar, restaurant, and service items
- **Folios** - Guest billing and transactions

## 🛡️ Security Features

- JWT authentication with refresh tokens
- Role-based access control (Admin, Manager, Receptionist, etc.)
- Request rate limiting
- CORS protection
- Helmet security headers
- Input validation and sanitization
- Multi-tenant data isolation

## 📊 Dashboard Features

- **Real-time Room Status** - Visual room grid with current occupancy
- **Occupancy Analytics** - Current occupancy rates and trends
- **Daily Operations** - Today's arrivals, departures, check-ins, check-outs
- **Revenue Tracking** - Daily and historical revenue data
- **Maintenance Alerts** - Rooms requiring attention

## 🔄 Status Workflow

**Room Status:**
- Available → Reserved → Occupied → Cleaning → Available
- Blocked (for maintenance/repairs)

**Reservation Status:**
- Pre-reservation → Confirmed → Checked-in → Checked-out
- Cancelled / No-show

## 🧪 Testing

Health check endpoint: `GET /health`

## 📝 Notes

- All endpoints except authentication require JWT authorization
- The system supports multiple hotels with data isolation
- Room numbers can be alphanumeric (e.g., "101", "Chalé A")
- Built-in rate limiting (100 requests per 15 minutes per IP)
- File uploads supported for room photos and documents

## 📚 Documentation

- [Documentação Completa](../DOCUMENTATION.md) - Guia completo do sistema
- [Handbook Byterover](../BYTEROVER_HANDBOOK.md) - Guia técnico detalhado

## 🤝 Development

The codebase follows TypeScript best practices with:
- Strict type checking
- Proper error handling
- Service layer architecture
- Repository pattern with Prisma
- Middleware-based request processing