import { setupTestDatabase, cleanupTestDatabase, closeDatabaseConnection } from './testUtils';

// Global test setup
beforeEach(async () => {
  await setupTestDatabase();
});

// Global test cleanup
afterEach(async () => {
  await cleanupTestDatabase();
});

// Global teardown
afterAll(async () => {
  await closeDatabaseConnection();
});

// Suppress console.log during tests
global.console = {
  ...console,
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};