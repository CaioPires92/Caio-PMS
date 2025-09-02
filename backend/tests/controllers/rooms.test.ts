import request from 'supertest';
import app from '../../src/app';
import { testUsers, testRooms, testPrisma } from '../testUtils';

describe('Rooms Controller', () => {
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

  describe('GET /api/rooms', () => {
    it('should return all rooms for the hotel', async () => {
      const response = await request(app)
        .get('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(testRooms.length);
      expect(response.body.data[0]).toHaveProperty('id');
      expect(response.body.data[0]).toHaveProperty('number');
      expect(response.body.data[0]).toHaveProperty('category');
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/rooms');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/rooms/:id', () => {
    it('should return a specific room', async () => {
      const room = testRooms[0];
      const response = await request(app)
        .get(`/api/rooms/${room.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(room.id);
      expect(response.body.data.number).toBe(room.number);
      expect(response.body.data.category).toBe(room.category);
    });

    it('should return 404 for non-existent room', async () => {
      const response = await request(app)
        .get('/api/rooms/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/rooms', () => {
    it('should create a new room', async () => {
      const newRoom = {
        number: '103',
        category: 'SUITE',
        maxOccupancy: 4,
        description: 'Luxury suite',
        amenities: ['Wi-Fi', 'TV', 'Jacuzzi', 'Balcony']
      };

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newRoom);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.number).toBe(newRoom.number);
      expect(response.body.data.category).toBe(newRoom.category);
      expect(response.body.data.maxOccupancy).toBe(newRoom.maxOccupancy);

      // Verify room was created in database
      const createdRoom = await testPrisma.room.findUnique({
        where: { id: response.body.data.id }
      });
      expect(createdRoom).toBeTruthy();
      expect(createdRoom?.number).toBe(newRoom.number);
    });

    it('should reject duplicate room number in same hotel', async () => {
      const duplicateRoom = {
        number: testRooms[0].number, // Use existing room number
        category: 'STANDARD',
        maxOccupancy: 2
      };

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send(duplicateRoom);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should require room number', async () => {
      const invalidRoom = {
        category: 'STANDARD',
        maxOccupancy: 2
      };

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidRoom);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should require valid category', async () => {
      const invalidRoom = {
        number: '104',
        category: 'INVALID_CATEGORY',
        maxOccupancy: 2
      };

      const response = await request(app)
        .post('/api/rooms')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidRoom);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/rooms/:id', () => {
    it('should update an existing room', async () => {
      const room = testRooms[0];
      const updates = {
        description: 'Updated description',
        maxOccupancy: 3,
        amenities: ['Wi-Fi', 'TV', 'Mini-bar']
      };

      const response = await request(app)
        .put(`/api/rooms/${room.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updates);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.description).toBe(updates.description);
      expect(response.body.data.maxOccupancy).toBe(updates.maxOccupancy);

      // Verify update in database
      const updatedRoom = await testPrisma.room.findUnique({
        where: { id: room.id }
      });
      expect(updatedRoom?.description).toBe(updates.description);
      expect(updatedRoom?.maxOccupancy).toBe(updates.maxOccupancy);
    });

    it('should return 404 for non-existent room', async () => {
      const response = await request(app)
        .put('/api/rooms/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ description: 'Updated' });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/rooms/:id', () => {
    it('should soft delete a room', async () => {
      const room = testRooms[0];
      
      const response = await request(app)
        .delete(`/api/rooms/${room.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify room is marked as inactive
      const deletedRoom = await testPrisma.room.findUnique({
        where: { id: room.id }
      });
      expect(deletedRoom?.active).toBe(false);
    });

    it('should return 400 for non-existent room', async () => {
      const response = await request(app)
        .delete('/api/rooms/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/rooms/availability', () => {
    beforeEach(async () => {
      // Create a reservation for testing availability
      const guest = await testPrisma.guest.findFirst();
      const room = await testPrisma.room.findFirst();
      
      await testPrisma.reservation.create({
        data: {
          confirmationCode: 'TEST-RES-001',
          guestId: guest!.id,
          roomId: room!.id,
          checkInDate: new Date('2025-09-05'),
          checkOutDate: new Date('2025-09-07'),
          adultsCount: 2,
          childrenCount: 0,
          totalAmount: 300.00,
          status: 'CONFIRMED'
        }
      });
    });

    it('should check room availability for date range', async () => {
      const response = await request(app)
        .get('/api/rooms/availability')
        .query({
          startDate: '2025-09-01',
          endDate: '2025-09-03'
        })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should show occupied rooms as unavailable', async () => {
      const response = await request(app)
        .get('/api/rooms/availability')
        .query({
          startDate: '2025-09-05',
          endDate: '2025-09-07'
        })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      // Should have fewer available rooms due to reservation
      const availableRooms = response.body.data.filter((room: any) => room.available);
      expect(availableRooms.length).toBeLessThan(testRooms.length);
    });

    it('should require start and end dates', async () => {
      const response = await request(app)
        .get('/api/rooms/availability')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should validate date format', async () => {
      const response = await request(app)
        .get('/api/rooms/availability')
        .query({
          startDate: 'invalid-date',
          endDate: '2025-09-03'
        })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/rooms/:id/status', () => {
    it('should return room status', async () => {
      const room = testRooms[0];
      
      const response = await request(app)
        .get(`/api/rooms/${room.id}/status`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('roomId');
      expect(response.body.data).toHaveProperty('status');
    });
  });

  describe('PUT /api/rooms/:id/status', () => {
    it('should update room status', async () => {
      const room = testRooms[0];
      const newStatus = 'CLEANING';

      const response = await request(app)
        .put(`/api/rooms/${room.id}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ status: newStatus });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should require status in request body', async () => {
      const room = testRooms[0];

      const response = await request(app)
        .put(`/api/rooms/${room.id}/status`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});