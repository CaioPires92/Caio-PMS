import request from 'supertest';
import app from '../../src/app';
import { testUsers, testPrisma } from '../testUtils';
import { jwtUtil } from '../../src/utils/jwt.util';

describe('Authentication Controller', () => {
  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.admin.email,
          password: testUsers.admin.password
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data.user.email).toBe(testUsers.admin.email);
      expect(response.body.data.user.role).toBe('ADMIN');
      expect(response.body.data.user).not.toHaveProperty('password');
    });

    it('should reject invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@test.com',
          password: 'password'
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('User not found');
    });

    it('should reject invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.admin.email,
          password: 'wrongpassword'
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid credentials');
    });

    it('should reject missing email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          password: 'password'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject missing password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.admin.email
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should update lastLogin timestamp', async () => {
      const userBefore = await testPrisma.user.findUnique({
        where: { email: testUsers.admin.email }
      });

      await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.admin.email,
          password: testUsers.admin.password
        });

      const userAfter = await testPrisma.user.findUnique({
        where: { email: testUsers.admin.email }
      });

      expect(userAfter?.lastLogin).not.toBe(userBefore?.lastLogin);
      expect(userAfter?.lastLogin).toBeInstanceOf(Date);
    });
  });

  describe('POST /api/auth/refresh', () => {
    let refreshToken: string;

    beforeEach(async () => {
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.admin.email,
          password: testUsers.admin.password
        });

      refreshToken = loginResponse.body.data.refreshToken;
    });

    it('should refresh tokens with valid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({
          refreshToken
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data.accessToken).not.toBe(refreshToken);
    });

    it('should reject invalid refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({
          refreshToken: 'invalid-token'
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid refresh token');
    });

    it('should reject missing refresh token', async () => {
      const response = await request(app)
        .post('/api/auth/refresh')
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should reject expired refresh token', async () => {
      const expiredToken = jwtUtil.generateRefreshToken({
        userId: testUsers.admin.id,
        email: testUsers.admin.email,
        role: testUsers.admin.role,
        hotelId: testUsers.admin.hotelId
      }, '-1s'); // Expired token

      const response = await request(app)
        .post('/api/auth/refresh')
        .send({
          refreshToken: expiredToken
        });

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('JWT Token Validation', () => {
    it('should generate valid access token', () => {
      const payload = {
        userId: testUsers.admin.id,
        email: testUsers.admin.email,
        role: testUsers.admin.role,
        hotelId: testUsers.admin.hotelId
      };

      const token = jwtUtil.generateAccessToken(payload);
      const decoded = jwtUtil.verifyAccessToken(token);

      expect(decoded).toMatchObject(payload);
    });

    it('should generate valid refresh token', () => {
      const payload = {
        userId: testUsers.admin.id,
        email: testUsers.admin.email,
        role: testUsers.admin.role,
        hotelId: testUsers.admin.hotelId
      };

      const token = jwtUtil.generateRefreshToken(payload);
      const decoded = jwtUtil.verifyRefreshToken(token);

      expect(decoded).toMatchObject(payload);
    });

    it('should reject tampered token', () => {
      const payload = {
        userId: testUsers.admin.id,
        email: testUsers.admin.email,
        role: testUsers.admin.role,
        hotelId: testUsers.admin.hotelId
      };

      const token = jwtUtil.generateAccessToken(payload);
      const tamperedToken = token.slice(0, -10) + 'tampered123';

      expect(() => {
        jwtUtil.verifyAccessToken(tamperedToken);
      }).toThrow();
    });
  });

  describe('Role-based Access', () => {
    let adminToken: string;
    let receptionistToken: string;

    beforeEach(async () => {
      // Get admin token
      const adminResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.admin.email,
          password: testUsers.admin.password
        });
      adminToken = adminResponse.body.data.accessToken;

      // Get receptionist token
      const receptionistResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.receptionist.email,
          password: testUsers.receptionist.password
        });
      receptionistToken = receptionistResponse.body.data.accessToken;
    });

    it('should allow admin access to protected routes', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
    });

    it('should allow receptionist access to protected routes', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${receptionistToken}`);

      expect(response.status).toBe(200);
    });

    it('should reject requests without token', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    it('should reject requests with invalid token', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', 'Bearer invalid-token');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});