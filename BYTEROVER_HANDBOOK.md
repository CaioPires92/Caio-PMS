# BYTEROVER HANDBOOK - Hotel Property Management System (PMS)

*Generated: 2024-12-19*
*Project: Hotel PMS - Full-Stack Web Application*
*Architecture: Microservices with REST API*

---

## 🏗️ LAYER 1: SYSTEM OVERVIEW

### Project Purpose
Comprehensive Hotel Property Management System built for complete hotel operation management including reservations, guest management, room management, billing (folio system), cash session management, and real-time analytics. Enterprise-grade solution with multi-tenant architecture and role-based access control.

### Technology Stack

**Backend (Node.js/TypeScript)**
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with middleware stack
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with bcryptjs
- **Validation**: Joi schema validation
- **Documentation**: Swagger/OpenAPI 3.0
- **Testing**: Jest + Supertest
- **Security**: Helmet, CORS, Rate Limiting

**Frontend (Next.js/React)**
- **Framework**: Next.js 14 with TypeScript
- **UI Library**: React 18 with Tailwind CSS
- **State Management**: React Query (TanStack)
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for analytics
- **Testing**: Jest + React Testing Library + Playwright
- **Icons**: Lucide React

**Infrastructure**
- **Containerization**: Docker Compose
- **Development**: Hot reload, TypeScript compilation
- **CI/CD**: Automated testing and deployment pipelines

### Architecture Pattern
**Layered Architecture with Service-Oriented Design**
- **Presentation Layer**: Next.js frontend with component-based UI
- **API Layer**: Express.js REST API with OpenAPI documentation
- **Business Logic Layer**: Service classes with domain logic
- **Data Access Layer**: Prisma ORM with PostgreSQL
- **Security Layer**: JWT authentication with role-based authorization

### Key Technical Decisions
- Multi-tenant architecture with hotel isolation
- RESTful API design with comprehensive Swagger documentation
- Type-safe development with TypeScript across full stack
- Comprehensive testing strategy (unit, integration, e2e)
- Real-time updates capability for dashboard analytics
- Microservices-ready architecture with clear separation of concerns

---

## 🗺️ LAYER 2: MODULE MAP

### Core Business Modules

#### 🔐 Authentication & Authorization
- **Location**: `backend/src/controllers/auth.controller.ts`, `backend/src/services/auth.service.ts`
- **Responsibility**: JWT-based authentication, role-based access control (ADMIN, MANAGER, RECEPTIONIST)
- **Key Features**: Login/logout, user profile management, token validation
- **Frontend**: `frontend/src/contexts/auth-context.tsx`, `frontend/src/app/login/`

#### 🏠 Room Management
- **Location**: `backend/src/controllers/rooms.controller.ts`, `backend/src/services/room.service.ts`
- **Responsibility**: Room CRUD operations, availability checking, status management
- **Key Features**: Room categories (STANDARD, SUPERIOR, SUITE, CHALET, APARTMENT), status tracking (AVAILABLE, OCCUPIED, OUT_OF_ORDER, MAINTENANCE, DIRTY)
- **Frontend**: `frontend/src/app/rooms/`, `frontend/src/components/rooms/`

#### 👥 Guest Management
- **Location**: `backend/src/controllers/guests.controller.ts`, `backend/src/services/guest.service.ts`
- **Responsibility**: Guest profiles, search functionality, history tracking
- **Key Features**: Guest registration, profile management, preferences, notes
- **Frontend**: `frontend/src/app/guests/`, `frontend/src/components/guests/`

#### 📅 Reservation System
- **Location**: `backend/src/controllers/reservations.controller.ts`, `backend/src/services/reservation.service.ts`
- **Responsibility**: Booking management, check-in/check-out, occupancy calendar
- **Key Features**: Reservation status tracking (CONFIRMED, CHECKED_IN, CHECKED_OUT, CANCELLED, NO_SHOW)
- **Frontend**: `frontend/src/app/reservations/`, `frontend/src/components/reservations/`

#### 💰 Folio Management
- **Location**: `backend/src/controllers/folio.controller.ts`, `backend/src/services/folio.service.ts`
- **Responsibility**: Advanced guest billing system with automatic charges
- **Key Features**: Charge management, payment processing, bill generation, payment methods
- **Frontend**: `frontend/src/app/folio/`

#### 💵 Cash Session Management
- **Location**: `backend/src/controllers/cashSession.controller.ts`, `backend/src/services/cashSession.service.ts`
- **Responsibility**: Staff cash handling with reconciliation
- **Key Features**: Session opening/closing, cash tracking, reconciliation reports
- **Frontend**: `frontend/src/app/cash-sessions/`

#### 📊 Dashboard Analytics
- **Location**: `backend/src/controllers/dashboard.controller.ts`, `backend/src/services/dashboard.service.ts`
- **Responsibility**: Real-time statistics, occupancy trends, revenue analytics
- **Key Features**: KPI tracking, occupancy charts, revenue reports, activity feeds
- **Frontend**: `frontend/src/app/dashboard/`, `frontend/src/components/dashboard/`

### Data Layer

#### 🗄️ Database Schema (Prisma)
- **Location**: `backend/prisma/schema.prisma`
- **Responsibility**: Multi-tenant data model with hotel isolation
- **Key Entities**: Hotel, User, Room, Guest, Reservation, Folio, CashSession
- **Features**: Soft deletes, timestamps, relationships, indexes

#### 🔧 Database Services
- **Location**: `backend/src/prisma.ts`
- **Responsibility**: Database connection and client management
- **Features**: Connection pooling, error handling, transaction support

### Utility Modules

#### 🛡️ Security Middleware
- **Location**: `backend/src/middleware/`
- **Modules**: `auth.middleware.ts`, `validation.middleware.ts`, `error.middleware.ts`
- **Responsibility**: Request validation, authentication, error handling

#### 🔧 Utilities
- **Location**: `backend/src/utils/`
- **Modules**: `jwt.util.ts`, `response.util.ts`, `validation.util.ts`
- **Responsibility**: JWT operations, standardized responses, validation helpers

#### 📡 API Client
- **Location**: `frontend/src/lib/api-client.ts`
- **Responsibility**: Centralized HTTP client with authentication
- **Features**: Request/response interceptors, error handling, token management

---

## 🔌 LAYER 3: INTEGRATION GUIDE

### API Endpoints Structure

#### Public Endpoints
- `POST /api/auth/login` - User authentication
- `POST /api/auth/logout` - User logout
- `GET /health` - Health check endpoint
- `GET /api-docs` - Interactive API documentation

#### Protected Endpoints (Require JWT)
- `GET /api/auth/me` - Current user profile
- `GET|POST|PUT|DELETE /api/rooms` - Room management
- `GET|POST|PUT|DELETE /api/guests` - Guest management
- `GET|POST|PUT|DELETE /api/reservations` - Reservation management
- `GET|POST|PUT|DELETE /api/folios` - Folio management
- `GET|POST|PUT|DELETE /api/cash-sessions` - Cash session management
- `GET /api/dashboard/*` - Dashboard analytics endpoints

### Authentication Flow
1. **Login**: `POST /api/auth/login` with email/password
2. **Token Storage**: JWT stored in frontend context
3. **Request Authorization**: Bearer token in Authorization header
4. **Role Validation**: Middleware checks user role for protected operations
5. **Token Refresh**: Automatic token validation on each request

### Database Integration
- **ORM**: Prisma with PostgreSQL
- **Migrations**: `prisma migrate dev` for schema changes
- **Seeding**: `npm run db:seed` for initial data
- **Studio**: `prisma studio` for database GUI

### Frontend-Backend Communication
- **HTTP Client**: Axios with React Query for state management
- **Error Handling**: Centralized error responses with user-friendly messages
- **Loading States**: React Query handles loading and caching
- **Real-time Updates**: Polling strategy for dashboard updates

### External Integrations
- **Swagger UI**: Interactive API documentation at `/api-docs`
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configured for frontend domain
- **Security Headers**: Helmet.js for security best practices

### Configuration Files
- **Backend**: `.env` for environment variables
- **Frontend**: `next.config.js` for Next.js configuration
- **Database**: `prisma/schema.prisma` for data model
- **Docker**: `docker-compose.yml` for containerization
- **Testing**: `jest.config.js` for test configuration

### Development Workflow
1. **Backend**: `npm run dev` (nodemon with TypeScript)
2. **Frontend**: `npm run dev` (Next.js development server)
3. **Database**: `docker-compose up` for PostgreSQL
4. **Testing**: `npm test` for unit tests, `npm run test:e2e` for end-to-end
5. **Documentation**: Auto-generated from JSDoc comments

---

## 🚀 LAYER 4: EXTENSION POINTS

### Design Patterns Implemented

#### 🏗️ Service Layer Pattern
- **Location**: `backend/src/services/`
- **Purpose**: Business logic separation from controllers
- **Extension**: Add new services for additional business domains
- **Example**: Create `billing.service.ts` for advanced billing features

#### 🛡️ Middleware Pattern
- **Location**: `backend/src/middleware/`
- **Purpose**: Request/response processing pipeline
- **Extension**: Add custom middleware for logging, caching, or custom validation
- **Example**: Create `audit.middleware.ts` for action logging

#### 🎯 Repository Pattern (via Prisma)
- **Location**: Service layer database operations
- **Purpose**: Data access abstraction
- **Extension**: Add custom database operations or caching layers
- **Example**: Implement Redis caching for frequently accessed data

#### 🔧 Factory Pattern
- **Location**: `backend/src/utils/response.util.ts`
- **Purpose**: Standardized response creation
- **Extension**: Add response formatters for different content types
- **Example**: Create XML or CSV response formatters

### Customization Areas

#### 🎨 Frontend Theming
- **Location**: `frontend/src/app/globals.css`, Tailwind configuration
- **Extension**: Custom themes, brand colors, component styling
- **Pattern**: CSS custom properties for dynamic theming

#### 📊 Dashboard Widgets
- **Location**: `frontend/src/components/dashboard/`
- **Extension**: Custom analytics widgets and charts
- **Pattern**: Component composition with data hooks

#### 🔐 Authentication Providers
- **Location**: `backend/src/services/auth.service.ts`
- **Extension**: OAuth, LDAP, or SSO integration
- **Pattern**: Strategy pattern for multiple auth methods

#### 📧 Notification System
- **Extension Point**: Add notification service for email, SMS, or push notifications
- **Integration**: Event-driven architecture for reservation confirmations, reminders
- **Pattern**: Observer pattern for event handling

#### 💳 Payment Gateways
- **Location**: `backend/src/services/folio.service.ts`
- **Extension**: Stripe, PayPal, or local payment processor integration
- **Pattern**: Adapter pattern for different payment providers

#### 📱 Mobile API
- **Extension Point**: Mobile-specific endpoints for React Native or Flutter apps
- **Location**: Add `mobile` routes with optimized responses
- **Pattern**: API versioning for different client types

### Plugin Architecture Opportunities

#### 🔌 Room Type Plugins
- **Purpose**: Custom room categories and pricing rules
- **Implementation**: Dynamic room type registration
- **Extension**: Conference rooms, event spaces, amenity packages

#### 📈 Reporting Plugins
- **Purpose**: Custom report generation and export formats
- **Implementation**: Report builder with template system
- **Extension**: Financial reports, occupancy analytics, guest preferences

#### 🌐 Integration Plugins
- **Purpose**: Third-party service integrations
- **Implementation**: Webhook system for external notifications
- **Extension**: Channel managers, accounting software, CRM systems

### Performance Optimization Points

#### ⚡ Caching Strategy
- **Redis Integration**: Session storage, frequently accessed data
- **Query Optimization**: Database indexes, query caching
- **CDN Integration**: Static asset delivery, image optimization

#### 📊 Database Scaling
- **Read Replicas**: Separate read/write database connections
- **Partitioning**: Date-based partitioning for historical data
- **Indexing**: Optimize queries for large datasets

#### 🚀 API Performance
- **Rate Limiting**: Configurable limits per user role
- **Response Compression**: Gzip compression for large responses
- **Pagination**: Cursor-based pagination for large datasets

### Security Enhancement Areas

#### 🔒 Advanced Authentication
- **Multi-Factor Authentication**: TOTP, SMS verification
- **Session Management**: Advanced session controls, concurrent login limits
- **Audit Logging**: Comprehensive action logging and monitoring

#### 🛡️ Data Protection
- **Encryption**: Field-level encryption for sensitive data
- **Backup Strategy**: Automated backups with encryption
- **GDPR Compliance**: Data anonymization and deletion workflows

---

## 📋 IMPLEMENTATION CHECKLIST

### ✅ Architecture Documented
- [x] Layered architecture with service-oriented design identified
- [x] Technology stack comprehensively mapped
- [x] Multi-tenant architecture with hotel isolation documented
- [x] RESTful API design with OpenAPI documentation confirmed

### ✅ Core Modules Mapped
- [x] Authentication & Authorization module documented
- [x] Room Management module documented
- [x] Guest Management module documented
- [x] Reservation System module documented
- [x] Folio Management module documented
- [x] Cash Session Management module documented
- [x] Dashboard Analytics module documented
- [x] Database schema and utilities documented

### ✅ APIs Identified
- [x] Public endpoints (auth, health, docs) documented
- [x] Protected endpoints with JWT authentication documented
- [x] Role-based access control patterns identified
- [x] Frontend-backend communication patterns documented
- [x] External integrations (Swagger, security) documented

### ✅ Extension Points Found
- [x] Service layer pattern for business logic extension
- [x] Middleware pattern for request processing
- [x] Repository pattern via Prisma for data access
- [x] Factory pattern for response standardization
- [x] Plugin architecture opportunities identified
- [x] Performance optimization points documented
- [x] Security enhancement areas identified

---

*This handbook serves as the definitive guide for AI agents and developers working on the Hotel PMS project. It provides comprehensive context for efficient navigation, feature development, and system extension.*