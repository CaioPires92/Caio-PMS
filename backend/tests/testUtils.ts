import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

// Mock Prisma for testing without database connection
let useMockDatabase = process.env.NODE_ENV === 'test' && !process.env.TEST_DATABASE_URL;

// Test database instance
export const testPrisma = useMockDatabase 
  ? createMockPrisma()
  : new PrismaClient({
      datasources: {
        db: {
          url: process.env.TEST_DATABASE_URL || 'postgresql://username:password@localhost:5432/hotel_pms_test?schema=public'
        }
      }
    });

// Mock Prisma implementation for testing without database
function createMockPrisma() {
  const mockData: any = {
    hotels: [],
    users: [],
    rooms: [],
    guests: [],
    companies: [],
    reservations: [],
    paymentMethods: []
  };

  return {
    hotel: {
      create: jest.fn().mockImplementation(({ data }) => {
        const item = { ...data, id: data.id || 'mock-id-' + Date.now() };
        mockData.hotels.push(item);
        return Promise.resolve(item);
      }),
      findUnique: jest.fn().mockImplementation(({ where }) => {
        const item = mockData.hotels.find((h: any) => h.id === where.id);
        return Promise.resolve(item || null);
      }),
      deleteMany: jest.fn().mockImplementation(() => {
        mockData.hotels = [];
        return Promise.resolve({ count: 0 });
      })
    },
    user: {
      create: jest.fn().mockImplementation(({ data }) => {
        const item = { ...data, id: data.id || 'mock-user-' + Date.now() };
        mockData.users.push(item);
        return Promise.resolve(item);
      }),
      findUnique: jest.fn().mockImplementation(({ where }) => {
        const item = mockData.users.find((u: any) => 
          (where.id && u.id === where.id) || 
          (where.email && u.email === where.email)
        );
        return Promise.resolve(item || null);
      }),
      update: jest.fn().mockImplementation(({ where, data }) => {
        const index = mockData.users.findIndex((u: any) => u.id === where.id);
        if (index >= 0) {
          mockData.users[index] = { ...mockData.users[index], ...data };
          return Promise.resolve(mockData.users[index]);
        }
        return Promise.resolve(null);
      }),
      deleteMany: jest.fn().mockImplementation(() => {
        mockData.users = [];
        return Promise.resolve({ count: 0 });
      })
    },
    room: {
      create: jest.fn().mockImplementation(({ data }) => {
        const item = { ...data, id: data.id || 'mock-room-' + Date.now() };
        mockData.rooms.push(item);
        return Promise.resolve(item);
      }),
      findMany: jest.fn().mockImplementation(() => {
        return Promise.resolve(mockData.rooms);
      }),
      findUnique: jest.fn().mockImplementation(({ where }) => {
        const item = mockData.rooms.find((r: any) => r.id === where.id);
        return Promise.resolve(item || null);
      }),
      findFirst: jest.fn().mockImplementation(() => {
        return Promise.resolve(mockData.rooms[0] || null);
      }),
      count: jest.fn().mockImplementation(() => {
        return Promise.resolve(mockData.rooms.length);
      }),
      update: jest.fn().mockImplementation(({ where, data }) => {
        const index = mockData.rooms.findIndex((r: any) => r.id === where.id);
        if (index >= 0) {
          mockData.rooms[index] = { ...mockData.rooms[index], ...data };
          return Promise.resolve(mockData.rooms[index]);
        }
        throw new Error('Room not found');
      }),
      deleteMany: jest.fn().mockImplementation(() => {
        mockData.rooms = [];
        return Promise.resolve({ count: 0 });
      })
    },
    guest: {
      create: jest.fn().mockImplementation(({ data }) => {
        const item = { ...data, id: data.id || 'mock-guest-' + Date.now() };
        mockData.guests.push(item);
        return Promise.resolve(item);
      }),
      findMany: jest.fn().mockImplementation(() => {
        return Promise.resolve(mockData.guests);
      }),
      findUnique: jest.fn().mockImplementation(({ where }) => {
        const item = mockData.guests.find((g: any) => g.id === where.id);
        return Promise.resolve(item || null);
      }),
      findFirst: jest.fn().mockImplementation(() => {
        return Promise.resolve(mockData.guests[0] || null);
      }),
      update: jest.fn().mockImplementation(({ where, data }) => {
        const index = mockData.guests.findIndex((g: any) => g.id === where.id);
        if (index >= 0) {
          mockData.guests[index] = { ...mockData.guests[index], ...data };
          return Promise.resolve(mockData.guests[index]);
        }
        throw new Error('Guest not found');
      }),
      delete: jest.fn().mockImplementation(({ where }) => {
        const index = mockData.guests.findIndex((g: any) => g.id === where.id);
        if (index >= 0) {
          const deleted = mockData.guests.splice(index, 1)[0];
          return Promise.resolve(deleted);
        }
        throw new Error('Guest not found');
      }),
      deleteMany: jest.fn().mockImplementation(() => {
        mockData.guests = [];
        return Promise.resolve({ count: 0 });
      })
    },
    company: {
      create: jest.fn().mockImplementation(({ data }) => {
        const item = { ...data, id: data.id || 'mock-company-' + Date.now() };
        mockData.companies.push(item);
        return Promise.resolve(item);
      }),
      deleteMany: jest.fn().mockImplementation(() => {
        mockData.companies = [];
        return Promise.resolve({ count: 0 });
      })
    },
    reservation: {
      create: jest.fn().mockImplementation(({ data }) => {
        const item = { 
          ...data, 
          id: data.id || 'mock-reservation-' + Date.now(),
          confirmationCode: data.confirmationCode || 'CONF-' + Date.now()
        };
        mockData.reservations.push(item);
        return Promise.resolve(item);
      }),
      findMany: jest.fn().mockImplementation(({ include }) => {
        let reservations = mockData.reservations;
        if (include) {
          reservations = reservations.map((r: any) => ({
            ...r,
            guest: include.guest ? mockData.guests.find((g: any) => g.id === r.guestId) : undefined,
            room: include.room ? mockData.rooms.find((rm: any) => rm.id === r.roomId) : undefined
          }));
        }
        return Promise.resolve(reservations);
      }),
      findUnique: jest.fn().mockImplementation(({ where }) => {
        const item = mockData.reservations.find((r: any) => r.id === where.id);
        return Promise.resolve(item || null);
      }),
      count: jest.fn().mockImplementation(() => {
        return Promise.resolve(mockData.reservations.length);
      }),
      aggregate: jest.fn().mockImplementation(() => {
        return Promise.resolve({ _sum: { totalAmount: 1000 } });
      }),
      update: jest.fn().mockImplementation(({ where, data }) => {
        const index = mockData.reservations.findIndex((r: any) => r.id === where.id);
        if (index >= 0) {
          mockData.reservations[index] = { ...mockData.reservations[index], ...data };
          return Promise.resolve(mockData.reservations[index]);
        }
        throw new Error('Reservation not found');
      }),
      deleteMany: jest.fn().mockImplementation(() => {
        mockData.reservations = [];
        return Promise.resolve({ count: 0 });
      })
    },
    paymentMethod: {
      create: jest.fn().mockImplementation(({ data }) => {
        const item = { ...data, id: data.id || 'mock-payment-' + Date.now() };
        mockData.paymentMethods.push(item);
        return Promise.resolve(item);
      }),
      deleteMany: jest.fn().mockImplementation(() => {
        mockData.paymentMethods = [];
        return Promise.resolve({ count: 0 });
      })
    },
    // Mock other entities with basic implementations
    folioTransaction: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    folio: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    roomBlock: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    product: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    ratePlan: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    cashSession: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    $disconnect: jest.fn().mockResolvedValue(undefined)
  } as any;
}

// Test data
export const testHotel = {
  id: 'test-hotel-id',
  name: 'Test Hotel',
  address: 'Test Address, 123',
  phone: '+55 11 99999-9999',
  email: 'test@hotel.com',
  settings: {
    timezone: 'America/Sao_Paulo',
    currency: 'BRL',
    checkInTime: '14:00',
    checkOutTime: '12:00'
  }
};

export const testUsers = {
  admin: {
    id: 'test-admin-id',
    hotelId: testHotel.id,
    email: 'admin@test.com',
    password: 'admin123',
    fullName: 'Test Admin',
    role: 'ADMIN' as const
  },
  receptionist: {
    id: 'test-receptionist-id',
    hotelId: testHotel.id,
    email: 'recep@test.com',
    password: 'recep123',
    fullName: 'Test Receptionist',
    role: 'RECEPTIONIST' as const
  }
};

export const testRooms = [
  {
    id: 'test-room-1',
    hotelId: testHotel.id,
    number: '101',
    category: 'STANDARD' as const,
    maxOccupancy: 2,
    description: 'Standard room',
    amenities: ['Wi-Fi', 'TV']
  },
  {
    id: 'test-room-2',
    hotelId: testHotel.id,
    number: '102',
    category: 'SUPERIOR' as const,
    maxOccupancy: 3,
    description: 'Superior room',
    amenities: ['Wi-Fi', 'TV', 'Balcony']
  }
];

export const testGuests = [
  {
    id: 'test-guest-1',
    fullName: 'João Silva',
    email: 'joao@test.com',
    cpf: '123.456.789-00',
    phone: '(11) 99999-1234'
  },
  {
    id: 'test-guest-2',
    fullName: 'Maria Santos',
    email: 'maria@test.com',
    cpf: '987.654.321-00',
    phone: '(11) 88888-5678'
  }
];

export const testCompany = {
  id: 'test-company-1',
  hotelId: testHotel.id,
  name: 'Test Company',
  cnpj: '12.345.678/0001-99',
  email: 'company@test.com',
  contact: 'John Doe'
};

export const testPaymentMethods = [
  { id: 'test-payment-1', name: 'Dinheiro', description: 'Cash payment' },
  { id: 'test-payment-2', name: 'Cartão de Crédito', description: 'Credit card' }
];

// Setup function to run before each test
export async function setupTestDatabase() {
  // Clean existing data
  await cleanupTestDatabase();

  // Create hotel
  await testPrisma.hotel.create({
    data: testHotel
  });

  // Create payment methods
  for (const method of testPaymentMethods) {
    await testPrisma.paymentMethod.create({
      data: method
    });
  }

  // Create users with hashed passwords
  for (const user of Object.values(testUsers)) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    await testPrisma.user.create({
      data: {
        ...user,
        password: hashedPassword
      }
    });
  }

  // Create rooms
  for (const room of testRooms) {
    await testPrisma.room.create({
      data: room
    });
  }

  // Create guests
  for (const guest of testGuests) {
    await testPrisma.guest.create({
      data: guest
    });
  }

  // Create company
  await testPrisma.company.create({
    data: testCompany
  });
}

// Cleanup function to run after each test
export async function cleanupTestDatabase() {
  try {
    // Delete in correct order to respect foreign key constraints
    await testPrisma.folioTransaction.deleteMany();
    await testPrisma.folio.deleteMany();
    await testPrisma.reservation.deleteMany();
    await testPrisma.roomBlock.deleteMany();
    await testPrisma.room.deleteMany();
    await testPrisma.guest.deleteMany();
    await testPrisma.company.deleteMany();
    await testPrisma.product.deleteMany();
    await testPrisma.ratePlan.deleteMany();
    await testPrisma.cashSession.deleteMany();
    await testPrisma.user.deleteMany();
    await testPrisma.paymentMethod.deleteMany();
    await testPrisma.hotel.deleteMany();
  } catch (error) {
    // Ignore cleanup errors in mock mode
    if (!useMockDatabase) {
      throw error;
    }
  }
}

// Close database connection
export async function closeDatabaseConnection() {
  try {
    await testPrisma.$disconnect();
  } catch (error) {
    // Ignore disconnect errors in mock mode
  }
}