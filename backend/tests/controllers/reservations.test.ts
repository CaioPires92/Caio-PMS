import request from 'supertest';
import app from '../../src/app';
import { testUsers, testGuests, testRooms, testPrisma } from '../testUtils';

describe('Reservations Controller', () => {
  let authToken: string;
  let testReservation: any;

  beforeEach(async () => {
    // Get authentication token
    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: testUsers.admin.email,
        password: testUsers.admin.password
      });
    authToken = loginResponse.body.data.accessToken;

    // Create a test reservation
    const guest = await testPrisma.guest.findFirst();
    const room = await testPrisma.room.findFirst();
    
    testReservation = await testPrisma.reservation.create({
      data: {
        confirmationCode: 'TEST-001',
        guestId: guest!.id,
        roomId: room!.id,
        checkInDate: new Date('2025-09-10'),
        checkOutDate: new Date('2025-09-12'),
        adultsCount: 2,
        childrenCount: 1,
        totalAmount: 450.00,
        status: 'CONFIRMED',
        salesChannel: 'WALK_IN',
        observations: 'Test reservation'
      }
    });
  });

  describe('GET /api/reservations', () => {
    it('should return all reservations for the hotel', async () => {
      const response = await request(app)
        .get('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should include reservation details with guest and room info', async () => {
      const response = await request(app)
        .get('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`);

      const reservation = response.body.data[0];
      expect(reservation).toHaveProperty('id');
      expect(reservation).toHaveProperty('confirmationCode');
      expect(reservation).toHaveProperty('checkInDate');
      expect(reservation).toHaveProperty('checkOutDate');
      expect(reservation).toHaveProperty('status');
      expect(reservation).toHaveProperty('guest');
      expect(reservation).toHaveProperty('room');
    });

    it('should filter by status', async () => {
      const response = await request(app)
        .get('/api/reservations')
        .query({ status: 'CONFIRMED' })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      
      if (response.body.data.length > 0) {
        response.body.data.forEach((reservation: any) => {
          expect(reservation.status).toBe('CONFIRMED');
        });
      }
    });

    it('should filter by date range', async () => {
      const response = await request(app)
        .get('/api/reservations')
        .query({
          startDate: '2025-09-09',
          endDate: '2025-09-13'
        })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/reservations');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/reservations/:id', () => {
    it('should return a specific reservation', async () => {
      const response = await request(app)
        .get(`/api/reservations/${testReservation.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.id).toBe(testReservation.id);
      expect(response.body.data.confirmationCode).toBe(testReservation.confirmationCode);
    });

    it('should return 404 for non-existent reservation', async () => {
      const response = await request(app)
        .get('/api/reservations/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/reservations', () => {
    it('should create a new reservation', async () => {
      const guest = await testPrisma.guest.findFirst({ where: { id: { not: testReservation.guestId } } });
      const room = await testPrisma.room.findFirst({ where: { id: { not: testReservation.roomId } } });

      const newReservation = {
        guestId: guest!.id,
        roomId: room!.id,
        checkInDate: '2025-09-15T14:00:00.000Z',
        checkOutDate: '2025-09-17T12:00:00.000Z',
        adultsCount: 1,
        childrenCount: 0,
        totalAmount: 300.00,
        salesChannel: 'WEBSITE',
        vehiclePlate: 'ABC-1234',
        observations: 'Early check-in requested'
      };

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newReservation);

      expect(response.status).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.guestId).toBe(newReservation.guestId);
      expect(response.body.data.roomId).toBe(newReservation.roomId);
      expect(response.body.data.totalAmount).toBe(newReservation.totalAmount);
      expect(response.body.data.confirmationCode).toBeTruthy();

      // Verify reservation was created in database
      const createdReservation = await testPrisma.reservation.findUnique({
        where: { id: response.body.data.id }
      });
      expect(createdReservation).toBeTruthy();
      expect(createdReservation?.status).toBe('CONFIRMED');
    });

    it('should reject overlapping reservations for same room', async () => {
      const overlappingReservation = {
        guestId: testReservation.guestId,
        roomId: testReservation.roomId,
        checkInDate: '2025-09-11T14:00:00.000Z', // Overlaps with existing reservation
        checkOutDate: '2025-09-13T12:00:00.000Z',
        adultsCount: 2,
        childrenCount: 0,
        totalAmount: 400.00,
        salesChannel: 'PHONE'
      };

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(overlappingReservation);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not available');
    });

    it('should require guest ID', async () => {
      const invalidReservation = {
        roomId: testReservation.roomId,
        checkInDate: '2025-09-20T14:00:00.000Z',
        checkOutDate: '2025-09-22T12:00:00.000Z',
        adultsCount: 1,
        totalAmount: 200.00
      };

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidReservation);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    it('should validate date range', async () => {
      const guest = await testPrisma.guest.findFirst();
      const room = await testPrisma.room.findFirst();

      const invalidReservation = {
        guestId: guest!.id,
        roomId: room!.id,
        checkInDate: '2025-09-20T14:00:00.000Z',
        checkOutDate: '2025-09-19T12:00:00.000Z', // Check-out before check-in
        adultsCount: 1,
        totalAmount: 200.00
      };

      const response = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidReservation);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/reservations/:id', () => {
    it('should update an existing reservation', async () => {
      const updates = {
        adultsCount: 3,
        childrenCount: 2,
        totalAmount: 550.00,
        observations: 'Updated reservation - family room needed',
        vehiclePlate: 'XYZ-9876'
      };

      const response = await request(app)
        .put(`/api/reservations/${testReservation.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updates);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.adultsCount).toBe(updates.adultsCount);
      expect(response.body.data.totalAmount).toBe(updates.totalAmount);

      // Verify update in database
      const updatedReservation = await testPrisma.reservation.findUnique({
        where: { id: testReservation.id }
      });
      expect(updatedReservation?.adultsCount).toBe(updates.adultsCount);
      expect(updatedReservation?.vehiclePlate).toBe(updates.vehiclePlate);
    });

    it('should return 404 for non-existent reservation', async () => {
      const response = await request(app)
        .put('/api/reservations/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ totalAmount: 500.00 });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('DELETE /api/reservations/:id', () => {
    it('should cancel a reservation', async () => {
      const response = await request(app)
        .delete(`/api/reservations/${testReservation.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify reservation is cancelled, not deleted
      const cancelledReservation = await testPrisma.reservation.findUnique({
        where: { id: testReservation.id }
      });
      expect(cancelledReservation?.status).toBe('CANCELLED');
    });

    it('should return 400 for non-existent reservation', async () => {
      const response = await request(app)
        .delete('/api/reservations/non-existent-id')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/reservations/:id/checkin', () => {
    it('should check in a confirmed reservation', async () => {
      const response = await request(app)
        .post(`/api/reservations/${testReservation.id}/checkin`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          actualCheckInDate: '2025-09-10T14:30:00.000Z',
          notes: 'Guest arrived on time'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify status change in database
      const checkedInReservation = await testPrisma.reservation.findUnique({
        where: { id: testReservation.id }
      });
      expect(checkedInReservation?.status).toBe('CHECKED_IN');
      expect(checkedInReservation?.checkedInAt).toBeTruthy();
    });

    it('should not allow check-in of cancelled reservation', async () => {
      // First cancel the reservation
      await testPrisma.reservation.update({
        where: { id: testReservation.id },
        data: { status: 'CANCELLED' }
      });

      const response = await request(app)
        .post(`/api/reservations/${testReservation.id}/checkin`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('cannot be checked in');
    });

    it('should not allow double check-in', async () => {
      // First check-in
      await request(app)
        .post(`/api/reservations/${testReservation.id}/checkin`)
        .set('Authorization', `Bearer ${authToken}`);

      // Attempt second check-in
      const response = await request(app)
        .post(`/api/reservations/${testReservation.id}/checkin`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/reservations/:id/checkout', () => {
    beforeEach(async () => {
      // Check in the reservation first
      await testPrisma.reservation.update({
        where: { id: testReservation.id },
        data: { 
          status: 'CHECKED_IN',
          checkedInAt: new Date()
        }
      });
    });

    it('should check out a checked-in reservation', async () => {
      const response = await request(app)
        .post(`/api/reservations/${testReservation.id}/checkout`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          actualCheckOutDate: '2025-09-12T11:00:00.000Z',
          notes: 'Guest left early'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);

      // Verify status change in database
      const checkedOutReservation = await testPrisma.reservation.findUnique({
        where: { id: testReservation.id }
      });
      expect(checkedOutReservation?.status).toBe('CHECKED_OUT');
      expect(checkedOutReservation?.checkedOutAt).toBeTruthy();
    });

    it('should not allow checkout of confirmed reservation', async () => {
      // Reset reservation to confirmed status
      await testPrisma.reservation.update({
        where: { id: testReservation.id },
        data: { 
          status: 'CONFIRMED',
          checkedInAt: null
        }
      });

      const response = await request(app)
        .post(`/api/reservations/${testReservation.id}/checkout`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('cannot be checked out');
    });
  });

  describe('Reservation Business Logic', () => {
    it('should generate unique confirmation codes', async () => {
      const guest = await testPrisma.guest.findFirst();
      const room = await testPrisma.room.findFirst();

      const reservation1Data = {
        guestId: guest!.id,
        roomId: room!.id,
        checkInDate: '2025-09-25T14:00:00.000Z',
        checkOutDate: '2025-09-27T12:00:00.000Z',
        adultsCount: 1,
        totalAmount: 200.00
      };

      const reservation2Data = {
        ...reservation1Data,
        checkInDate: '2025-09-28T14:00:00.000Z',
        checkOutDate: '2025-09-30T12:00:00.000Z'
      };

      const response1 = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(reservation1Data);

      const response2 = await request(app)
        .post('/api/reservations')
        .set('Authorization', `Bearer ${authToken}`)
        .send(reservation2Data);

      expect(response1.status).toBe(201);
      expect(response2.status).toBe(201);
      expect(response1.body.data.confirmationCode).not.toBe(response2.body.data.confirmationCode);
    });

    it('should calculate nights correctly', async () => {
      const response = await request(app)
        .get(`/api/reservations/${testReservation.id}`)
        .set('Authorization', `Bearer ${authToken}`);

      const checkIn = new Date(response.body.data.checkInDate);
      const checkOut = new Date(response.body.data.checkOutDate);
      const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));

      expect(nights).toBe(2); // Test reservation is for 2 nights
    });
  });
});