# Hotel PMS - Automated Testing Suite

## 🧪 Overview

This document describes the comprehensive automated testing suite for the Hotel Property Management System backend API. The test suite covers all critical functionality with unit tests, integration tests, and API endpoint testing.

## 📋 Test Structure

### Test Categories

1. **Authentication Tests** (`tests/controllers/auth.test.ts`)
   - User login with valid/invalid credentials
   - JWT token generation and validation
   - Token refresh functionality
   - Role-based access control

2. **Room Management Tests** (`tests/controllers/rooms.test.ts`)
   - CRUD operations for rooms
   - Room availability checking
   - Room status management
   - Validation and error handling

3. **Guest Management Tests** (`tests/controllers/guests.test.ts`)
   - Guest CRUD operations
   - Guest search functionality
   - Guest preferences and notes
   - Validation for CPF, email, phone

4. **Reservation Tests** (`tests/controllers/reservations.test.ts`)
   - Reservation lifecycle (create, update, cancel)
   - Check-in and check-out processes
   - Conflict detection and validation
   - Business logic validation

5. **Dashboard Tests** (`tests/controllers/dashboard.test.ts`)
   - Real-time statistics and metrics
   - Room status grid
   - Daily operational stats
   - Occupancy trends and analytics

6. **Middleware Tests** (`tests/middleware/middleware.test.ts`)
   - Authentication middleware
   - Request validation
   - Error handling
   - Security headers and CORS

7. **Utility Tests** (`tests/utils/utils.test.ts`)
   - JWT token utilities
   - Response formatting
   - Validation helpers (CPF, CNPJ, email, etc.)

## 🛠️ Test Configuration

### Dependencies
- **Jest**: Testing framework
- **Supertest**: HTTP assertions
- **ts-jest**: TypeScript support for Jest
- **@types/jest**: TypeScript definitions

### Configuration Files
- `jest.config.js`: Jest configuration
- `tests/setup.ts`: Global test setup
- `tests/testUtils.ts`: Test utilities and mock data
- `.env.test`: Test environment variables

### Test Database
The tests can run in two modes:
1. **Mock Mode**: Uses in-memory mocks (default)
2. **Database Mode**: Uses real test database (when TEST_DATABASE_URL is configured)

## 🚀 Running Tests

### Basic Test Commands

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage

# Run tests for CI/CD
npm run test:ci
```

### Test-Specific Commands

```bash
# Run specific test file
npm test auth.test.ts

# Run tests matching pattern
npm test -- --testNamePattern="login"

# Run tests with verbose output
npm test -- --verbose

# Run tests with debug information
npm test -- --detectOpenHandles
```

## 📊 Test Coverage

The test suite aims for high coverage across:

- **Controllers**: 95%+ line coverage
- **Services**: 90%+ line coverage
- **Utilities**: 95%+ line coverage
- **Middleware**: 90%+ line coverage

### Coverage Reports
Coverage reports are generated in the `coverage/` directory:
- `coverage/lcov-report/index.html`: HTML coverage report
- `coverage/lcov.info`: LCOV format for CI tools

## 🔒 Test Data and Security

### Test Data
- **Isolated**: Each test uses isolated mock data
- **Predictable**: Consistent test data across runs
- **Clean**: Database/mock cleaned after each test

### Security Testing
- Authentication bypass attempts
- Invalid token handling
- SQL injection prevention
- Input validation testing
- Authorization boundary testing

## 📝 Test Scenarios

### Authentication Flow
1. Valid login credentials
2. Invalid email/password combinations
3. Token expiration handling
4. Refresh token validation
5. Multi-role access testing

### Business Logic
1. Room availability conflicts
2. Reservation overlapping detection
3. Check-in/check-out validation
4. Occupancy rate calculations
5. Revenue tracking accuracy

### Data Validation
1. Required field validation
2. Email format validation
3. CPF/CNPJ format validation
4. Date range validation
5. Enum value validation

### Error Handling
1. 404 for non-existent resources
2. 400 for validation errors
3. 401 for authentication failures
4. 403 for authorization failures
5. 500 for server errors

## 🎯 Test Best Practices

### Test Structure
- **Arrange**: Setup test data and conditions
- **Act**: Execute the function/endpoint
- **Assert**: Verify expected outcomes

### Naming Conventions
- Descriptive test names
- Use "should" statements
- Include expected behavior
- Group related tests in describe blocks

### Test Independence
- No shared state between tests
- Clean setup/teardown
- Isolated test data
- Predictable test order

## 🔧 Debugging Tests

### Common Issues
1. **Database Connection**: Ensure test database is available
2. **Port Conflicts**: Check if test server port is free
3. **Async Operations**: Properly handle promises
4. **Mock Data**: Verify mock data setup

### Debug Commands
```bash
# Run with debug output
npm test -- --verbose --detectOpenHandles

# Run single test file
npm test auth.test.ts

# Run with Node.js debugging
node --inspect-brk node_modules/.bin/jest
```

## 📈 Continuous Integration

### GitHub Actions / CI Pipeline
```yaml
- name: Run Tests
  run: |
    npm install
    npm run test:ci
    
- name: Upload Coverage
  uses: codecov/codecov-action@v1
  with:
    file: ./coverage/lcov.info
```

### Test Requirements
- All tests must pass
- Minimum 85% code coverage
- No security vulnerabilities
- Performance benchmarks met

## 🔄 Test Maintenance

### Regular Updates
- Update test data as schema changes
- Add tests for new features
- Refactor tests with code changes
- Review and update mock data

### Performance
- Tests should complete in <2 minutes
- Individual tests should run in <5 seconds
- Memory usage should be minimal
- No resource leaks

## 📚 Additional Resources

- [Jest Documentation](https://jestjs.io/docs)
- [Supertest Documentation](https://github.com/visionmedia/supertest)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [Node.js Testing Guide](https://nodejs.org/en/docs/guides/testing/)