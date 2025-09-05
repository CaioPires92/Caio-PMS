'use client';

import { Calendar, Users, CheckCircle, Clock } from 'lucide-react';

interface Reservation {
  id: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  status: 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | 'NO_SHOW';
  totalAmount: number;
}

interface ReservationStatsProps {
  reservations: Reservation[];
}

export default function ReservationStats({ reservations }: ReservationStatsProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const stats = {
    total: reservations.length,
    checkinToday: reservations.filter(r => {
      const checkIn = new Date(r.checkIn);
      checkIn.setHours(0, 0, 0, 0);
      return checkIn.getTime() === today.getTime();
    }).length,
    checkoutToday: reservations.filter(r => {
      const checkOut = new Date(r.checkOut);
      checkOut.setHours(0, 0, 0, 0);
      return checkOut.getTime() === today.getTime();
    }).length,
    inHouse: reservations.filter(r => r.status === 'CHECKED_IN').length,
    totalRevenue: reservations
      .filter(r => r.status !== 'CANCELLED')
      .reduce((sum, r) => sum + r.totalAmount, 0),
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const statCards = [
    {
      name: 'Check-ins Hoje',
      value: stats.checkinToday.toString(),
      icon: Calendar,
      color: 'bg-blue-500',
      description: 'Chegadas programadas',
    },
    {
      name: 'Check-outs Hoje',
      value: stats.checkoutToday.toString(),
      icon: Clock,
      color: 'bg-green-500',
      description: 'Saídas programadas',
    },
    {
      name: 'Hóspedes In-house',
      value: stats.inHouse.toString(),
      icon: Users,
      color: 'bg-purple-500',
      description: 'Atualmente no hotel',
    },
    {
      name: 'Receita Total',
      value: formatCurrency(stats.totalRevenue),
      icon: CheckCircle,
      color: 'bg-indigo-500',
      description: 'Reservas ativas',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {statCards.map((item) => (
        <div
          key={item.name}
          className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
        >
          <dt>
            <div className={`absolute ${item.color} rounded-md p-3`}>
              <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <p className="ml-16 text-sm font-medium text-gray-500 truncate">
              {item.name}
            </p>
          </dt>
          <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
            <p className="text-2xl font-semibold text-gray-900">{item.value}</p>
            <div className="absolute bottom-0 inset-x-0 bg-gray-50 px-4 py-4 sm:px-6">
              <div className="text-sm text-gray-500">{item.description}</div>
            </div>
          </dd>
        </div>
      ))}
    </div>
  );
}