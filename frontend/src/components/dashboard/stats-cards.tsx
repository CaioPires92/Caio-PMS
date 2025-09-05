'use client';

import { Bed, Users, Calendar, TrendingUp, Clock, CheckCircle } from 'lucide-react';

interface DashboardStats {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  outOfOrderRooms: number;
  totalGuests: number;
  checkInsToday: number;
  checkOutsToday: number;
  totalRevenue: number;
  occupancyRate: number;
  averageDailyRate: number;
}

interface StatsCardsProps {
  data: DashboardStats;
}

export default function StatsCards({ data }: StatsCardsProps) {
  const stats = [
    {
      name: 'Occupancy Rate',
      value: `${data.occupancyRate.toFixed(1)}%`,
      icon: TrendingUp,
      change: '+2.1%',
      changeType: 'increase',
      description: `${data.occupiedRooms}/${data.totalRooms} rooms occupied`,
    },
    {
      name: 'Available Rooms',
      value: data.availableRooms.toString(),
      icon: Bed,
      change: '-3',
      changeType: 'decrease',
      description: 'Ready for check-in',
    },
    {
      name: 'Check-ins Today',
      value: data.checkInsToday.toString(),
      icon: Calendar,
      change: '+5',
      changeType: 'increase',
      description: 'Arrivals scheduled',
    },
    {
      name: 'Check-outs Today',
      value: data.checkOutsToday.toString(),
      icon: CheckCircle,
      change: '+2',
      changeType: 'increase',
      description: 'Departures scheduled',
    },
    {
      name: 'Total Guests',
      value: data.totalGuests.toString(),
      icon: Users,
      change: '+12',
      changeType: 'increase',
      description: 'Currently in-house',
    },
    {
      name: 'Daily Revenue',
      value: `$${data.totalRevenue.toLocaleString()}`,
      icon: TrendingUp,
      change: '+8.2%',
      changeType: 'increase',
      description: 'Today\'s earnings',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {stats.map((item) => (
        <div
          key={item.name}
          className="relative bg-white pt-5 px-4 pb-12 sm:pt-6 sm:px-6 shadow rounded-lg overflow-hidden"
        >
          <dt>
            <div className="absolute bg-blue-500 rounded-md p-3">
              <item.icon className="h-6 w-6 text-white" aria-hidden="true" />
            </div>
            <p className="ml-16 text-sm font-medium text-gray-500 truncate">
              {item.name}
            </p>
          </dt>
          <dd className="ml-16 pb-6 flex items-baseline sm:pb-7">
            <p className="text-2xl font-semibold text-gray-900">{item.value}</p>
            <p
              className={`ml-2 flex items-baseline text-sm font-semibold ${
                item.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {item.change}
            </p>
            <div className="absolute bottom-0 inset-x-0 bg-gray-50 px-4 py-4 sm:px-6">
              <div className="text-sm text-gray-500">{item.description}</div>
            </div>
          </dd>
        </div>
      ))}
    </div>
  );
}