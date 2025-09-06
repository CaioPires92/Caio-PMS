import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create hotel
  const hotel = await prisma.hotel.create({
    data: {
      name: 'Demo Hotel & Pousada',
      address: 'Rua das Flores, 123 - Centro',
      phone: '+55 11 99999-9999',
      email: 'contato@demohotel.com.br',
      settings: {
        timezone: 'America/Sao_Paulo',
        currency: 'BRL',
        checkInTime: '14:00',
        checkOutTime: '12:00'
      }
    }
  });

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.create({
    data: {
      hotelId: hotel.id,
      email: 'admin@demohotel.com.br',
      password: hashedPassword,
      fullName: 'Administrator',
      role: 'ADMIN'
    }
  });

  // Create receptionist user
  const hashedReceptionistPassword = await bcrypt.hash('recep123', 10);
  await prisma.user.create({
    data: {
      hotelId: hotel.id,
      email: 'recepcao@demohotel.com.br',
      password: hashedReceptionistPassword,
      fullName: 'Recepcionista',
      role: 'RECEPTIONIST'
    }
  });

  // Create payment methods
  const paymentMethods = await prisma.paymentMethod.createMany({
    data: [
      { name: 'Dinheiro', description: 'Pagamento em espécie' },
      { name: 'Cartão de Crédito', description: 'Visa, Master, Elo' },
      { name: 'Cartão de Débito', description: 'Débito em conta' },
      { name: 'PIX', description: 'Transferência instantânea' },
      { name: 'Faturado', description: 'Cobrança posterior' }
    ]
  });

  // Create rooms
  const rooms = await prisma.room.createMany({
    data: [
      {
        hotelId: hotel.id,
        number: '101',
        category: 'STANDARD',
        maxOccupancy: 2,
        description: 'Quarto standard com vista para o jardim',
        amenities: ['Wi-Fi', 'TV', 'Ar-condicionado', 'Frigobar']
      },
      {
        hotelId: hotel.id,
        number: '102',
        category: 'STANDARD',
        maxOccupancy: 2,
        description: 'Quarto standard com vista para a piscina',
        amenities: ['Wi-Fi', 'TV', 'Ar-condicionado', 'Frigobar']
      },
      {
        hotelId: hotel.id,
        number: '103',
        category: 'STANDARD',
        maxOccupancy: 3,
        description: 'Quarto standard triplo',
        amenities: ['Wi-Fi', 'TV', 'Ar-condicionado', 'Frigobar']
      },
      {
        hotelId: hotel.id,
        number: '201',
        category: 'SUPERIOR',
        maxOccupancy: 2,
        description: 'Quarto superior com varanda',
        amenities: ['Wi-Fi', 'TV', 'Ar-condicionado', 'Frigobar', 'Varanda']
      },
      {
        hotelId: hotel.id,
        number: '202',
        category: 'SUPERIOR',
        maxOccupancy: 2,
        description: 'Quarto superior com vista para o mar',
        amenities: ['Wi-Fi', 'TV', 'Ar-condicionado', 'Frigobar', 'Varanda']
      },
      {
        hotelId: hotel.id,
        number: '301',
        category: 'SUITE',
        maxOccupancy: 4,
        description: 'Suíte master com sala de estar',
        amenities: ['Wi-Fi', 'TV', 'Ar-condicionado', 'Frigobar', 'Sala de estar', 'Banheira']
      },
      {
        hotelId: hotel.id,
        number: 'Chalé A',
        category: 'CHALET',
        maxOccupancy: 6,
        description: 'Chalé familiar com cozinha completa',
        amenities: ['Wi-Fi', 'TV', 'Ar-condicionado', 'Cozinha', 'Área gourmet', 'Varanda']
      },
      {
        hotelId: hotel.id,
        number: 'Chalé B',
        category: 'CHALET',
        maxOccupancy: 6,
        description: 'Chalé familiar com vista para a montanha',
        amenities: ['Wi-Fi', 'TV', 'Ar-condicionado', 'Cozinha', 'Área gourmet', 'Varanda']
      }
    ]
  });

  // Create rate plans
  await prisma.ratePlan.createMany({
    data: [
      {
        hotelId: hotel.id,
        name: 'Tarifa Balcão',
        description: 'Tarifa padrão de balcão',
        baseRate: 150.00,
        category: 'STANDARD'
      },
      {
        hotelId: hotel.id,
        name: 'Tarifa Superior',
        description: 'Tarifa para quartos superiores',
        baseRate: 200.00,
        category: 'SUPERIOR'
      },
      {
        hotelId: hotel.id,
        name: 'Tarifa Suíte',
        description: 'Tarifa para suítes',
        baseRate: 350.00,
        category: 'SUITE'
      },
      {
        hotelId: hotel.id,
        name: 'Tarifa Chalé',
        description: 'Tarifa para chalés',
        baseRate: 450.00,
        category: 'CHALET'
      },
      {
        hotelId: hotel.id,
        name: 'Promocional Weekend',
        description: 'Tarifa promocional para finais de semana',
        baseRate: 120.00,
        category: 'STANDARD'
      }
    ]
  });

  // Create sample products
  await prisma.product.createMany({
    data: [
      // Minibar items
      { hotelId: hotel.id, name: 'Água Mineral 500ml', price: 5.00, category: 'minibar' },
      { hotelId: hotel.id, name: 'Refrigerante Lata', price: 8.00, category: 'minibar' },
      { hotelId: hotel.id, name: 'Cerveja Long Neck', price: 12.00, category: 'minibar' },
      { hotelId: hotel.id, name: 'Suco Natural', price: 10.00, category: 'minibar' },
      { hotelId: hotel.id, name: 'Chocolate', price: 6.00, category: 'minibar' },
      { hotelId: hotel.id, name: 'Amendoim', price: 4.00, category: 'minibar' },
      
      // Restaurant items
      { hotelId: hotel.id, name: 'Café da Manhã', price: 25.00, category: 'restaurant' },
      { hotelId: hotel.id, name: 'Almoço Executivo', price: 35.00, category: 'restaurant' },
      { hotelId: hotel.id, name: 'Jantar à la carte', price: 45.00, category: 'restaurant' },
      { hotelId: hotel.id, name: 'Room Service', price: 8.00, category: 'restaurant' },
      
      // Services
      { hotelId: hotel.id, name: 'Lavanderia (peça)', price: 15.00, category: 'service' },
      { hotelId: hotel.id, name: 'Late Check-out', price: 50.00, category: 'service' },
      { hotelId: hotel.id, name: 'Early Check-in', price: 30.00, category: 'service' },
      { hotelId: hotel.id, name: 'Estacionamento Diária', price: 20.00, category: 'service' },
      { hotelId: hotel.id, name: 'Transfer Aeroporto', price: 80.00, category: 'service' },
      { hotelId: hotel.id, name: 'Massagem Relaxante', price: 120.00, category: 'service' }
    ]
  });

  // Create sample guests
  const guest1 = await prisma.guest.create({
    data: {
      fullName: 'João Silva Santos',
      email: 'joao.silva@email.com',
      cpf: '123.456.789-00',
      rg: '12.345.678-9',
      birthDate: new Date('1985-03-15'),
      gender: 'MALE',
      phone: '(11) 99999-1234',
      address: 'Rua das Palmeiras, 456 - São Paulo, SP'
    }
  });

  const guest2 = await prisma.guest.create({
    data: {
      fullName: 'Maria Oliveira Costa',
      email: 'maria.costa@email.com',
      cpf: '987.654.321-00',
      rg: '98.765.432-1',
      birthDate: new Date('1990-07-22'),
      gender: 'FEMALE',
      phone: '(11) 98888-5678',
      address: 'Av. Paulista, 1000 - São Paulo, SP'
    }
  });

  // Create sample company
  const company = await prisma.company.create({
    data: {
      hotelId: hotel.id,
      name: 'Empresa ABC Ltda',
      cnpj: '12.345.678/0001-99',
      email: 'contato@empresa-abc.com.br',
      phone: '(11) 3333-4444',
      address: 'Rua Comercial, 789 - São Paulo, SP',
      contact: 'Carlos Gerente'
    }
  });

  // Create sample corporate guest
  const corporateGuest = await prisma.guest.create({
    data: {
      fullName: 'Ana Paula Executiva',
      email: 'ana.paula@empresa-abc.com.br',
      cpf: '555.666.777-88',
      phone: '(11) 97777-9999',
      companyId: company.id
    }
  });

  console.log('✅ Database seeding completed!');
  console.log(`🏨 Hotel created: ${hotel.name}`);
  console.log('👤 Users created:');
  console.log('   - Admin: admin@demohotel.com.br / admin123');
  console.log('   - Recepcionista: recepcao@demohotel.com.br / recep123');
  console.log(`🏠 Rooms created: 8 rooms`);
  console.log(`💰 Rate plans created: 5 plans`);
  console.log(`🛍️ Products created: 16 items`);
  console.log(`👥 Guests created: 3 guests (1 corporate)`);
  console.log(`🏢 Company created: ${company.name}`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });