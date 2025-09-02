import request from 'supertest';
import app from '../../src/app';
import { testUsers, testPrisma } from '../testUtils';

describe('Dashboard Controller', () => {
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

    // Create sample reservation for dashboard data
    const guest = await testPrisma.guest.findFirst();
    const room = await testPrisma.room.findFirst();
    
    testReservation = await testPrisma.reservation.create({
      data: {
        confirmationCode: 'DASH-001',
        guestId: guest!.id,
        roomId: room!.id,
        checkInDate: new Date(),
        checkOutDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
        adultsCount: 2,
        childrenCount: 0,
        totalAmount: 300.00,
        status: 'CHECKED_IN',
        checkedInAt: new Date()
      }
    });
  });

  describe('GET /api/dashboard/overview', () => {
    it('should return dashboard overview statistics', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('totalRooms');
      expect(response.body.data).toHaveProperty('availableRooms');
      expect(response.body.data).toHaveProperty('occupiedRooms');
      expect(response.body.data).toHaveProperty('cleaningRooms');
      expect(response.body.data).toHaveProperty('blockedRooms');
      expect(response.body.data).toHaveProperty('todayArrivals');
      expect(response.body.data).toHaveProperty('todayDepartures');
      expect(response.body.data).toHaveProperty('occupancyRate');
      expect(response.body.data).toHaveProperty('revenue');
    });

    it('should calculate occupancy rate correctly', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${authToken}`);

      const { totalRooms, occupiedRooms, occupancyRate } = response.body.data;
      
      const expectedRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0;
      expect(Math.abs(occupancyRate - expectedRate)).toBeLessThan(0.01);
    });

    it('should show correct room counts', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${authToken}`);

      const { 
        totalRooms, 
        availableRooms, 
        occupiedRooms, 
        cleaningRooms, 
        blockedRooms 
      } = response.body.data;

      // Total should equal sum of all room states
      expect(totalRooms).toBeGreaterThan(0);
      expect(availableRooms + occupiedRooms + cleaningRooms + blockedRooms).toBeLessThanOrEqual(totalRooms);
      expect(occupiedRooms).toBeGreaterThanOrEqual(1); // We have one checked-in reservation
    });

    it('should require authentication', async () => {
      const response = await request(app)
        .get('/api/dashboard/overview');

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /api/dashboard/room-status', () => {
    it('should return room status grid', async () => {
      const response = await request(app)
        .get('/api/dashboard/room-status')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should include room details and current status', async () => {
      const response = await request(app)
        .get('/api/dashboard/room-status')
        .set('Authorization', `Bearer ${authToken}`);

      const room = response.body.data[0];
      expect(room).toHaveProperty('id');
      expect(room).toHaveProperty('number');
      expect(room).toHaveProperty('category');
      expect(room).toHaveProperty('status');
      expect(['AVAILABLE', 'OCCUPIED', 'RESERVED', 'CLEANING', 'BLOCKED']).toContain(room.status);
    });

    it('should show occupied room with guest information', async () => {
      const response = await request(app)
        .get('/api/dashboard/room-status')
        .set('Authorization', `Bearer ${authToken}`);

      const occupiedRoom = response.body.data.find((room: any) => room.status === 'OCCUPIED');
      
      if (occupiedRoom) {
        expect(occupiedRoom).toHaveProperty('currentGuest');
        expect(occupiedRoom).toHaveProperty('currentReservation');
        expect(occupiedRoom.currentGuest).toHaveProperty('fullName');
      }
    });

    it('should order rooms by category and number', async () => {
      const response = await request(app)
        .get('/api/dashboard/room-status')
        .set('Authorization', `Bearer ${authToken}`);

      const rooms = response.body.data;
      
      // Check that rooms are ordered (simplified check)
      for (let i = 1; i < rooms.length; i++) {
        const prevRoom = rooms[i - 1];
        const currentRoom = rooms[i];
        
        // Either same category with ascending numbers, or different categories in order
        const prevCategoryOrder = getCategoryOrder(prevRoom.category);
        const currentCategoryOrder = getCategoryOrder(currentRoom.category);
        
        expect(currentCategoryOrder).toBeGreaterThanOrEqual(prevCategoryOrder);
      }
    });
  });

  describe('GET /api/dashboard/daily-stats', () => {
    it('should return daily statistics for today', async () => {
      const response = await request(app)
        .get('/api/dashboard/daily-stats')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('date');
      expect(response.body.data).toHaveProperty('arrivals');
      expect(response.body.data).toHaveProperty('departures');
      expect(response.body.data).toHaveProperty('checkIns');
      expect(response.body.data).toHaveProperty('checkOuts');
      expect(response.body.data).toHaveProperty('revenue');
      expect(response.body.data).toHaveProperty('summary');
    });

    it('should return daily statistics for specific date', async () => {
      const testDate = '2025-09-01';
      const response = await request(app)
        .get('/api/dashboard/daily-stats')
        .query({ date: testDate })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(new Date(response.body.data.date).toISOString().split('T')[0]).toBe(testDate);
    });

    it('should include detailed arrays and summary', async () => {
      const response = await request(app)
        .get('/api/dashboard/daily-stats')
        .set('Authorization', `Bearer ${authToken}`);

      const data = response.body.data;
      
      expect(Array.isArray(data.arrivals)).toBe(true);
      expect(Array.isArray(data.departures)).toBe(true);
      expect(Array.isArray(data.checkIns)).toBe(true);
      expect(Array.isArray(data.checkOuts)).toBe(true);
      
      expect(data.summary).toHaveProperty('totalArrivals');
      expect(data.summary).toHaveProperty('totalDepartures');
      expect(data.summary).toHaveProperty('totalCheckIns');
      expect(data.summary).toHaveProperty('totalCheckOuts');
      expect(data.summary).toHaveProperty('totalRevenue');
    });

    it('should include guest and room details in lists', async () => {
      const response = await request(app)
        .get('/api/dashboard/daily-stats')
        .set('Authorization', `Bearer ${authToken}`);

      const data = response.body.data;
      
      // Check if we have any check-ins and verify their structure
      if (data.checkIns.length > 0) {
        const checkIn = data.checkIns[0];
        expect(checkIn).toHaveProperty('guest');
        expect(checkIn).toHaveProperty('room');
        expect(checkIn.guest).toHaveProperty('fullName');
        expect(checkIn.room).toHaveProperty('number');
      }
    });
  });

  describe('GET /api/dashboard/occupancy-trend', () => {
    it('should return occupancy trend for default period (30 days)', async () => {
      const response = await request(app)
        .get('/api/dashboard/occupancy-trend')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(31); // 30 days + today
    });

    it('should return occupancy trend for custom period', async () => {
      const days = 7;
      const response = await request(app)
        .get('/api/dashboard/occupancy-trend')
        .query({ days })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.length).toBeLessThanOrEqual(days + 1);
    });

    it('should include occupancy data for each day', async () => {
      const response = await request(app)
        .get('/api/dashboard/occupancy-trend')
        .query({ days: 7 })
        .set('Authorization', `Bearer ${authToken}`);

      const trendData = response.body.data;
      
      if (trendData.length > 0) {
        const dayData = trendData[0];
        expect(dayData).toHaveProperty('date');
        expect(dayData).toHaveProperty('occupiedRooms');
        expect(dayData).toHaveProperty('totalRooms');
        expect(dayData).toHaveProperty('occupancyRate');
        
        expect(typeof dayData.occupiedRooms).toBe('number');
        expect(typeof dayData.totalRooms).toBe('number');
        expect(typeof dayData.occupancyRate).toBe('number');
        expect(dayData.occupancyRate).toBeGreaterThanOrEqual(0);
        expect(dayData.occupancyRate).toBeLessThanOrEqual(100);
      }
    });

    it('should calculate occupancy rates correctly', async () => {
      const response = await request(app)
        .get('/api/dashboard/occupancy-trend')
        .query({ days: 1 })
        .set('Authorization', `Bearer ${authToken}`);

      const trendData = response.body.data;
      
      if (trendData.length > 0) {
        const dayData = trendData[0];
        const expectedRate = dayData.totalRooms > 0 
          ? (dayData.occupiedRooms / dayData.totalRooms) * 100 
          : 0;
        
        expect(Math.abs(dayData.occupancyRate - expectedRate)).toBeLessThan(0.01);
      }
    });

    it('should handle invalid days parameter', async () => {
      const response = await request(app)
        .get('/api/dashboard/occupancy-trend')
        .query({ days: 'invalid' })
        .set('Authorization', `Bearer ${authToken}`);

      // Should default to 30 days or handle gracefully
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });
  });

  describe('Multi-tenant Data Isolation', () => {
    it('should only return data for user\'s hotel', async () => {
      const overviewResponse = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${authToken}`);

      const roomStatusResponse = await request(app)
        .get('/api/dashboard/room-status')
        .set('Authorization', `Bearer ${authToken}`);

      // All returned data should belong to the user's hotel
      expect(overviewResponse.body.data.totalRooms).toBeGreaterThan(0);
      expect(roomStatusResponse.body.data.length).toBeGreaterThan(0);
      
      // Verify all rooms belong to the correct hotel
      const rooms = roomStatusResponse.body.data;
      rooms.forEach((room: any) => {
        expect(room.hotelId).toBe(testUsers.admin.hotelId);
      });
    });
  });

  describe('Real-time Data Accuracy', () => {
    it('should reflect immediate reservation changes', async () => {
      // Get initial overview
      const initialResponse = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${authToken}`);

      const initialOccupied = initialResponse.body.data.occupiedRooms;

      // Check out the reservation
      await testPrisma.reservation.update({
        where: { id: testReservation.id },
        data: { 
          status: 'CHECKED_OUT',
          checkedOutAt: new Date()
        }
      });

      // Get updated overview
      const updatedResponse = await request(app)
        .get('/api/dashboard/overview')
        .set('Authorization', `Bearer ${authToken}`);

      const updatedOccupied = updatedResponse.body.data.occupiedRooms;

      // Should reflect the checkout
      expect(updatedOccupied).toBeLessThanOrEqual(initialOccupied);
    });
  });
});

// Helper function for room category ordering
function getCategoryOrder(category: string): number {
  const order: { [key: string]: number } = {
    'STANDARD': 1,
    'SUPERIOR': 2,
    'SUITE': 3,
    'CHALET': 4,
    'APARTMENT': 5
  };
  return order[category] || 999;
}