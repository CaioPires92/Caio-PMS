const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3005;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Mock data
const users = [
  {
    id: '1',
    email: 'admin@demohotel.com.br',
    password: 'admin123',
    fullName: 'Administrador',
    role: 'ADMIN',
    hotelId: '1',
    isActive: true
  },
  {
    id: '2',
    email: 'recepcao@demohotel.com.br',
    password: 'recep123',
    fullName: 'Recepcionista',
    role: 'RECEPTIONIST',
    hotelId: '1',
    isActive: true
  }
];

const rooms = [
  {
    id: '1',
    number: '101',
    category: 'STANDARD',
    status: 'AVAILABLE',
    maxOccupancy: 2,
    description: 'Quarto standard com vista para o jardim',
    amenities: ['Wi-Fi', 'TV', 'Ar Condicionado'],
    isActive: true
  },
  {
    id: '2',
    number: '102',
    category: 'SUPERIOR',
    status: 'OCCUPIED',
    maxOccupancy: 3,
    description: 'Quarto superior com varanda',
    amenities: ['Wi-Fi', 'TV', 'Ar Condicionado', 'Frigobar'],
    isActive: true,
    currentReservation: {
      id: '1',
      guest: { fullName: 'João Silva' },
      checkIn: '2024-01-15',
      checkOut: '2024-01-18'
    }
  }
];

const guests = [
  {
    id: '1',
    fullName: 'João Silva',
    email: 'joao@email.com',
    phone: '11999999999',
    document: '12345678901',
    documentType: 'CPF',
    dateOfBirth: '1985-05-15',
    nationality: 'Brasileira',
    isActive: true,
    _count: { reservations: 3 }
  }
];

const reservations = [
  {
    id: '1',
    checkIn: '2024-01-15',
    checkOut: '2024-01-18',
    adults: 2,
    children: 0,
    status: 'CHECKED_IN',
    totalAmount: 450.00,
    guest: {
      id: '1',
      fullName: 'João Silva',
      email: 'joao@email.com'
    },
    room: {
      id: '2',
      number: '102',
      category: 'SUPERIOR'
    },
    createdAt: '2024-01-10T10:00:00Z'
  }
];

const folios = [
  {
    id: '1',
    reservationId: '1',
    guestName: 'João Silva',
    roomNumber: '102',
    checkIn: '2024-01-15',
    checkOut: '2024-01-18',
    status: 'OPEN',
    balance: 150.00,
    totalCharges: 450.00,
    totalPayments: 300.00,
    transactions: [
      {
        id: '1',
        type: 'CHARGE',
        amount: 150.00,
        description: 'Diária - Quarto 102',
        createdAt: '2024-01-15T14:00:00Z'
      },
      {
        id: '2',
        type: 'PAYMENT',
        amount: 300.00,
        description: 'Pagamento - Cartão de Crédito',
        createdAt: '2024-01-16T10:00:00Z'
      }
    ]
  }
];

const cashSessions = [
  {
    id: '1',
    openingAmount: 100.00,
    closingAmount: 250.00,
    expectedAmount: 245.00,
    difference: 5.00,
    status: 'CLOSED',
    openedAt: '2024-01-15T08:00:00Z',
    closedAt: '2024-01-15T18:00:00Z',
    user: { fullName: 'Recepcionista' },
    transactions: []
  }
];

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, error: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, 'hotel-pms-super-secret-jwt-key-change-in-production');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ success: false, error: 'Invalid token' });
  }
};

// Routes
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ 
      success: false, 
      error: 'Invalid credentials' 
    });
  }

  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    'hotel-pms-super-secret-jwt-key-change-in-production',
    { expiresIn: '24h' }
  );

  const refreshToken = jwt.sign(
    { userId: user.id },
    'hotel-pms-refresh-secret-key-change-in-production',
    { expiresIn: '7d' }
  );

  res.json({
    success: true,
    data: {
      accessToken: token,
      refreshToken: refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        hotelId: user.hotelId,
        isActive: user.isActive
      }
    }
  });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ success: false, error: 'User not found' });
  }

  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      hotelId: user.hotelId,
      isActive: user.isActive
    }
  });
});

app.get('/api/dashboard/overview', authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: {
      totalRooms: rooms.length,
      occupiedRooms: rooms.filter(r => r.status === 'OCCUPIED').length,
      availableRooms: rooms.filter(r => r.status === 'AVAILABLE').length,
      outOfOrderRooms: rooms.filter(r => r.status === 'BLOCKED').length,
      totalGuests: guests.length,
      checkInsToday: 2,
      checkOutsToday: 1,
      totalRevenue: 1250.00,
      occupancyRate: 65.5,
      averageDailyRate: 180.00
    }
  });
});

app.get('/api/rooms', authenticateToken, (req, res) => {
  res.json({ success: true, data: rooms });
});

app.get('/api/guests', authenticateToken, (req, res) => {
  res.json({ success: true, data: guests });
});

app.get('/api/reservations', authenticateToken, (req, res) => {
  res.json({ success: true, data: reservations });
});

app.get('/api/folios', authenticateToken, (req, res) => {
  res.json({ success: true, data: folios });
});

app.get('/api/cash-sessions/current', authenticateToken, (req, res) => {
  res.json({ success: true, data: null }); // No current session
});

app.get('/api/cash-sessions/history', authenticateToken, (req, res) => {
  res.json({ success: true, data: cashSessions });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Mock Hotel PMS API running on http://localhost:${PORT}`);
  console.log(`📖 Health check: http://localhost:${PORT}/health`);
  console.log(`🔐 Test credentials:`);
  console.log(`   Admin: admin@demohotel.com.br / admin123`);
  console.log(`   Recepcionista: recepcao@demohotel.com.br / recep123`);
});