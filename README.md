# Hotel Property Management System (PMS) 🏨

A comprehensive Hotel Property Management System built with Node.js, TypeScript, Express, and Prisma. This system provides complete hotel operation management including reservations, guest management, room management, billing (folio system), cash session management, and real-time analytics.

## 🚀 Recent Updates

### ✨ Latest Features (Current Version)
- **🔧 Enhanced Testing Suite** - Comprehensive tests for folio and cash session management
- **📖 Complete API Documentation** - Interactive Swagger/OpenAPI docs at `/api-docs/`
- **🧪 Advanced Test Coverage** - Automated testing for all new implementations
- **📚 Testing Documentation** - Complete API testing guide and procedures
- **🔄 Git Workflow** - Proper version control with detailed commit history

## 🚀 Features

### Core Functionality
- **🔐 Authentication System** - JWT-based authentication with role-based access control
- **🏠 Room Management** - Complete CRUD operations, availability checking, status management
- **👥 Guest Management** - Guest profiles, search functionality, history tracking
- **📅 Reservation System** - Booking management, check-in/check-out, occupancy calendar
- **📊 Dashboard Analytics** - Real-time statistics, occupancy trends, revenue analytics
- **💰 Folio Management** - Advanced guest billing system with automatic charges
- **💵 Cash Session Management** - Staff cash handling with reconciliation

### Advanced Features
- **📖 API Documentation** - Interactive Swagger/OpenAPI documentation
- **🧪 Comprehensive Testing** - Complete test suite with Jest and Supertest
- **🔒 Security** - Rate limiting, CORS, Helmet security headers
- **🏗️ Multi-tenant Architecture** - Hotel isolation and role-based permissions
- **⚡ Real-time Updates** - Live dashboard updates and notifications

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **TypeScript** - Type-safe JavaScript
- **Express.js** - Web framework
- **Prisma** - Database ORM
- **PostgreSQL** - Primary database
- **JWT** - Authentication tokens
- **Joi** - Input validation

### Testing & Documentation
- **Jest** - Testing framework
- **Supertest** - HTTP testing
- **Swagger/OpenAPI** - API documentation
- **ESLint** - Code linting
- **Prettier** - Code formatting

### Development Tools
- **Nodemon** - Development server
- **ts-node** - TypeScript execution
- **Git** - Version control

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database
- npm or yarn package manager

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd PMS
   ```

2. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Environment configuration**
   ```bash
   cp .env.example .env
   ```
   
   Configure your `.env` file:
   ```env
   # Database
   DATABASE_URL="postgresql://username:password@localhost:5432/hotel_pms?schema=public"
   
   # JWT Secrets
   JWT_SECRET="your-super-secret-jwt-key"
   JWT_REFRESH_SECRET="your-refresh-secret-key"
   
   # Application
   PORT=3002
   NODE_ENV=development
   
   # Frontend URL
   FRONTEND_URL="http://localhost:3000"
   ```

4. **Database setup**
   ```bash
   npx prisma migrate dev
   npx prisma generate
   npm run seed
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

## 🏃‍♂️ Running the Application

### Development Mode
```bash
npm run dev
```
Server runs on: `http://localhost:3002`

### Production Mode
```bash
npm run build
npm start
```

### Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test suites
npm test -- tests/controllers/folio.test.ts
npm test -- tests/controllers/cashSession.test.ts
npm test -- tests/controllers/swagger.test.ts
```

### API Documentation
```bash
# View interactive API documentation
# After starting the server, visit:
http://localhost:3002/api-docs/
```

## 📚 API Documentation

Interactive API documentation is available at:
**http://localhost:3002/api-docs/**

### API Endpoints Overview

#### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user profile

#### Room Management
- `GET /api/rooms` - Get all rooms
- `GET /api/rooms/availability` - Check room availability
- `POST /api/rooms` - Create new room
- `PUT /api/rooms/:id` - Update room
- `PATCH /api/rooms/:id/status` - Update room status
- `DELETE /api/rooms/:id` - Delete room

#### Guest Management
- `GET /api/guests` - Get all guests
- `GET /api/guests/search` - Search guests
- `POST /api/guests` - Create new guest
- `PUT /api/guests/:id` - Update guest
- `GET /api/guests/:id/history` - Get guest history

#### Reservations
- `GET /api/reservations` - Get all reservations
- `GET /api/reservations/occupancy-calendar` - Get occupancy calendar
- `POST /api/reservations` - Create new reservation
- `POST /api/reservations/:id/checkin` - Check-in guest
- `POST /api/reservations/:id/checkout` - Check-out guest
- `PATCH /api/reservations/:id/cancel` - Cancel reservation

#### Folio Management (Billing)
- `GET /api/folios/reservation/:reservationId` - Get folio for reservation
- `POST /api/folios/:folioId/charges` - Add charge to folio
- `POST /api/folios/:folioId/payments` - Add payment to folio
- `GET /api/folios/:folioId/statement` - Generate folio statement
- `POST /api/folios/transfer` - Transfer charges between folios

#### Cash Session Management
- `GET /api/cash-sessions/current` - Get current cash session
- `POST /api/cash-sessions/open` - Open new cash session
- `POST /api/cash-sessions/close` - Close current session
- `GET /api/cash-sessions/history` - Get session history

#### Dashboard Analytics
- `GET /api/dashboard/overview` - Get dashboard overview
- `GET /api/dashboard/room-status` - Get room status grid
- `GET /api/dashboard/daily-stats` - Get daily statistics
- `GET /api/dashboard/occupancy-trend` - Get occupancy trend

## 🧪 Testing Strategy

### Test Coverage
- **Unit Tests** - Controllers, services, utilities
- **Integration Tests** - API endpoints, middleware
- **Database Tests** - Prisma operations, data integrity
- **Authentication Tests** - JWT tokens, role-based access

### Test Files Structure
```
tests/
├── controllers/
│   ├── auth.test.ts
│   ├── rooms.test.ts
│   ├── guests.test.ts
│   ├── reservations.test.ts
│   ├── dashboard.test.ts
│   ├── folio.test.ts
│   └── cashSession.test.ts
├── middleware/
│   ├── auth.test.ts
│   ├── validation.test.ts
│   └── error.test.ts
├── utils/
│   ├── jwt.test.ts
│   ├── response.test.ts
│   └── validation.test.ts
└── setup/
    ├── testSetup.ts
    └── testDatabase.ts
```

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── swagger.config.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── rooms.controller.ts
│   │   ├── guests.controller.ts
│   │   ├── reservations.controller.ts
│   │   ├── dashboard.controller.ts
│   │   ├── folio.controller.ts
│   │   └── cashSession.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── rooms.service.ts
│   │   ├── guests.service.ts
│   │   ├── reservations.service.ts
│   │   ├── dashboard.service.ts
│   │   ├── folio.service.ts
│   │   └── cashSession.service.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── rooms.routes.ts
│   │   ├── guests.routes.ts
│   │   ├── reservations.routes.ts
│   │   ├── dashboard.routes.ts
│   │   ├── folio.routes.ts
│   │   └── cashSession.routes.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── validation.middleware.ts
│   │   └── error.middleware.ts
│   ├── utils/
│   │   ├── jwt.util.ts
│   │   ├── response.util.ts
│   │   └── validation.util.ts
│   ├── types/
│   │   └── index.ts
│   ├── prisma.ts
│   └── app.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── tests/
│   ├── controllers/
│   │   ├── auth.test.ts
│   │   ├── rooms.test.ts
│   │   ├── guests.test.ts
│   │   ├── reservations.test.ts
│   │   ├── dashboard.test.ts
│   │   ├── folio.test.ts
│   │   ├── cashSession.test.ts
│   │   └── swagger.test.ts
│   ├── middleware/
│   ├── utils/
│   ├── setup.ts
│   └── testUtils.ts
├── package.json
├── tsconfig.json
└── .env
```

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Role-Based Access Control** - Different permission levels
- **Rate Limiting** - Prevents API abuse
- **CORS Protection** - Cross-origin request security
- **Helmet Security Headers** - Additional security layers
- **Input Validation** - Joi schema validation
- **SQL Injection Protection** - Prisma ORM safety

## 📊 Database Schema

### Core Entities
- **Hotels** - Multi-tenant support
- **Users** - Staff and admin accounts
- **Rooms** - Room inventory management
- **Guests** - Guest profiles and information
- **Reservations** - Booking and stay management
- **Folios** - Guest billing and charges
- **Cash Sessions** - Staff cash management

### Key Relationships
- Hotels → Users (One-to-Many)
- Hotels → Rooms (One-to-Many)
- Hotels → Guests (One-to-Many)
- Guests → Reservations (One-to-Many)
- Reservations → Folios (One-to-One)
- Users → Cash Sessions (One-to-Many)

## 🚀 Deployment

### Environment Variables for Production
```env
NODE_ENV=production
PORT=3002
DATABASE_URL="your-production-database-url"
JWT_SECRET="your-production-jwt-secret"
JWT_REFRESH_SECRET="your-production-refresh-secret"
FRONTEND_URL="your-frontend-domain"
```

### Build for Production
```bash
npm run build
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Make your changes
4. Add tests for new functionality
5. Run the test suite (`npm test`)
6. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
7. Push to the branch (`git push origin feature/AmazingFeature`)
8. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📚 Documentação

- [Documentação Completa](./DOCUMENTATION.md) - Guia completo do sistema
- [Handbook Byterover](./BYTEROVER_HANDBOOK.md) - Guia técnico detalhado

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Email: support@hotel-pms.com

## 🎯 Roadmap

### ✅ **Frontend Implementado (85%)**
- ✅ **Autenticação** - Login funcional com JWT
- ✅ **Dashboard completo** - Estatísticas em tempo real e gráficos
- ✅ **Layout responsivo** - Sidebar e navegação com indicadores ativos
- ✅ **Gestão de Quartos** - CRUD completo com modal de criação/edição
- ✅ **Gestão de Hóspedes** - CRUD completo com formulário detalhado
- ✅ **Gestão de Reservas** - Listagem com filtros e ações (check-in/out)
- ✅ **Sistema de Folio** - Visualização de faturamento e transações
- ✅ **Sessões de Caixa** - Controle de caixa para funcionários
- 🚧 **Modais avançados** - Alguns modais de criação/edição ainda em desenvolvimento

### Upcoming Features
- [ ] Modais de criação de reservas e transações
- [ ] Real-time notifications
- [ ] Mobile application
- [ ] Advanced reporting system
- [ ] Integration with payment gateways
- [ ] Multi-language support
- [ ] Advanced analytics and business intelligence

---

**Hotel PMS** - Complete Hotel Management Solution 🏨✨