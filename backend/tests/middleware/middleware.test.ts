import request from 'supertest';
import app from '../../src/app';
import { testUsers } from '../testUtils';
import { jwtUtil } from '../../src/utils/jwt.util';

describe('Middleware Tests', () => {
  let validToken: string;

  beforeEach(async () => {
    // Get a valid token for testing
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUsers.admin.email,
        password: testUsers.admin.password
      });
    validToken = loginResponse.body.data.accessToken;
  });

  describe('Auth Middleware', () => {
    it('should allow access with valid token', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should reject requests without authorization header', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('No token provided');
    });

    it('should reject requests with malformed authorization header', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', 'InvalidHeader');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid token format');
    });

    it('should reject requests with invalid token', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', 'Bearer invalid-jwt-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid token');
    });

    it('should reject expired tokens', async () => {
      const expiredToken = jwtUtil.generateAccessToken({
        userId: testUsers.admin.id,
        email: testUsers.admin.email,
        role: testUsers.admin.role,
        hotelId: testUsers.admin.hotelId
      }, '-1s'); // Expired token

      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${expiredToken}`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Token expired');
    });

    it('should reject tokens with tampered payload', async () => {
      // Create a token and tamper with it
      const tamperedToken = validToken.slice(0, -10) + 'tampered123';

      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${tamperedToken}`);

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should set user information in request object', async () => {
      // This would be tested by checking if the protected route receives user info
      // We can verify this by ensuring the hotel-specific data is returned
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      // The fact that we get hotel-specific data confirms user info was set
      expect(response.body.data).toHaveProperty('totalRooms');
    });

    it('should work with different user roles', async () => {
      // Test with receptionist token
      const receptionistLogin = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.receptionist.email,
          password: testUsers.receptionist.password
        });

      const receptionistToken = receptionistLogin.body.data.accessToken;

      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${receptionistToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Validation Middleware', () => {
    describe('Login Validation', () => {
      it('should validate required fields for login', async () => {
        const response = await request(app)
          .post('/api/auth/login')
          .send({});

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.error).toContain('required');
      });

      it('should validate email format', async () => {
        const response = await request(app)
          .post('/api/auth/login')
          .send({
            email: 'invalid-email',
            password: 'password123'
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
        expect(response.body.error).toContain('valid email');
      });

      it('should validate password length', async () => {
        const response = await request(app)
          .post('/api/auth/login')
          .send({
            email: 'test@test.com',
            password: '123' // Too short
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });
    });

    describe('Room Creation Validation', () => {
      it('should validate required fields for room creation', async () => {
        const response = await request(app)
          .post('/api/rooms')
          .set('Authorization', `Bearer ${validToken}`)
          .send({});

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });

      it('should validate room category enum', async () => {
        const response = await request(app)
          .post('/api/rooms')
          .set('Authorization', `Bearer ${validToken}`)
          .send({
            number: '999',
            category: 'INVALID_CATEGORY',
            maxOccupancy: 2
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });

      it('should validate maxOccupancy as positive number', async () => {
        const response = await request(app)
          .post('/api/rooms')
          .set('Authorization', `Bearer ${validToken}`)
          .send({
            number: '998',
            category: 'STANDARD',
            maxOccupancy: -1
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });
    });

    describe('Guest Creation Validation', () => {
      it('should validate required full name', async () => {
        const response = await request(app)
          .post('/api/guests')
          .set('Authorization', `Bearer ${validToken}`)
          .send({
            email: 'test@test.com'
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });

      it('should validate email format when provided', async () => {
        const response = await request(app)
          .post('/api/guests')
          .set('Authorization', `Bearer ${validToken}`)
          .send({
            fullName: 'Test Guest',
            email: 'invalid-email-format'
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });

      it('should validate CPF format when provided', async () => {
        const response = await request(app)
          .post('/api/guests')
          .set('Authorization', `Bearer ${validToken}`)
          .send({
            fullName: 'Test Guest',
            cpf: 'invalid-cpf'
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });

      it('should validate gender enum when provided', async () => {
        const response = await request(app)
          .post('/api/guests')
          .set('Authorization', `Bearer ${validToken}`)
          .send({
            fullName: 'Test Guest',
            gender: 'INVALID_GENDER'
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });
    });

    describe('Reservation Creation Validation', () => {
      let guestId: string;
      let roomId: string;

      beforeEach(async () => {
        const guest = await request(app)
          .get('/api/guests')
          .set('Authorization', `Bearer ${validToken}`);
        guestId = guest.body.data[0].id;

        const room = await request(app)
          .get('/api/rooms')
          .set('Authorization', `Bearer ${validToken}`);
        roomId = room.body.data[0].id;
      });

      it('should validate required fields', async () => {
        const response = await request(app)
          .post('/api/reservations')
          .set('Authorization', `Bearer ${validToken}`)
          .send({});

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });

      it('should validate date format', async () => {
        const response = await request(app)
          .post('/api/reservations')
          .set('Authorization', `Bearer ${validToken}`)
          .send({
            guestId,
            roomId,
            checkInDate: 'invalid-date',
            checkOutDate: '2025-09-20T12:00:00.000Z',
            adultsCount: 1,
            totalAmount: 200
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });

      it('should validate adult count as positive number', async () => {
        const response = await request(app)
          .post('/api/reservations')
          .set('Authorization', `Bearer ${validToken}`)
          .send({
            guestId,
            roomId,
            checkInDate: '2025-09-25T14:00:00.000Z',
            checkOutDate: '2025-09-27T12:00:00.000Z',
            adultsCount: 0, // Invalid
            totalAmount: 200
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });

      it('should validate total amount as positive number', async () => {
        const response = await request(app)
          .post('/api/reservations')
          .set('Authorization', `Bearer ${validToken}`)
          .send({
            guestId,
            roomId,
            checkInDate: '2025-09-25T14:00:00.000Z',
            checkOutDate: '2025-09-27T12:00:00.000Z',
            adultsCount: 1,
            totalAmount: -100 // Invalid
          });

        expect(response.status).toBe(400);
        expect(response.body.success).toBe(false);
      });
    });
  });

  describe('Error Handling Middleware', () => {
    it('should handle 404 errors for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/non-existent-route')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(404);
      expect(response.body.error).toContain('Endpoint not found');
    });

    it('should handle validation errors with proper error format', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'invalid'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty('error');
      expect(response.body).toHaveProperty('timestamp');
    });

    it('should handle database errors gracefully', async () => {
      // Try to create room with duplicate number (should trigger database error)
      const roomData = {
        number: '101', // This should already exist from test setup
        category: 'STANDARD',
        maxOccupancy: 2
      };

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${validToken}`)
        .send(roomData);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body).toHaveProperty('error');
    });

    it('should not expose sensitive information in error messages', async () => {
      const response = await request(app)
        .get('/api/rooms/invalid-uuid-format')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      // Should not expose internal database details
      expect(response.body.error).not.toContain('database');
      expect(response.body.error).not.toContain('prisma');
    });
  });

  describe('Security Headers and Rate Limiting', () => {
    it('should include security headers', async () => {
      const response = await request(app)
        .get('/health');

      // Check for security headers (set by helmet)
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('0');
    });

    it('should handle CORS properly', async () => {
      const response = await request(app)
        .options('/api/auth/login')
        .set('Origin', 'http://localhost:3000');

      expect(response.status).toBe(204);
      expect(response.headers['access-control-allow-origin']).toBeTruthy();
    });

    // Note: Rate limiting tests would require more complex setup
    // and might not be suitable for unit tests
  });

  describe('Request Processing', () => {
    it('should parse JSON request bodies', async () => {
      const testGuest = {
        fullName: 'JSON Test Guest',
        email: 'jsontest@test.com'
      };

      const response = await request(app)
        .post('/api/guests')
        .set('Authorization', `Bearer ${validToken}`)
        .set('Content-Type', 'application/json')
        .send(testGuest);

      expect(response.status).toBe(201);
      expect(response.body.data.fullName).toBe(testGuest.fullName);
    });

    it('should handle large request bodies within limits', async () => {
      const largeDescription = 'A'.repeat(5000); // 5KB description

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          number: '997',
          category: 'STANDARD',
          maxOccupancy: 2,
          description: largeDescription
        });

      expect(response.status).toBe(201);
      expect(response.body.data.description).toBe(largeDescription);
    });
  });
});