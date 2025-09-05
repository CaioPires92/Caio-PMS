'use client';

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

interface RoomStatusChartProps {
  data: DashboardStats;
}

export default function RoomStatusChart({ data }: RoomStatusChartProps) {
  const roomData = [
    {
      status: 'Occupied',
      count: data.occupiedRooms,
      color: 'bg-blue-500',
      percentage: (data.occupiedRooms / data.totalRooms) * 100,
    },
    {
      status: 'Available',
      count: data.availableRooms,
      color: 'bg-green-500',
      percentage: (data.availableRooms / data.totalRooms) * 100,
    },
    {
      status: 'Out of Order',
      count: data.outOfOrderRooms,
      color: 'bg-red-500',
      percentage: (data.outOfOrderRooms / data.totalRooms) * 100,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Summary */}
      <div className="text-center">
        <div className="text-3xl font-bold text-gray-900">
          {data.totalRooms}
        </div>
        <div className="text-sm text-gray-500">Total Rooms</div>
      </div>

      {/* Visual Chart */}
      <div className="space-y-4">
        {roomData.map((item) => (
          <div key={item.status} className="flex items-center">
            <div className="flex items-center flex-1">
              <div className={`w-4 h-4 rounded-full ${item.color} mr-3`} />
              <span className="text-sm font-medium text-gray-700 flex-1">
                {item.status}
              </span>
              <span className="text-sm text-gray-500 mr-4">
                {item.count} rooms
              </span>
            </div>
            <div className="w-24 bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full ${item.color}`}
                style={{ width: `${item.percentage}%` }}
              />
            </div>
            <span className="text-sm text-gray-500 ml-2 w-12 text-right">
              {item.percentage.toFixed(0)}%
            </span>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="border-t pt-4">
        <div className="grid grid-cols-3 gap-4 text-center">
          {roomData.map((item) => (
            <div key={item.status}>
              <div className="text-lg font-semibold text-gray-900">
                {item.count}
              </div>
              <div className="text-xs text-gray-500">{item.status}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}