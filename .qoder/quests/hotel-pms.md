# Hotel Property Management System (PMS) Design Document

## Overview

The Hotel Property Management System (PMS) is a comprehensive web-based solution designed specifically for small to medium-sized hotels and inns. The system centralizes and automates daily operations from reservation management to checkout, including financial management and strategic reporting.

### Core Value Proposition
- **Centralized Operations**: Single platform for all hotel management activities
- **Real-time Visibility**: Live dashboard showing room status and occupancy
- **Automated Workflows**: Streamlined check-in/check-out processes
- **Financial Control**: Integrated billing and cash management
- **Guest Relationship Management**: Complete guest profile and history tracking
- **Business Intelligence**: Comprehensive reporting and performance metrics

### Target Users
- Hotel receptionists and front desk staff
- Hotel managers and administrators
- Housekeeping staff
- Financial controllers

## Technology Stack & Dependencies

### Frontend Technologies
- **Framework**: React 18+ with TypeScript
- **UI Library**: Material-UI (MUI) for consistent design system
- **State Management**: Redux Toolkit for global state
- **Routing**: React Router v6
- **Date Handling**: Day.js for date operations
- **Drag & Drop**: React DnD for reservation management
- **Calendar**: FullCalendar.io for occupancy visualization
- **Charts**: Chart.js for reporting dashboards

### Backend Technologies
- **Runtime**: Node.js with Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens with refresh mechanism
- **File Storage**: AWS S3 or local storage for guest photos
- **PDF Generation**: Puppeteer for reports and documents
- **Email Service**: Nodemailer with SMTP configuration

### Development Tools
- **Testing**: Jest + React Testing Library
- **API Documentation**: Swagger/OpenAPI
- **Code Quality**: ESLint + Prettier
- **Deployment**: Docker containers

## Architecture

### System Architecture Overview

```mermaid
graph TB
    subgraph "Frontend Layer"
        WEB[Web Application]
        DASHBOARD[Dashboard Module]
        RESERVATIONS[Reservations Module]
        GUESTS[Guest Management]
        CASHIER[Cashier Module]
        REPORTS[Reports Module]
    end
    
    subgraph "Backend Layer"
        API[REST API Gateway]
        AUTH[Authentication Service]
        BUSINESS[Business Logic Layer]
        VALIDATOR[Data Validation]
    end
    
    subgraph "Data Layer"
        DB[(PostgreSQL Database)]
        CACHE[(Redis Cache)]
        FILES[File Storage]
    end
    
    WEB --> API
    API --> AUTH
    API --> BUSINESS
    BUSINESS --> DB
    BUSINESS --> CACHE
    BUSINESS --> FILES
```

### Database Schema Design

```mermaid
erDiagram
    HOTELS ||--o{ ROOMS : contains
    HOTELS ||--o{ USERS : employs
    HOTELS ||--o{ RATE_PLANS : defines
    
    GUESTS ||--o{ RESERVATIONS : makes
    GUESTS ||--o{ COMPANIES : belongs_to
    
    ROOMS ||--o{ RESERVATIONS : accommodates
    RATE_PLANS ||--o{ RESERVATIONS : applies_to
    
    RESERVATIONS ||--o{ FOLIOS : generates
    FOLIOS ||--o{ FOLIO_TRANSACTIONS : contains
    
    PRODUCTS ||--o{ FOLIO_TRANSACTIONS : sold_in
    PAYMENT_METHODS ||--o{ FOLIO_TRANSACTIONS : used_in
    
    CASH_SESSIONS ||--o{ FOLIO_TRANSACTIONS : includes
    USERS ||--o{ CASH_SESSIONS : operates
    
    HOTELS {
        uuid id PK
        string name
        string address
        jsonb settings
        timestamp created_at
        timestamp updated_at
    }
    
    ROOMS {
        uuid id PK
        uuid hotel_id FK
        string number
        string name
        enum category
        integer max_occupancy
        text description
        jsonb photos
        boolean active
        timestamp created_at
        timestamp updated_at
    }
    
    GUESTS {
        uuid id PK
        string full_name
        string email
        string cpf
        string rg
        string passport
        date birth_date
        enum gender
        string phone
        text address
        string photo_url
        uuid company_id FK
        jsonb preferences
        text notes
        timestamp created_at
        timestamp updated_at
    }
    
    RESERVATIONS {
        uuid id PK
        string confirmation_code
        uuid guest_id FK
        uuid room_id FK
        uuid rate_plan_id FK
        date check_in_date
        date check_out_date
        integer adults_count
        integer children_count
        decimal total_amount
        enum status
        enum sales_channel
        string vehicle_plate
        text observations
        timestamp checked_in_at
        timestamp checked_out_at
        timestamp created_at
        timestamp updated_at
    }
    
    FOLIOS {
        uuid id PK
        uuid reservation_id FK
        string folio_number
        enum status
        decimal balance
        timestamp created_at
        timestamp updated_at
    }
    
    FOLIO_TRANSACTIONS {
        uuid id PK
        uuid folio_id FK
        uuid product_id FK
        uuid payment_method_id FK
        uuid cash_session_id FK
        enum type
        decimal amount
        integer quantity
        text description
        timestamp transaction_date
        uuid created_by FK
    }
```

## Frontend Architecture

### Component Tree Structure

```mermaid
graph TD
    APP[App.tsx]
    
    APP --> LAYOUT[MainLayout]
    APP --> AUTH[AuthGuard]
    
    LAYOUT --> SIDEBAR[Sidebar Navigation]
    LAYOUT --> HEADER[Header with User Menu]
    LAYOUT --> CONTENT[Content Area]
    
    CONTENT --> DASHBOARD_PAGE[Dashboard Page]
    CONTENT --> RESERVATIONS_PAGE[Reservations Page]
    CONTENT --> GUESTS_PAGE[Guests Page]
    CONTENT --> CASHIER_PAGE[Cashier Page]
    CONTENT --> REPORTS_PAGE[Reports Page]
    CONTENT --> SETTINGS_PAGE[Settings Page]
    
    DASHBOARD_PAGE --> ROOM_GRID[RoomGrid Component]
    DASHBOARD_PAGE --> STATS_HEADER[StatsHeader Component]
    
    ROOM_GRID --> ROOM_CARD[RoomCard Component]
    ROOM_CARD --> ROOM_ACTIONS[RoomActions Component]
    
    RESERVATIONS_PAGE --> RESERVATION_FORM[ReservationForm]
    RESERVATIONS_PAGE --> OCCUPANCY_CALENDAR[OccupancyCalendar]
    
    GUESTS_PAGE --> GUEST_LIST[GuestList]
    GUESTS_PAGE --> GUEST_FORM[GuestForm]
    GUESTS_PAGE --> GUEST_PROFILE[GuestProfile]
    
    CASHIER_PAGE --> FOLIO_MANAGER[FolioManager]
    CASHIER_PAGE --> CASH_SESSION[CashSession]
    CASHIER_PAGE --> PAYMENT_FORM[PaymentForm]
```

### State Management Architecture

```mermaid
graph LR
    subgraph "Redux Store"
        AUTH_SLICE[Auth Slice]
        ROOMS_SLICE[Rooms Slice]
        RESERVATIONS_SLICE[Reservations Slice]
        GUESTS_SLICE[Guests Slice]
        CASHIER_SLICE[Cashier Slice]
        UI_SLICE[UI Slice]
    end
    
    subgraph "Components"
        COMP[React Components]
    end
    
    subgraph "API Layer"
        RTK_QUERY[RTK Query APIs]
    end
    
    COMP --> RTK_QUERY
    RTK_QUERY --> AUTH_SLICE
    RTK_QUERY --> ROOMS_SLICE
    RTK_QUERY --> RESERVATIONS_SLICE
    RTK_QUERY --> GUESTS_SLICE
    RTK_QUERY --> CASHIER_SLICE
    
    COMP --> UI_SLICE
```

### Core Component Specifications

#### RoomCard Component
```typescript
interface RoomCardProps {
  room: Room;
  reservation?: Reservation;
  onQuickAction: (action: RoomAction, roomId: string) => void;
  onViewDetails: (roomId: string) => void;
}

enum RoomStatus {
  AVAILABLE = 'available',    // Green - Ready for new guest
  OCCUPIED = 'occupied',      // Red - Guest checked in
  CLEANING = 'cleaning',      // Yellow - Awaiting housekeeping
  RESERVED = 'reserved',      // Blue - Reserved for today
  BLOCKED = 'blocked'         // Gray - Out of order/maintenance
}
```

#### OccupancyCalendar Component
```typescript
interface OccupancyCalendarProps {
  startDate: Date;
  endDate: Date;
  rooms: Room[];
  reservations: Reservation[];
  onReservationMove: (reservationId: string, newDates: DateRange, newRoomId?: string) => void;
  onCreateReservation: (roomId: string, dates: DateRange) => void;
  onReservationClick: (reservationId: string) => void;
}
```

## Backend Architecture

### API Endpoints Reference

#### Authentication Endpoints
```
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
```

#### Dashboard Endpoints
```
GET /api/dashboard/overview
GET /api/dashboard/room-status
GET /api/dashboard/daily-stats
```

#### Reservations Endpoints
```
GET /api/reservations
POST /api/reservations
PUT /api/reservations/:id
DELETE /api/reservations/:id
GET /api/reservations/:id
POST /api/reservations/:id/checkin
POST /api/reservations/:id/checkout
GET /api/reservations/occupancy-calendar
```

#### Guests Endpoints
```
GET /api/guests
POST /api/guests
PUT /api/guests/:id
DELETE /api/guests/:id
GET /api/guests/:id
GET /api/guests/:id/history
GET /api/guests/search
```

#### Rooms Endpoints
```
GET /api/rooms
POST /api/rooms
PUT /api/rooms/:id
DELETE /api/rooms/:id
GET /api/rooms/availability
```

#### Cashier/Financial Endpoints
```
GET /api/folios/:reservationId
POST /api/folios/:id/transactions
PUT /api/folios/:id/transactions/:transactionId
DELETE /api/folios/:id/transactions/:transactionId
GET /api/folios/:id/statement

POST /api/cash-sessions/open
POST /api/cash-sessions/close
GET /api/cash-sessions/current
GET /api/cash-sessions/:id/summary
```

### Data Models & Business Logic

#### Room Management Logic
```typescript
class RoomService {
  async getRoomStatus(roomId: string, date: Date): Promise<RoomStatus> {
    // Check for active reservation
    // Check cleaning status
    // Check maintenance blocks
    return status;
  }
  
  async updateRoomStatus(roomId: string, status: RoomStatus): Promise<void> {
    // Update room status
    // Trigger notifications
    // Log status change
  }
}
```

#### Reservation Management Logic
```typescript
class ReservationService {
  async createReservation(data: CreateReservationDTO): Promise<Reservation> {
    // Validate room availability
    // Calculate total amount
    // Generate confirmation code
    // Create reservation record
    // Send confirmation email
  }
  
  async checkIn(reservationId: string): Promise<Folio> {
    // Update reservation status
    // Create folio
    // Update room status
    // Log check-in time
  }
  
  async checkOut(reservationId: string, payments: Payment[]): Promise<void> {
    // Close folio
    // Process final payments
    // Update room to cleaning status
    // Generate departure documents
  }
}
```

## Feature Modules

### Module 1: Dashboard and Reception

#### Dashboard Components
- **Stats Header**: Real-time counters for total rooms, available, occupied, cleaning, blocked
- **Daily Movement**: Today's arrivals, departures, late checkouts, no-shows
- **Room Grid**: Visual representation of all rooms with color-coded status
- **Quick Actions**: Direct access to check-in, check-out, and room status updates

#### Room Status Management
```mermaid
stateDiagram-v2
    [*] --> Available
    Available --> Reserved : New Reservation
    Reserved --> Occupied : Check-in
    Occupied --> Cleaning : Check-out
    Cleaning --> Available : Housekeeping Complete
    Available --> Blocked : Maintenance
    Blocked --> Available : Maintenance Complete
    Reserved --> Available : Cancellation
```

### Module 2: Reservation Management

#### Reservation Form Fields
- **Guest Selection**: Searchable dropdown with "Add New Guest" option
- **Stay Period**: Date range picker with availability validation
- **Room Selection**: Filtered by availability and category
- **Pricing**: Auto-calculated with manual override capability
- **Sales Channel**: Booking.com, Phone, Website, Walk-in, etc.
- **Guest Count**: Adults and children counters
- **Additional Info**: Vehicle plate, special requests, notes

#### Occupancy Calendar Features
- **Drag & Drop**: Move reservations between rooms and dates
- **Color Coding**: Different colors for reservation status
- **Quick Create**: Click empty cell to start new reservation
- **Filtering**: By room category, reservation status, or date range
- **Zoom Levels**: Daily, weekly, monthly views

### Module 3: Guest Management (CRM)

#### Guest Profile Information
- **Personal Data**: Full name, email, CPF, RG, passport, birth date, gender
- **Contact Info**: Phone, address
- **Company Association**: Link to corporate accounts
- **Stay History**: All previous reservations and stays
- **Preferences**: Room preferences, special needs
- **Financial Summary**: Total spent, average daily rate
- **Internal Notes**: Staff observations and preferences

#### Guest Search & Filtering
- Search by name, email, CPF, phone, or confirmation code
- Filter by guest type (individual/corporate)
- Sort by last stay, total spent, or registration date

### Module 4: Financial Management and Cashier (POS)

#### Folio Management
```mermaid
graph LR
    CHECKIN[Check-in] --> FOLIO[Open Folio]
    FOLIO --> ROOM_CHARGES[Room Charges]
    FOLIO --> SERVICES[Services & Products]
    FOLIO --> TRANSFERS[Inter-folio Transfers]
    ROOM_CHARGES --> PAYMENT[Payments]
    SERVICES --> PAYMENT
    PAYMENT --> CHECKOUT[Check-out]
    CHECKOUT --> CLOSED_FOLIO[Closed Folio]
```

#### Cash Session Management
- **Session Opening**: Record starting cash amount and operator
- **Transaction Logging**: All payments and expenses with timestamps
- **Payment Methods**: Cash, credit card, debit card, PIX, corporate billing
- **Session Closing**: End-of-shift reconciliation and reporting
- **Multi-operator Support**: Multiple concurrent sessions

#### Product and Service Catalog
- **Minibar Items**: Beverages, snacks with pricing
- **Restaurant**: Meals, room service menu
- **Additional Services**: Laundry, parking, late checkout fees
- **Package Deals**: Special offers and bundles

### Module 5: Configuration and General Settings

#### Room Configuration
- **Room Details**: Number, name, category, capacity
- **Room Features**: Amenities, descriptions, photos
- **Room Categories**: Standard, Superior, Suite, Chalet
- **Maintenance Scheduling**: Planned maintenance blocks

#### Rate Plan Management
- **Base Rates**: Standard rack rates by room category
- **Seasonal Rates**: High/low season adjustments
- **Special Rates**: Non-refundable, advance purchase discounts
- **Corporate Rates**: Company-specific pricing
- **Package Rates**: Inclusive deals with meals or services

#### User Management
- **Role Definitions**: Reception, Management, Housekeeping, Admin
- **Permission Levels**: Module access and action permissions
- **Shift Management**: User schedules and availability
- **Activity Logging**: Audit trail of user actions

### Module 6: Reports and Analytics

#### Operational Reports
- **FNRH (Brazilian Guest Registry)**: Legal compliance report
- **Breakfast List**: Daily guest count by room
- **Daily Summary**: Arrivals, departures, occupancy, revenue
- **Birthday List**: Guest anniversary tracking
- **Housekeeping Report**: Room cleaning status and assignments

#### Management Reports
- **Occupancy Rate**: Daily, weekly, monthly trends
- **RevPAR (Revenue per Available Room)**: Key performance metric
- **Sales Channel Analysis**: Revenue breakdown by booking source
- **Product Sales Report**: Minibar and service revenue
- **Guest Statistics**: Repeat guests, average stay length
- **Financial Summary**: Daily, monthly, and annual P&L

#### Report Export Options
- PDF generation for printed reports
- Excel export for data analysis
- Email scheduling for automated delivery
- Dashboard widgets for real-time monitoring

## Data Flow Between Layers

### Check-in Process Flow
```mermaid
sequenceDiagram
    participant F as Frontend
    participant API as Backend API
    participant DB as Database
    participant EMAIL as Email Service
    
    F->>API: POST /api/reservations/:id/checkin
    API->>DB: Validate reservation status
    API->>DB: Create folio record
    API->>DB: Update room status to occupied
    API->>DB: Log check-in timestamp
    API->>EMAIL: Send welcome email
    API->>F: Return folio details
    F->>F: Update UI state
    F->>F: Navigate to folio management
```

### Reservation Creation Flow
```mermaid
sequenceDiagram
    participant F as Frontend
    participant API as Backend API
    participant DB as Database
    participant CALC as Rate Calculator
    
    F->>API: GET /api/rooms/availability
    API->>DB: Query available rooms
    API->>F: Return available rooms
    F->>API: POST /api/reservations
    API->>CALC: Calculate total amount
    API->>DB: Create reservation
    API->>DB: Generate confirmation code
    API->>F: Return reservation details
    F->>F: Update calendar view
```

## Testing Strategy

### Unit Testing
- **Service Layer**: Business logic validation
- **API Endpoints**: Request/response validation
- **Utility Functions**: Date calculations, pricing logic
- **React Components**: Component rendering and user interactions

### Integration Testing
- **Database Operations**: ORM queries and transactions
- **API Workflows**: End-to-end reservation processes
- **External Services**: Email delivery, payment processing

### End-to-End Testing
- **User Workflows**: Complete check-in/check-out processes
- **Multi-user Scenarios**: Concurrent operations and data consistency
- **Browser Compatibility**: Cross-browser functionality testing

## Backend API Implementation

### Project Structure
```
backend/
├── src/
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── rooms.controller.ts
│   │   ├── guests.controller.ts
│   │   ├── reservations.controller.ts
│   │   └── dashboard.controller.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── validation.middleware.ts
│   │   └── error.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── rooms.routes.ts
│   │   ├── guests.routes.ts
│   │   ├── reservations.routes.ts
│   │   └── dashboard.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── room.service.ts
│   │   ├── guest.service.ts
│   │   └── reservation.service.ts
│   ├── utils/
│   │   ├── jwt.util.ts
│   │   ├── validation.util.ts
│   │   └── response.util.ts
│   ├── types/
│   │   └── index.ts
│   ├── prisma.ts
│   └── app.ts
├── package.json
├── tsconfig.json
└── .env
```

### Package Dependencies

#### package.json
```json
{
  "name": "hotel-pms-backend",
  "version": "1.0.0",
  "scripts": {
    "dev": "nodemon src/app.ts",
    "build": "tsc",
    "start": "node dist/app.js",
    "db:generate": "prisma generate",
    "db:migrate": "prisma migrate dev",
    "db:seed": "tsx seeds/seed.ts"
  },
  "dependencies": {
    "@prisma/client": "^5.0.0",
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "helmet": "^7.0.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "joi": "^17.9.0",
    "express-rate-limit": "^6.8.0",
    "morgan": "^1.10.0",
    "dotenv": "^16.3.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.17",
    "@types/cors": "^2.8.13",
    "@types/bcryptjs": "^2.4.2",
    "@types/jsonwebtoken": "^9.0.2",
    "@types/morgan": "^1.9.4",
    "@types/node": "^20.0.0",
    "typescript": "^5.0.0",
    "nodemon": "^3.0.0",
    "tsx": "^3.12.0",
    "prisma": "^5.0.0"
  }
}
```

### Core Application Setup

#### src/app.ts
```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes';
import roomRoutes from './routes/rooms.routes';
import guestRoutes from './routes/guests.routes';
import reservationRoutes from './routes/reservations.routes';
import dashboardRoutes from './routes/dashboard.routes';
import { errorHandler } from './middleware/error.middleware';
import { authMiddleware } from './middleware/auth.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
});
app.use(limiter);

// Logging
app.use(morgan('combined'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/rooms', authMiddleware, roomRoutes);
app.use('/api/guests', authMiddleware, guestRoutes);
app.use('/api/reservations', authMiddleware, reservationRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);

// Error handling
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

export default app;
```

#### src/prisma.ts
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export default prisma;
```

### Authentication System

#### src/services/auth.service.ts
```typescript
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../prisma';
import { User } from '@prisma/client';

interface LoginCredentials {
  email: string;
  password: string;
}

interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  hotelId: string;
}

export class AuthService {
  static async login(credentials: LoginCredentials) {
    const { email, password } = credentials;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      include: { hotel: true }
    });

    if (!user || !user.active) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() }
    });

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      hotelId: user.hotelId
    };

    const accessToken = jwt.sign(
      tokenPayload,
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: '7d' }
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        hotel: {
          id: user.hotel.id,
          name: user.hotel.name
        }
      },
      accessToken,
      refreshToken
    };
  }

  static async refreshToken(refreshToken: string) {
    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { userId: string };
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        include: { hotel: true }
      });

      if (!user || !user.active) {
        throw new Error('User not found');
      }

      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
        hotelId: user.hotelId
      };

      const accessToken = jwt.sign(
        tokenPayload,
        process.env.JWT_SECRET!,
        { expiresIn: '24h' }
      );

      return { accessToken };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }
}
```

#### src/middleware/auth.middleware.ts
```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';

interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: UserRole;
    hotelId: string;
  };
}

export const authMiddleware = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    
    req.user = {
      userId: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      hotelId: decoded.hotelId
    };

    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const requireRole = (roles: UserRole[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
};
```

### API Controllers

#### src/controllers/auth.controller.ts
```typescript
import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { responseUtil } from '../utils/response.util';

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      
      const result = await AuthService.login({ email, password });
      
      responseUtil.success(res, result, 'Login successful');
    } catch (error) {
      responseUtil.error(res, error.message, 401);
    }
  }

  static async refresh(req: Request, res: Response) {
    try {
      const { refreshToken } = req.body;
      
      const result = await AuthService.refreshToken(refreshToken);
      
      responseUtil.success(res, result, 'Token refreshed');
    } catch (error) {
      responseUtil.error(res, error.message, 401);
    }
  }

  static async logout(req: Request, res: Response) {
    // In a real implementation, you might want to blacklist the token
    responseUtil.success(res, null, 'Logout successful');
  }
}
```

#### src/controllers/rooms.controller.ts
```typescript
import { Request, Response } from 'express';
import { RoomService } from '../services/room.service';
import { responseUtil } from '../utils/response.util';

interface AuthenticatedRequest extends Request {
  user?: {
    userId: string;
    hotelId: string;
    role: string;
  };
}

export class RoomsController {
  static async getAllRooms(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const rooms = await RoomService.getAllRooms(hotelId);
      
      responseUtil.success(res, rooms);
    } catch (error) {
      responseUtil.error(res, error.message);
    }
  }

  static async createRoom(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const roomData = { ...req.body, hotelId };
      
      const room = await RoomService.createRoom(roomData);
      
      responseUtil.success(res, room, 'Room created successfully', 201);
    } catch (error) {
      responseUtil.error(res, error.message);
    }
  }

  static async updateRoom(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      const room = await RoomService.updateRoom(id, req.body, hotelId);
      
      responseUtil.success(res, room, 'Room updated successfully');
    } catch (error) {
      responseUtil.error(res, error.message);
    }
  }

  static async deleteRoom(req: AuthenticatedRequest, res: Response) {
    try {
      const { id } = req.params;
      const hotelId = req.user!.hotelId;
      
      await RoomService.deleteRoom(id, hotelId);
      
      responseUtil.success(res, null, 'Room deleted successfully');
    } catch (error) {
      responseUtil.error(res, error.message);
    }
  }

  static async checkAvailability(req: AuthenticatedRequest, res: Response) {
    try {
      const hotelId = req.user!.hotelId;
      const { startDate, endDate } = req.query;
      
      const availability = await RoomService.checkAvailability(
        hotelId,
        new Date(startDate as string),
        new Date(endDate as string)
      );
      
      responseUtil.success(res, availability);
    } catch (error) {
      responseUtil.error(res, error.message);
    }
  }
}
```

### Service Layer

#### src/services/room.service.ts
```typescript
import prisma from '../prisma';
import { RoomCategory } from '@prisma/client';

interface CreateRoomData {
  hotelId: string;
  number: string;
  name?: string;
  category: RoomCategory;
  maxOccupancy: number;
  description?: string;
  amenities?: string[];
}

export class RoomService {
  static async getAllRooms(hotelId: string) {
    return await prisma.room.findMany({
      where: { 
        hotelId,
        active: true 
      },
      include: {
        reservations: {
          where: {
            status: {
              in: ['CONFIRMED', 'CHECKED_IN']
            },
            OR: [
              {
                checkInDate: {
                  lte: new Date()
                },
                checkOutDate: {
                  gte: new Date()
                }
              }
            ]
          },
          include: {
            guest: {
              select: {
                fullName: true,
                phone: true
              }
            }
          }
        },
        roomBlocks: {
          where: {
            startDate: {
              lte: new Date()
            },
            endDate: {
              gte: new Date()
            }
          }
        }
      },
      orderBy: {
        number: 'asc'
      }
    });
  }

  static async createRoom(data: CreateRoomData) {
    // Check if room number already exists
    const existingRoom = await prisma.room.findFirst({
      where: {
        hotelId: data.hotelId,
        number: data.number
      }
    });

    if (existingRoom) {
      throw new Error('Room number already exists');
    }

    return await prisma.room.create({
      data: {
        hotelId: data.hotelId,
        number: data.number,
        name: data.name,
        category: data.category,
        maxOccupancy: data.maxOccupancy,
        description: data.description,
        amenities: data.amenities || []
      }
    });
  }

  static async updateRoom(id: string, data: Partial<CreateRoomData>, hotelId: string) {
    // Verify room belongs to hotel
    const room = await prisma.room.findFirst({
      where: { id, hotelId }
    });

    if (!room) {
      throw new Error('Room not found');
    }

    return await prisma.room.update({
      where: { id },
      data
    });
  }

  static async deleteRoom(id: string, hotelId: string) {
    // Check for active reservations
    const activeReservations = await prisma.reservation.count({
      where: {
        roomId: id,
        status: {
          in: ['CONFIRMED', 'CHECKED_IN']
        }
      }
    });

    if (activeReservations > 0) {
      throw new Error('Cannot delete room with active reservations');
    }

    return await prisma.room.update({
      where: { id },
      data: { active: false }
    });
  }

  static async checkAvailability(hotelId: string, startDate: Date, endDate: Date) {
    const rooms = await prisma.room.findMany({
      where: {
        hotelId,
        active: true
      },
      include: {
        reservations: {
          where: {
            status: {
              in: ['CONFIRMED', 'CHECKED_IN']
            },
            OR: [
              {
                checkInDate: {
                  lte: endDate
                },
                checkOutDate: {
                  gte: startDate
                }
              }
            ]
          }
        },
        roomBlocks: {
          where: {
            startDate: {
              lte: endDate
            },
            endDate: {
              gte: startDate
            }
          }
        }
      }
    });

    return rooms.map(room => ({
      ...room,
      available: room.reservations.length === 0 && room.roomBlocks.length === 0
    }));
  }
}
```

### Utility Functions

#### src/utils/response.util.ts
```typescript
import { Response } from 'express';

interface ApiResponse {
  success: boolean;
  message?: string;
  data?: any;
  error?: string;
  timestamp: string;
}

export const responseUtil = {
  success: (res: Response, data: any = null, message: string = 'Success', statusCode: number = 200) => {
    const response: ApiResponse = {
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    };
    
    res.status(statusCode).json(response);
  },

  error: (res: Response, message: string = 'Internal server error', statusCode: number = 500) => {
    const response: ApiResponse = {
      success: false,
      error: message,
      timestamp: new Date().toISOString()
    };
    
    res.status(statusCode).json(response);
  }
};
```

#### src/middleware/error.middleware.ts
```typescript
import { Request, Response, NextFunction } from 'express';
import { responseUtil } from '../utils/response.util';

export const errorHandler = (error: any, req: Request, res: Response, next: NextFunction) => {
  console.error('❌ Error:', error);

  if (error.code === 'P2002') {
    // Prisma unique constraint error
    return responseUtil.error(res, 'Record already exists', 409);
  }

  if (error.code === 'P2025') {
    // Prisma record not found
    return responseUtil.error(res, 'Record not found', 404);
  }

  responseUtil.error(res, error.message || 'Internal server error', 500);
};
```

### API Routes

#### src/routes/auth.routes.ts
```typescript
import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validateLogin } from '../middleware/validation.middleware';

const router = Router();

router.post('/login', validateLogin, AuthController.login);
router.post('/refresh', AuthController.refresh);
router.post('/logout', AuthController.logout);

export default router;
```

#### src/routes/rooms.routes.ts
```typescript
import { Router } from 'express';
import { RoomsController } from '../controllers/rooms.controller';
import { requireRole } from '../middleware/auth.middleware';
import { UserRole } from '@prisma/client';

const router = Router();

router.get('/', RoomsController.getAllRooms);
router.get('/availability', RoomsController.checkAvailability);
router.post('/', requireRole([UserRole.ADMIN, UserRole.MANAGER]), RoomsController.createRoom);
router.put('/:id', requireRole([UserRole.ADMIN, UserRole.MANAGER]), RoomsController.updateRoom);
router.delete('/:id', requireRole([UserRole.ADMIN]), RoomsController.deleteRoom);

export default router;
```

### Validation Middleware

#### src/middleware/validation.middleware.ts
```typescript
import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { responseUtil } from '../utils/response.util';

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required()
});

export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
  const { error } = loginSchema.validate(req.body);
  
  if (error) {
    return responseUtil.error(res, error.details[0].message, 400);
  }
  
  next();
};
```

### TypeScript Configuration

#### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

### Getting Started Commands

```bash
# Install dependencies
npm install

# Set up database
npm run db:migrate
npm run db:seed

# Start development server
npm run dev

# Test the API
curl http://localhost:3001/health
```

### API Testing Examples

#### Login Request
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@demohotel.com.br",
    "password": "admin123"
  }'
```

#### Get Rooms (with token)
```bash
curl -X GET http://localhost:3001/api/rooms \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### Create Room
```bash
curl -X POST http://localhost:3001/api/rooms \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "number": "104",
    "category": "STANDARD",
    "maxOccupancy": 2,
    "description": "Standard room with garden view"
  }'
```

## Database Implementation

### Prisma Schema Setup

#### Initial Project Setup
```bash
# Initialize Node.js project
npm init -y

# Install Prisma
npm install prisma @prisma/client
npm install -D prisma

# Initialize Prisma
npx prisma init
```

#### Complete Prisma Schema (schema.prisma)
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Hotel {
  id        String   @id @default(cuid())
  name      String
  address   String?
  phone     String?
  email     String?
  settings  Json?    // Store hotel-specific configurations
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  rooms     Room[]
  users     User[]
  ratePlans RatePlan[]
  companies Company[]
  products  Product[]

  @@map("hotels")
}

model Room {
  id          String      @id @default(cuid())
  hotelId     String
  number      String      // Room number (e.g., "101", "A-5")
  name        String?     // Optional room name
  category    RoomCategory
  maxOccupancy Int        @default(2)
  description String?
  photos      String[]    // Array of photo URLs
  amenities   String[]    // Array of amenities
  active      Boolean     @default(true)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  // Relations
  hotel        Hotel @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  reservations Reservation[]
  roomBlocks   RoomBlock[]

  @@unique([hotelId, number])
  @@map("rooms")
}

model Guest {
  id          String    @id @default(cuid())
  fullName    String
  email       String?
  cpf         String?   @unique
  rg          String?
  passport    String?
  birthDate   DateTime?
  gender      Gender?
  phone       String?
  address     String?
  photoUrl    String?
  companyId   String?
  preferences Json?     // Store guest preferences as JSON
  notes       String?   // Internal staff notes
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt

  // Relations
  company      Company?      @relation(fields: [companyId], references: [id])
  reservations Reservation[]

  @@map("guests")
}

model Company {
  id        String   @id @default(cuid())
  hotelId   String
  name      String
  cnpj      String?  @unique
  email     String?
  phone     String?
  address   String?
  contact   String?  // Contact person name
  notes     String?
  active    Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  hotel  Hotel   @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  guests Guest[]

  @@map("companies")
}

model Reservation {
  id               String            @id @default(cuid())
  confirmationCode String            @unique
  guestId          String
  roomId           String
  ratePlanId       String?
  checkInDate      DateTime
  checkOutDate     DateTime
  adultsCount      Int               @default(1)
  childrenCount    Int               @default(0)
  totalAmount      Decimal           @db.Decimal(10, 2)
  status           ReservationStatus @default(CONFIRMED)
  salesChannel     SalesChannel      @default(WALK_IN)
  vehiclePlate     String?
  observations     String?
  checkedInAt      DateTime?
  checkedOutAt     DateTime?
  createdAt        DateTime          @default(now())
  updatedAt        DateTime          @updatedAt

  // Relations
  guest    Guest     @relation(fields: [guestId], references: [id])
  room     Room      @relation(fields: [roomId], references: [id])
  ratePlan RatePlan? @relation(fields: [ratePlanId], references: [id])
  folios   Folio[]

  @@map("reservations")
}

model RatePlan {
  id          String   @id @default(cuid())
  hotelId     String
  name        String
  description String?
  baseRate    Decimal  @db.Decimal(10, 2)
  category    RoomCategory?
  validFrom   DateTime?
  validTo     DateTime?
  active      Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  hotel        Hotel         @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  reservations Reservation[]

  @@map("rate_plans")
}

model Folio {
  id            String      @id @default(cuid())
  reservationId String
  folioNumber   String      @unique
  status        FolioStatus @default(OPEN)
  balance       Decimal     @db.Decimal(10, 2) @default(0)
  createdAt     DateTime    @default(now())
  updatedAt     DateTime    @updatedAt

  // Relations
  reservation  Reservation        @relation(fields: [reservationId], references: [id])
  transactions FolioTransaction[]

  @@map("folios")
}

model FolioTransaction {
  id              String            @id @default(cuid())
  folioId         String
  productId       String?
  paymentMethodId String?
  cashSessionId   String?
  type            TransactionType
  amount          Decimal           @db.Decimal(10, 2)
  quantity        Int               @default(1)
  description     String
  transactionDate DateTime          @default(now())
  createdBy       String
  createdAt       DateTime          @default(now())

  // Relations
  folio         Folio          @relation(fields: [folioId], references: [id], onDelete: Cascade)
  product       Product?       @relation(fields: [productId], references: [id])
  paymentMethod PaymentMethod? @relation(fields: [paymentMethodId], references: [id])
  cashSession   CashSession?   @relation(fields: [cashSessionId], references: [id])
  user          User           @relation(fields: [createdBy], references: [id])

  @@map("folio_transactions")
}

model Product {
  id          String   @id @default(cuid())
  hotelId     String
  name        String
  description String?
  price       Decimal  @db.Decimal(10, 2)
  category    String   // "minibar", "restaurant", "service", etc.
  active      Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  hotel        Hotel              @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  transactions FolioTransaction[]

  @@map("products")
}

model PaymentMethod {
  id          String   @id @default(cuid())
  name        String   // "Cash", "Credit Card", "Debit Card", "PIX", "Corporate"
  description String?
  active      Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  transactions FolioTransaction[]

  @@map("payment_methods")
}

model CashSession {
  id            String   @id @default(cuid())
  userId        String
  openingAmount Decimal  @db.Decimal(10, 2)
  closingAmount Decimal? @db.Decimal(10, 2)
  openedAt      DateTime @default(now())
  closedAt      DateTime?
  notes         String?

  // Relations
  user         User               @relation(fields: [userId], references: [id])
  transactions FolioTransaction[]

  @@map("cash_sessions")
}

model User {
  id        String   @id @default(cuid())
  hotelId   String
  email     String   @unique
  password  String   // Hashed password
  fullName  String
  role      UserRole @default(RECEPTIONIST)
  active    Boolean  @default(true)
  lastLogin DateTime?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  hotel            Hotel              @relation(fields: [hotelId], references: [id], onDelete: Cascade)
  cashSessions     CashSession[]
  folioTransactions FolioTransaction[]

  @@map("users")
}

model RoomBlock {
  id          String          @id @default(cuid())
  roomId      String
  startDate   DateTime
  endDate     DateTime
  reason      BlockReason
  description String?
  createdAt   DateTime        @default(now())
  updatedAt   DateTime        @updatedAt

  // Relations
  room Room @relation(fields: [roomId], references: [id], onDelete: Cascade)

  @@map("room_blocks")
}

// Enums
enum RoomCategory {
  STANDARD
  SUPERIOR
  SUITE
  CHALET
  APARTMENT
}

enum Gender {
  MALE
  FEMALE
  OTHER
  PREFER_NOT_TO_SAY
}

enum ReservationStatus {
  PRE_RESERVATION
  CONFIRMED
  CHECKED_IN
  CHECKED_OUT
  CANCELLED
  NO_SHOW
  WAITING_LIST
}

enum SalesChannel {
  WALK_IN
  PHONE
  WEBSITE
  BOOKING_COM
  AIRBNB
  EXPEDIA
  CORPORATE
  AGENT
  OTHER
}

enum FolioStatus {
  OPEN
  CLOSED
  TRANSFERRED
}

enum TransactionType {
  CHARGE
  PAYMENT
  ADJUSTMENT
  TRANSFER
}

enum UserRole {
  ADMIN
  MANAGER
  RECEPTIONIST
  HOUSEKEEPING
  CASHIER
}

enum BlockReason {
  MAINTENANCE
  OUT_OF_ORDER
  RENOVATION
  STAFF_USE
  OTHER
}
```

#### Environment Configuration (.env)
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/hotel_pms?schema=public"

# JWT
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_REFRESH_SECRET="your-refresh-secret-key-here"

# Application
PORT=3001
NODE_ENV=development

# File Upload
UPLOAD_DIR="./uploads"
MAX_FILE_SIZE=5242880 # 5MB
```

#### Database Migration Commands
```bash
# Generate migration
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# View database in Prisma Studio
npx prisma studio

# Reset database (development only)
npx prisma migrate reset
```

### Initial Seed Data Script

#### seeds/seed.ts
```typescript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create hotel
  const hotel = await prisma.hotel.create({
    data: {
      name: 'Demo Hotel & Pousada',
      address: 'Rua das Flores, 123 - Centro',
      phone: '+55 11 99999-9999',
      email: 'contato@demohotel.com.br',
      settings: {
        timezone: 'America/Sao_Paulo',
        currency: 'BRL',
        checkInTime: '14:00',
        checkOutTime: '12:00'
      }
    }
  });

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.create({
    data: {
      hotelId: hotel.id,
      email: 'admin@demohotel.com.br',
      password: hashedPassword,
      fullName: 'Administrator',
      role: 'ADMIN'
    }
  });

  // Create payment methods
  const paymentMethods = await prisma.paymentMethod.createMany({
    data: [
      { name: 'Dinheiro', description: 'Pagamento em espécie' },
      { name: 'Cartão de Crédito', description: 'Visa, Master, Elo' },
      { name: 'Cartão de Débito', description: 'Débito em conta' },
      { name: 'PIX', description: 'Transferência instantânea' },
      { name: 'Faturado', description: 'Cobrança posterior' }
    ]
  });

  // Create rooms
  const rooms = await prisma.room.createMany({
    data: [
      { hotelId: hotel.id, number: '101', category: 'STANDARD', maxOccupancy: 2 },
      { hotelId: hotel.id, number: '102', category: 'STANDARD', maxOccupancy: 2 },
      { hotelId: hotel.id, number: '103', category: 'STANDARD', maxOccupancy: 3 },
      { hotelId: hotel.id, number: '201', category: 'SUPERIOR', maxOccupancy: 2 },
      { hotelId: hotel.id, number: '202', category: 'SUPERIOR', maxOccupancy: 2 },
      { hotelId: hotel.id, number: '301', category: 'SUITE', maxOccupancy: 4 },
      { hotelId: hotel.id, number: 'Chalé A', category: 'CHALET', maxOccupancy: 6 },
      { hotelId: hotel.id, number: 'Chalé B', category: 'CHALET', maxOccupancy: 6 }
    ]
  });

  // Create rate plans
  await prisma.ratePlan.createMany({
    data: [
      {
        hotelId: hotel.id,
        name: 'Tarifa Balcão',
        description: 'Tarifa padrão de balcão',
        baseRate: 150.00,
        category: 'STANDARD'
      },
      {
        hotelId: hotel.id,
        name: 'Tarifa Superior',
        description: 'Tarifa para quartos superiores',
        baseRate: 200.00,
        category: 'SUPERIOR'
      },
      {
        hotelId: hotel.id,
        name: 'Tarifa Suíte',
        description: 'Tarifa para suítes',
        baseRate: 350.00,
        category: 'SUITE'
      },
      {
        hotelId: hotel.id,
        name: 'Tarifa Chalé',
        description: 'Tarifa para chalés',
        baseRate: 450.00,
        category: 'CHALET'
      }
    ]
  });

  // Create sample products
  await prisma.product.createMany({
    data: [
      { hotelId: hotel.id, name: 'Água Mineral 500ml', price: 5.00, category: 'minibar' },
      { hotelId: hotel.id, name: 'Refrigerante Lata', price: 8.00, category: 'minibar' },
      { hotelId: hotel.id, name: 'Cerveja Long Neck', price: 12.00, category: 'minibar' },
      { hotelId: hotel.id, name: 'Café da Manhã', price: 25.00, category: 'restaurant' },
      { hotelId: hotel.id, name: 'Lavanderia (peça)', price: 15.00, category: 'service' },
      { hotelId: hotel.id, name: 'Late Check-out', price: 50.00, category: 'service' }
    ]
  });

  console.log('✅ Database seeding completed!');
  console.log(`🏨 Hotel created: ${hotel.name}`);
  console.log('👤 Admin user: admin@demohotel.com.br / admin123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

#### Package.json Scripts
```json
{
  "scripts": {
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio",
    "db:seed": "tsx seeds/seed.ts",
    "db:reset": "prisma migrate reset && npm run db:seed"
  }
}
```

## Security Considerations

### Authentication & Authorization
- JWT token-based authentication with refresh tokens
- Role-based access control (RBAC)
- Session timeout and automatic logout
- Password complexity requirements

### Data Protection
- Encryption of sensitive guest data
- GDPR compliance for guest information
- Secure file upload for guest photos
- Regular database backups

### API Security
- Rate limiting on all endpoints
- Input validation and sanitization
- SQL injection prevention
- CORS configuration for frontend access