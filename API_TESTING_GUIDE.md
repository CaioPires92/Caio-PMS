# Hotel PMS API Testing Guide 🧪

This guide provides comprehensive information on testing the Hotel Property Management System API, including automated tests, manual testing procedures, and API documentation validation.

## 🏗️ Testing Architecture

### Test Framework
- **Jest** - Main testing framework
- **Supertest** - HTTP API testing
- **TypeScript** - Type-safe test development
- **Prisma** - Database testing utilities

### Test Categories
1. **Unit Tests** - Individual functions and utilities
2. **Integration Tests** - API endpoints and workflows
3. **Service Tests** - Business logic validation
4. **Documentation Tests** - API documentation validation

## 📁 Test Structure

```
tests/
├── controllers/           # API endpoint tests
│   ├── auth.test.ts      # Authentication endpoints
│   ├── rooms.test.ts     # Room management
│   ├── guests.test.ts    # Guest management
│   ├── reservations.test.ts # Reservation system
│   ├── dashboard.test.ts # Analytics dashboard
│   ├── folio.test.ts     # Billing system
│   ├── cashSession.test.ts # Cash management
│   └── swagger.test.ts   # API documentation
├── middleware/           # Middleware tests
│   └── middleware.test.ts
├── utils/               # Utility function tests
│   └── utils.test.ts
├── setup.ts            # Test environment setup
└── testUtils.ts        # Test helpers and utilities
```

## 🚀 Running Tests

### All Tests
```bash
npm test
```

### Specific Test Categories
```bash
# Controller tests only
npm test tests/controllers

# Specific test file
npm test tests/controllers/auth.test.ts

# Tests with coverage
npm run test:coverage

# Watch mode for development
npm run test:watch
```

### Test Environment Variables
```env
NODE_ENV=test
DATABASE_URL=\"postgresql://username:password@localhost:5432/hotel_pms_test\"
JWT_SECRET=\"test-jwt-secret\"
JWT_REFRESH_SECRET=\"test-refresh-secret\"
```

## 📊 Test Coverage

### Current Coverage Areas

#### ✅ Authentication System
- User login/logout
- JWT token generation/validation
- Refresh token mechanism
- Role-based access control
- Session management

#### ✅ Room Management
- CRUD operations
- Room availability checking
- Status updates
- Category filtering
- Occupancy validation

#### ✅ Guest Management
- Guest profile creation/updates
- Search functionality
- History tracking
- Document validation
- Preference management

#### ✅ Reservation System
- Booking creation/modification
- Check-in/check-out processes
- Cancellation handling
- Occupancy calendar
- Status transitions

#### ✅ Folio Management (Billing)
- Charge creation and management
- Payment processing
- Statement generation
- Charge transfers
- Balance calculations
- Product and service billing

#### ✅ Cash Session Management
- Session opening/closing
- Cash reconciliation
- Transaction tracking
- User session isolation
- Variance calculations

#### ✅ Dashboard Analytics
- Real-time statistics
- Occupancy trends
- Revenue analytics
- Room status grids
- Daily statistics

#### ✅ API Documentation
- Swagger/OpenAPI validation
- Schema verification
- Documentation completeness
- Interactive features
- Security documentation

### Coverage Metrics
- **Controllers**: 100% endpoint coverage
- **Services**: Core business logic tested
- **Middleware**: Authentication and validation
- **Utilities**: Helper functions and validators
- **Documentation**: Complete API specification

## 🔍 Manual Testing Procedures

### Authentication Flow Testing

1. **User Login**
   ```http
   POST /api/auth/login
   Content-Type: application/json
   
   {
     \"email\": \"admin@hotel.com\",
     \"password\": \"admin123\"
   }
   ```

2. **Token Validation**
   ```http
   GET /api/auth/me
   Authorization: Bearer <access_token>
   ```

3. **Token Refresh**
   ```http
   POST /api/auth/refresh
   Content-Type: application/json
   
   {
     \"refreshToken\": \"<refresh_token>\"
   }
   ```

### Room Management Testing

1. **Get All Rooms**
   ```http
   GET /api/rooms
   Authorization: Bearer <token>
   ```

2. **Check Availability**
   ```http
   GET /api/rooms/availability?startDate=2024-12-01&endDate=2024-12-03
   Authorization: Bearer <token>
   ```

3. **Create Room**
   ```http
   POST /api/rooms
   Authorization: Bearer <token>
   Content-Type: application/json
   
   {
     \"number\": \"101\",
     \"category\": \"STANDARD\",
     \"maxOccupancy\": 2,
     \"description\": \"Standard room with city view\"
   }
   ```

### Folio Management Testing

1. **Get Folio for Reservation**
   ```http
   GET /api/folios/reservation/{reservationId}
   Authorization: Bearer <token>
   ```

2. **Add Charge**
   ```http
   POST /api/folios/{folioId}/charges
   Authorization: Bearer <token>
   Content-Type: application/json
   
   {
     \"amount\": 25.50,
     \"description\": \"Room service\",
     \"quantity\": 1
   }
   ```

3. **Add Payment**
   ```http
   POST /api/folios/{folioId}/payments
   Authorization: Bearer <token>
   Content-Type: application/json
   
   {
     \"amount\": 100.00,
     \"paymentMethodId\": \"cash\",
     \"reference\": \"CASH-001\"
   }
   ```

### Cash Session Testing

1. **Open Session**
   ```http
   POST /api/cash-sessions/open
   Authorization: Bearer <token>
   Content-Type: application/json
   
   {
     \"openingAmount\": 200.00,
     \"notes\": \"Morning shift start\"
   }
   ```

2. **Get Current Session**
   ```http
   GET /api/cash-sessions/current
   Authorization: Bearer <token>
   ```

3. **Close Session**
   ```http
   POST /api/cash-sessions/close
   Authorization: Bearer <token>
   Content-Type: application/json
   
   {
     \"closingAmount\": 250.00,
     \"notes\": \"End of shift\"
   }
   ```

## 🧪 Test Data Management

### Test Users
```typescript
const testUsers = {
  admin: {
    email: 'admin@hotel.com',
    password: 'admin123',
    role: 'ADMIN'
  },
  manager: {
    email: 'manager@hotel.com',
    password: 'manager123',
    role: 'MANAGER'
  },
  receptionist: {
    email: 'receptionist@hotel.com',
    password: 'receptionist123',
    role: 'RECEPTIONIST'
  }
};
```

### Test Database Setup
- Isolated test database
- Automatic cleanup between tests
- Seeded with essential data
- Transaction-based test isolation

## 📖 API Documentation Testing

### Swagger UI Validation
- Interactive documentation accessibility
- \"Try it out\" functionality
- Request/response examples
- Authentication integration
- Error response documentation

### OpenAPI Specification
- Schema validation
- Security scheme definition
- Endpoint coverage verification
- Parameter documentation
- Response model validation

## 🔧 Test Utilities

### Authentication Helper
```typescript
export async function getAuthToken(userType: 'admin' | 'manager' | 'receptionist') {
  const response = await request(app)
    .post('/api/auth/login')
    .send({
      email: testUsers[userType].email,
      password: testUsers[userType].password
    });
  
  return response.body.data.accessToken;
}
```

### Database Cleanup
```typescript
export async function cleanupDatabase() {
  // Clean up test data in proper order
  await prisma.folioTransaction.deleteMany();
  await prisma.folio.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.guest.deleteMany();
  await prisma.room.deleteMany();
}
```

### Mock Data Generators
```typescript
export function createMockRoom(overrides = {}) {
  return {
    number: `${Math.floor(Math.random() * 900) + 100}`,
    category: 'STANDARD',
    maxOccupancy: 2,
    description: 'Test room',
    ...overrides
  };
}
```

## 🚨 Error Testing

### Authentication Errors
- Invalid credentials
- Expired tokens
- Missing authorization headers
- Invalid token format

### Validation Errors
- Missing required fields
- Invalid data types
- Constraint violations
- Business rule violations

### Authorization Errors
- Insufficient permissions
- Role-based access violations
- Resource ownership validation

### Database Errors
- Unique constraint violations
- Foreign key constraints
- Connection failures
- Transaction rollbacks

## 📈 Performance Testing

### Response Time Benchmarks
- Authentication: < 500ms
- Simple queries: < 200ms
- Complex analytics: < 2s
- File operations: < 1s

### Load Testing Scenarios
- Concurrent user logins
- Simultaneous room bookings
- Bulk data operations
- Real-time dashboard updates

## 🔄 Continuous Integration

### Test Pipeline
1. **Lint and Type Check**
   ```bash
   npm run lint
   npm run type-check
   ```

2. **Unit Tests**
   ```bash
   npm test -- --testPathPattern=\"utils|middleware\"
   ```

3. **Integration Tests**
   ```bash
   npm test -- --testPathPattern=\"controllers\"
   ```

4. **Coverage Report**
   ```bash
   npm run test:coverage
   ```

### Quality Gates
- Minimum 80% code coverage
- All tests must pass
- No TypeScript errors
- No linting violations
- API documentation validation

## 🐛 Debugging Tests

### Common Issues
1. **Database Connection Errors**
   - Verify test database URL
   - Check database permissions
   - Ensure test database exists

2. **Authentication Failures**
   - Verify JWT secrets
   - Check token expiration
   - Validate user credentials

3. **Timeout Issues**
   - Increase Jest timeout
   - Check async/await usage
   - Verify database cleanup

### Debug Commands
```bash
# Run tests with verbose output
npm test -- --verbose

# Run specific test with debugging
npm test -- --testNamePattern=\"should login user\" --verbose

# Check for open handles
npm test -- --detectOpenHandles
```

## 📚 Best Practices

### Test Organization
- Group related tests in describe blocks
- Use descriptive test names
- Follow AAA pattern (Arrange, Act, Assert)
- Clean up resources in afterEach/afterAll

### Assertion Guidelines
- Use specific assertions
- Test both success and failure cases
- Validate response structure
- Check status codes and error messages

### Mock Strategy
- Mock external dependencies
- Use real database for integration tests
- Mock time-dependent functions
- Isolate third-party services

## 🎯 Testing Checklist

### Before Deployment
- [ ] All tests pass
- [ ] Coverage meets minimum threshold
- [ ] API documentation is up to date
- [ ] Manual testing completed
- [ ] Performance benchmarks met
- [ ] Security tests passed

### New Feature Testing
- [ ] Unit tests for new functions
- [ ] Integration tests for new endpoints
- [ ] Update API documentation
- [ ] Add manual testing procedures
- [ ] Update test data if needed

---

**Hotel PMS Testing Framework** - Ensuring Quality and Reliability 🏨✨", "original_text": "", "replace_all": false}]