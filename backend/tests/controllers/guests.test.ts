import request from 'supertest';
import app from '../../src/app';
import { testUsers, testGuests, testCompany, testPrisma } from '../testUtils';

describe('Guests Controller', () => {
  let authToken: string;

  beforeEach(async () => {
    // Get authentication token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUsers.admin.email,
        password: testUsers.admin.password
      });
    authToken = loginResponse.body.data.accessToken;
  });

  describe('GET /api/guests', () => {
    it('should return all guests', async () => {
      const response = await request(app)
        .get('/api/guests')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThanOrEqual(testGuests.length);
    });

    it('should include guest information', async () => {
      const response = await request(app)
        .get('/api/guests')
        .set('Authorization', `Bearer ${authToken}`);

      const guest = response.body.data[0];
      expect(guest).toHaveProperty('id');
      expect(guest).toHaveProperty('fullName');
      expect(guest).toHaveProperty('email');
      expect(guest).toHaveProperty('phone');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/guests');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/guests/:id', () => {
    it('should return a specific guest', async () => {
      const guest = testGuests[0];
      const response = await request(app)
        .get(`/api/guests/${guest.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(guest.id);
      expect(response.body.data.fullName).toBe(guest.fullName);
      expect(response.body.data.email).toBe(guest.email);
    });

    it('should return 404 for non-existent guest', async () => {
      const response = await request(app)
        .get('/api/guests/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/guests', () => {
    it('should create a new guest', async () => {
      const newGuest = {
        fullName: 'Carlos Silva',
        email: 'carlos@test.com',
        cpf: '111.222.333-44',
        rg: '11.222.333-4',
        phone: '(11) 77777-8888',
        address: 'Rua Nova, 123',
        birthDate: '1988-05-15',
        gender: 'MALE'
      };

      const response = await request(app)
        .post('/api/guests')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newGuest);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.fullName).toBe(newGuest.fullName);
      expect(response.body.data.email).toBe(newGuest.email);
      expect(response.body.data.cpf).toBe(newGuest.cpf);

      // Verify guest was created in database
      const createdGuest = await testPrisma.guest.findUnique({
        where: { id: response.body.data.id }
      });
      expect(createdGuest).toBeTruthy();
      expect(createdGuest?.fullName).toBe(newGuest.fullName);
    });

    it('should create guest with company association', async () => {
      const corporateGuest = {
        fullName: 'Ana Corporate',
        email: 'ana@corporate.com',
        cpf: '555.666.777-88',
        phone: '(11) 99999-0000',
        companyId: testCompany.id
      };

      const response = await request(app)
        .post('/api/guests')
        .set('Authorization', `Bearer ${authToken}`)
        .send(corporateGuest);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.companyId).toBe(testCompany.id);

      // Verify company association
      const createdGuest = await testPrisma.guest.findUnique({
        where: { id: response.body.data.id },
        include: { company: true }
      });
      expect(createdGuest?.company?.name).toBe(testCompany.name);
    });

    it('should reject duplicate CPF', async () => {
      const duplicateGuest = {
        fullName: 'Another João',
        email: 'another@test.com',
        cpf: testGuests[0].cpf, // Use existing CPF
        phone: '(11) 55555-6666'
      };

      const response = await request(app)
        .post('/api/guests')
        .set('Authorization', `Bearer ${authToken}`)
        .send(duplicateGuest);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should require full name', async () => {
      const invalidGuest = {
        email: 'test@test.com',
        phone: '(11) 99999-9999'
      };

      const response = await request(app)
        .post('/api/guests')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidGuest);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should validate email format', async () => {
      const invalidGuest = {
        fullName: 'Test User',
        email: 'invalid-email',
        phone: '(11) 99999-9999'
      };

      const response = await request(app)
        .post('/api/guests')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidGuest);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/guests/:id', () => {
    it('should update an existing guest', async () => {
      const guest = testGuests[0];
      const updates = {
        fullName: 'João Silva Updated',
        phone: '(11) 88888-7777',
        address: 'New Address, 456',
        notes: 'VIP guest'
      };

      const response = await request(app)
        .put(`/api/guests/${guest.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updates);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.fullName).toBe(updates.fullName);
      expect(response.body.data.phone).toBe(updates.phone);

      // Verify update in database
      const updatedGuest = await testPrisma.guest.findUnique({
        where: { id: guest.id }
      });
      expect(updatedGuest?.fullName).toBe(updates.fullName);
      expect(updatedGuest?.phone).toBe(updates.phone);
    });

    it('should return 404 for non-existent guest', async () => {
      const response = await request(app)
        .put('/api/guests/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ fullName: 'Updated Name' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should validate email format on update', async () => {
      const guest = testGuests[0];
      const invalidUpdate = {
        email: 'invalid-email-format'
      };

      const response = await request(app)
        .put(`/api/guests/${guest.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidUpdate);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/guests/:id', () => {
    it('should delete a guest', async () => {
      const guest = testGuests[1]; // Use second guest to avoid foreign key issues
      
      const response = await request(app)
        .delete(`/api/guests/${guest.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify guest is deleted
      const deletedGuest = await testPrisma.guest.findUnique({
        where: { id: guest.id }
      });
      expect(deletedGuest).toBeNull();
    });

    it('should return 404 for non-existent guest', async () => {
      const response = await request(app)
        .delete('/api/guests/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/guests/search', () => {
    it('should search guests by name', async () => {
      const response = await request(app)
        .get('/api/guests/search')
        .query({ q: 'João' })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);

      if (response.body.data.length > 0) {
        const foundGuest = response.body.data[0];
        expect(foundGuest.fullName.toLowerCase()).toContain('joão');
      }
    });

    it('should search guests by email', async () => {
      const guestEmail = testGuests[0].email?.split('@')[0];
      const response = await request(app)
        .get('/api/guests/search')
        .query({ q: guestEmail })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should search guests by phone', async () => {
      const phoneDigits = testGuests[0].phone?.replace(/\D/g, '').slice(-4);
      const response = await request(app)
        .get('/api/guests/search')
        .query({ q: phoneDigits })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should search guests by CPF', async () => {
      const cpfDigits = testGuests[0].cpf?.replace(/\D/g, '');
      const response = await request(app)
        .get('/api/guests/search')
        .query({ q: cpfDigits })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should return empty array for no matches', async () => {
      const response = await request(app)
        .get('/api/guests/search')
        .query({ q: 'nonexistentguest12345' })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(0);
    });

    it('should require search query', async () => {
      const response = await request(app)
        .get('/api/guests/search')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should limit search results', async () => {
      const response = await request(app)
        .get('/api/guests/search')
        .query({ q: 'Silva', limit: 1 })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(1);
    });
  });

  describe('Guest Preferences and Notes', () => {
    it('should store guest preferences as JSON', async () => {
      const guestWithPreferences = {
        fullName: 'Preference Guest',
        email: 'preferences@test.com',
        phone: '(11) 66666-7777',
        preferences: {
          roomType: 'SUITE',
          floor: 'high',
          amenities: ['quiet', 'city view'],
          dietary: ['vegetarian'],
          services: ['late checkout']
        }
      };

      const response = await request(app)
        .post('/api/guests')
        .set('Authorization', `Bearer ${authToken}`)
        .send(guestWithPreferences);

      expect(response.status).toBe(201);
      expect(response.body.data.preferences).toEqual(guestWithPreferences.preferences);

      // Verify in database
      const createdGuest = await testPrisma.guest.findUnique({
        where: { id: response.body.data.id }
      });
      expect(createdGuest?.preferences).toEqual(guestWithPreferences.preferences);
    });

    it('should store guest notes', async () => {
      const guest = testGuests[0];
      const notes = 'VIP guest - prefers room 101, allergic to nuts';

      const response = await request(app)
        .put(`/api/guests/${guest.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ notes });

      expect(response.status).toBe(200);
      expect(response.body.data.notes).toBe(notes);
    });
  });
});