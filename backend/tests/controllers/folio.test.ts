import request from 'supertest';
import app from '../../src/app';
import { testUsers, authToken } from '../testUtils';
import { cleanupDatabase, setupTestDatabase } from '../setup';

describe('Folio Controller', () => {
  let authToken: string;
  let testReservationId: string;
  let testFolioId: string;
  let testProductId: string;
  let testPaymentMethodId: string;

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

    // Create test reservation first
    const reservationResponse = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        guestId: 'test-guest-id',
        roomId: 'test-room-id',
        checkInDate: '2024-12-01',
        checkOutDate: '2024-12-03',
        adultsCount: 2,
        totalAmount: 200.00,
        salesChannel: 'WALK_IN'
      });
    
    testReservationId = reservationResponse.body.data.id;
  });

  afterAll(async () => {
    await cleanupDatabase();
  });

  describe('GET /api/folios/reservation/:reservationId', () => {
    it('should get folio for reservation', async () => {
      const response = await request(app)
        .get(`/api/folios/reservation/${testReservationId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('reservationId', testReservationId);
      expect(response.body.data).toHaveProperty('balance');
      expect(response.body.data).toHaveProperty('status');
      
      testFolioId = response.body.data.id;
    });

    it('should return 404 for non-existent reservation', async () => {
      const response = await request(app)
        .get('/api/folios/reservation/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .get(`/api/folios/reservation/${testReservationId}`);

      expect(response.status).toBe(401);
    });
  });

  describe('POST /api/folios/:folioId/charges', () => {
    it('should add charge to folio', async () => {
      const chargeData = {
        amount: 25.50,
        description: 'Room service - breakfast',
        quantity: 1
      };

      const response = await request(app)
        .post(`/api/folios/${testFolioId}/charges`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(chargeData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('amount', chargeData.amount);
      expect(response.body.data).toHaveProperty('description', chargeData.description);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post(`/api/folios/${testFolioId}/charges`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          description: 'Missing amount'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should validate positive amount', async () => {
      const response = await request(app)
        .post(`/api/folios/${testFolioId}/charges`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: -10.00,
          description: 'Negative amount test'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent folio', async () => {
      const response = await request(app)
        .post('/api/folios/non-existent-folio/charges')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 10.00,
          description: 'Test charge'
        });

      expect(response.status).toBe(404);
    });
  });

  describe('POST /api/folios/:folioId/payments', () => {
    beforeAll(async () => {
      // Get available payment methods
      const paymentMethodsResponse = await request(app)
        .get('/api/folios/payment-methods')
        .set('Authorization', `Bearer ${authToken}`);
      
      if (paymentMethodsResponse.body.data.length > 0) {
        testPaymentMethodId = paymentMethodsResponse.body.data[0].id;
      }
    });

    it('should add payment to folio', async () => {
      const paymentData = {
        amount: 50.00,
        paymentMethodId: testPaymentMethodId || 'cash',
        reference: 'CASH-001'
      };

      const response = await request(app)
        .post(`/api/folios/${testFolioId}/payments`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(paymentData);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).toHaveProperty('amount', paymentData.amount);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post(`/api/folios/${testFolioId}/payments`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 10.00
          // Missing paymentMethodId
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should validate positive amount', async () => {
      const response = await request(app)
        .post(`/api/folios/${testFolioId}/payments`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: -5.00,
          paymentMethodId: 'cash'
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/folios/:folioId/transactions', () => {
    it('should get folio transactions', async () => {
      const response = await request(app)
        .get(`/api/folios/${testFolioId}/transactions`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      
      // Should have at least the charge and payment we created
      expect(response.body.data.length).toBeGreaterThan(0);
      
      const transaction = response.body.data[0];
      expect(transaction).toHaveProperty('id');
      expect(transaction).toHaveProperty('type');
      expect(transaction).toHaveProperty('amount');
      expect(transaction).toHaveProperty('description');
      expect(transaction).toHaveProperty('createdAt');
    });

    it('should return 404 for non-existent folio', async () => {
      const response = await request(app)
        .get('/api/folios/non-existent-folio/transactions')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/folios/:folioId/statement', () => {
    it('should generate folio statement', async () => {
      const response = await request(app)
        .get(`/api/folios/${testFolioId}/statement`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('folio');
      expect(response.body.data).toHaveProperty('transactions');
      expect(response.body.data).toHaveProperty('summary');
      
      const { summary } = response.body.data;
      expect(summary).toHaveProperty('totalCharges');
      expect(summary).toHaveProperty('totalPayments');
      expect(summary).toHaveProperty('balance');
    });
  });

  describe('GET /api/folios/products', () => {
    it('should get available products', async () => {
      const response = await request(app)
        .get('/api/folios/products')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      
      if (response.body.data.length > 0) {
        const product = response.body.data[0];
        expect(product).toHaveProperty('id');
        expect(product).toHaveProperty('name');
        expect(product).toHaveProperty('price');
        expect(product).toHaveProperty('category');
        
        testProductId = product.id;
      }
    });
  });

  describe('GET /api/folios/payment-methods', () => {
    it('should get payment methods', async () => {
      const response = await request(app)
        .get('/api/folios/payment-methods')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      
      if (response.body.data.length > 0) {
        const paymentMethod = response.body.data[0];
        expect(paymentMethod).toHaveProperty('id');
        expect(paymentMethod).toHaveProperty('name');
        expect(paymentMethod).toHaveProperty('type');
        expect(paymentMethod).toHaveProperty('isActive');
      }
    });
  });

  describe('POST /api/folios/:folioId/close', () => {
    it('should close folio when balance is zero', async () => {
      // First ensure folio balance is zero by adding a payment to cover remaining balance
      const statementResponse = await request(app)
        .get(`/api/folios/${testFolioId}/statement`)
        .set('Authorization', `Bearer ${authToken}`);
      
      const balance = statementResponse.body.data.summary.balance;
      
      if (balance > 0.01) {
        // Add payment to cover balance
        await request(app)
          .post(`/api/folios/${testFolioId}/payments`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            amount: balance,
            paymentMethodId: testPaymentMethodId || 'cash',
            reference: 'FINAL-PAYMENT'
          });
      }

      const response = await request(app)
        .post(`/api/folios/${testFolioId}/close`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('status', 'CLOSED');
    });

    it('should return 400 when trying to close already closed folio', async () => {
      const response = await request(app)
        .post(`/api/folios/${testFolioId}/close`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/folios/transfer', () => {
    let secondFolioId: string;
    let transferTransactionId: string;

    beforeAll(async () => {
      // Create another reservation and folio for transfer testing
      const reservationResponse = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          guestId: 'test-guest-id-2',
          roomId: 'test-room-id-2',
          checkInDate: '2024-12-05',
          checkOutDate: '2024-12-07',
          adultsCount: 1,
          totalAmount: 150.00,
          salesChannel: 'WEBSITE'
        });
      
      const secondReservationId = reservationResponse.body.data.id;
      
      const folioResponse = await request(app)
        .get(`/api/folios/reservation/${secondReservationId}`)
        .set('Authorization', `Bearer ${authToken}`);
      
      secondFolioId = folioResponse.body.data.id;
      
      // Add a charge to transfer
      const chargeResponse = await request(app)
        .post(`/api/folios/${secondFolioId}/charges`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          amount: 15.00,
          description: 'Charge to transfer'
        });
      
      transferTransactionId = chargeResponse.body.data.id;
    });

    it('should transfer charges between folios', async () => {
      const transferData = {
        fromFolioId: secondFolioId,
        toFolioId: testFolioId,
        transactionIds: [transferTransactionId]
      };

      const response = await request(app)
        .post('/api/folios/transfer')
        .set('Authorization', `Bearer ${authToken}`)
        .send(transferData);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should validate required fields', async () => {
      const response = await request(app)
        .post('/api/folios/transfer')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          fromFolioId: secondFolioId
          // Missing toFolioId and transactionIds
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should return 404 for non-existent folios', async () => {
      const response = await request(app)
        .post('/api/folios/transfer')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          fromFolioId: 'non-existent',
          toFolioId: testFolioId,
          transactionIds: ['some-id']
        });

      expect(response.status).toBe(404);
    });
  });

  describe('Authorization', () => {
    it('should require authentication for all endpoints', async () => {
      const endpoints = [
        { method: 'GET', path: `/api/folios/reservation/${testReservationId}` },
        { method: 'GET', path: `/api/folios/${testFolioId}/transactions` },
        { method: 'POST', path: `/api/folios/${testFolioId}/charges` },
        { method: 'POST', path: `/api/folios/${testFolioId}/payments` },
        { method: 'GET', path: `/api/folios/${testFolioId}/statement` },
        { method: 'GET', path: '/api/folios/products' },
        { method: 'GET', path: '/api/folios/payment-methods' }
      ];

      for (const endpoint of endpoints) {
        const response = await request(app)[endpoint.method.toLowerCase()](endpoint.path);
        expect(response.status).toBe(401);
      }
    });
  });
});", "original_text": "", "replace_all": false}]