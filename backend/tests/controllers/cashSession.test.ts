import request from 'supertest';
import app from '../../src/app';
import { testUsers } from '../testUtils';
import { cleanupDatabase, setupTestDatabase } from '../setup';

describe('Cash Session Controller', () => {
  let authToken: string;
  let testSessionId: string;

  beforeAll(async () => {
    await setupTestDatabase();
    
    // Login to get auth token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUsers.admin.email,
        password: testUsers.admin.password
      });
    
    authToken = loginResponse.body.data.accessToken;
  });

  afterAll(async () => {
    await cleanupDatabase();
  });

  describe('GET /api/cash-sessions/current', () => {
    it('should return 404 when no current session exists', async () => {
      const response = await request(app)
        .get('/api/cash-sessions/current')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('No open session found');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get('/api/cash-sessions/current');

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/cash-sessions/open', () => {
    it('should open new cash session', async () => {
      const sessionData = {
        openingAmount: 200.00,
        notes: 'Starting morning shift'
      };

      const response = await request(app)
        .post('/api/cash-sessions/open')
        .set('Authorization', `Bearer ${authToken}`)
        .send(sessionData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('openingAmount', sessionData.openingAmount);
      expect(response.body.data).toHaveProperty('status', 'OPEN');
      expect(response.body.data).toHaveProperty('openedAt');
      
      testSessionId = response.body.data.id;
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/cash-sessions/open')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          notes: 'Missing opening amount'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should validate non-negative opening amount', async () => {
      const response = await request(app)
        .post('/api/cash-sessions/open')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          openingAmount: -50.00
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should prevent opening multiple sessions for same user', async () => {
      const response = await request(app)
        .post('/api/cash-sessions/open')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          openingAmount: 100.00
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('already has an open session');
    });
  });

  describe('GET /api/cash-sessions/current (with open session)', () => {
    it('should return current open session', async () => {
      const response = await request(app)
        .get('/api/cash-sessions/current')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id', testSessionId);
      expect(response.body.data).toHaveProperty('openingAmount', 200.00);
      expect(response.body.data).toHaveProperty('status', 'OPEN');
      expect(response.body.data).toHaveProperty('currentAmount');
    });
  });

  describe('GET /api/cash-sessions/:sessionId/summary', () => {
    it('should get session summary', async () => {
      const response = await request(app)
        .get(`/api/cash-sessions/${testSessionId}/summary`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('session');
      expect(response.body.data).toHaveProperty('transactions');
      expect(response.body.data).toHaveProperty('summary');
      
      const { session, summary } = response.body.data;
      expect(session).toHaveProperty('id', testSessionId);
      expect(session).toHaveProperty('openingAmount');
      expect(session).toHaveProperty('status');
      
      expect(summary).toHaveProperty('totalCashIn');
      expect(summary).toHaveProperty('totalCashOut');
      expect(summary).toHaveProperty('expectedClosing');
    });

    it('should return 404 for non-existent session', async () => {
      const response = await request(app)
        .get('/api/cash-sessions/non-existent-session/summary')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should prevent access to other users sessions', async () => {
      // Login as different user
      const otherUserLoginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.manager.email,
          password: testUsers.manager.password
        });
      
      const otherUserToken = otherUserLoginResponse.body.data.accessToken;

      const response = await request(app)
        .get(`/api/cash-sessions/${testSessionId}/summary`)
        .set('Authorization', `Bearer ${otherUserToken}`);

      expect(response.status).toBe(403);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/cash-sessions/history', () => {
    it('should get user session history', async () => {
      const response = await request(app)
        .get('/api/cash-sessions/history')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      
      // Should include the current open session
      expect(response.body.data.length).toBeGreaterThan(0);
      
      const session = response.body.data.find(s => s.id === testSessionId);
      expect(session).toBeDefined();
      expect(session).toHaveProperty('openingAmount');
      expect(session).toHaveProperty('status');
      expect(session).toHaveProperty('openedAt');
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get('/api/cash-sessions/history?limit=5&offset=0')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should validate pagination parameters', async () => {
      const response = await request(app)
        .get('/api/cash-sessions/history?limit=-1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/cash-sessions/close', () => {
    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/cash-sessions/close')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          notes: 'Missing closing amount'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should validate non-negative closing amount', async () => {
      const response = await request(app)
        .post('/api/cash-sessions/close')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          closingAmount: -10.00
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should close current cash session', async () => {
      const sessionData = {
        closingAmount: 250.00,
        notes: 'End of morning shift'
      };

      const response = await request(app)
        .post('/api/cash-sessions/close')
        .set('Authorization', `Bearer ${authToken}`)
        .send(sessionData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id', testSessionId);
      expect(response.body.data).toHaveProperty('status', 'CLOSED');
      expect(response.body.data).toHaveProperty('closedAt');
      expect(response.body.data).toHaveProperty('reconciliation');
      
      const { reconciliation } = response.body.data;
      expect(reconciliation).toHaveProperty('expectedAmount');
      expect(reconciliation).toHaveProperty('actualAmount', sessionData.closingAmount);
      expect(reconciliation).toHaveProperty('variance');
    });

    it('should return 400 when no open session exists', async () => {
      const response = await request(app)
        .post('/api/cash-sessions/close')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          closingAmount: 100.00
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('No open session found');
    });
  });

  describe('Session workflow integration', () => {
    it('should handle complete session lifecycle', async () => {
      // 1. Open new session
      const openResponse = await request(app)
        .post('/api/cash-sessions/open')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          openingAmount: 150.00,
          notes: 'Integration test session'
        });

      expect(openResponse.status).toBe(201);
      const newSessionId = openResponse.body.data.id;

      // 2. Check current session
      const currentResponse = await request(app)
        .get('/api/cash-sessions/current')
        .set('Authorization', `Bearer ${authToken}`);

      expect(currentResponse.status).toBe(200);
      expect(currentResponse.body.data.id).toBe(newSessionId);

      // 3. Get session summary
      const summaryResponse = await request(app)
        .get(`/api/cash-sessions/${newSessionId}/summary`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(summaryResponse.status).toBe(200);
      expect(summaryResponse.body.data.session.id).toBe(newSessionId);

      // 4. Close session
      const closeResponse = await request(app)
        .post('/api/cash-sessions/close')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          closingAmount: 175.00,
          notes: 'Integration test close'
        });

      expect(closeResponse.status).toBe(200);
      expect(closeResponse.body.data.status).toBe('CLOSED');

      // 5. Check no current session
      const noCurrentResponse = await request(app)
        .get('/api/cash-sessions/current')
        .set('Authorization', `Bearer ${authToken}`);

      expect(noCurrentResponse.status).toBe(404);

      // 6. Verify in history
      const historyResponse = await request(app)
        .get('/api/cash-sessions/history')
        .set('Authorization', `Bearer ${authToken}`);

      expect(historyResponse.status).toBe(200);
      const closedSession = historyResponse.body.data.find(s => s.id === newSessionId);
      expect(closedSession).toBeDefined();
      expect(closedSession.status).toBe('CLOSED');
      expect(closedSession.closedAt).toBeDefined();
    });
  });

  describe('Security and authorization', () => {
    it('should require authentication for all endpoints', async () => {
      const endpoints = [
        { method: 'GET', path: '/api/cash-sessions/current' },
        { method: 'POST', path: '/api/cash-sessions/open' },
        { method: 'POST', path: '/api/cash-sessions/close' },
        { method: 'GET', path: '/api/cash-sessions/history' },
        { method: 'GET', path: `/api/cash-sessions/${testSessionId}/summary` }
      ];

      for (const endpoint of endpoints) {
        const response = await request(app)[endpoint.method.toLowerCase()](endpoint.path);
        expect(response.status).toBe(401);
      }
    });

    it('should isolate sessions by user', async () => {
      // Create session with first user
      await request(app)
        .post('/api/cash-sessions/open')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ openingAmount: 100.00 });

      // Login as different user
      const otherUserLoginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUsers.receptionist.email,
          password: testUsers.receptionist.password
        });
      
      const otherUserToken = otherUserLoginResponse.body.data.accessToken;

      // Other user should not see first user's current session
      const currentResponse = await request(app)
        .get('/api/cash-sessions/current')
        .set('Authorization', `Bearer ${otherUserToken}`);

      expect(currentResponse.status).toBe(404);

      // Clean up
      await request(app)
        .post('/api/cash-sessions/close')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ closingAmount: 100.00 });
    });
  });

  describe('Error handling', () => {
    it('should handle invalid session IDs gracefully', async () => {
      const response = await request(app)
        .get('/api/cash-sessions/invalid-id/summary')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should handle malformed request bodies', async () => {
      const response = await request(app)
        .post('/api/cash-sessions/open')
        .set('Authorization', `Bearer ${authToken}`)
        .set('Content-Type', 'application/json')
        .send('invalid json');

      expect(response.status).toBe(400);
    });

    it('should provide meaningful error messages', async () => {
      const response = await request(app)
        .post('/api/cash-sessions/open')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          openingAmount: 'not a number'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeDefined();
    });
  });
});", "original_text": "", "replace_all": false}]