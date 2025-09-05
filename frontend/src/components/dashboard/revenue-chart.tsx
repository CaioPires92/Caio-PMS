'use client';

import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface RevenueData {
  date: string;
  revenue: number;
  occupancy: number;
}

export default function RevenueChart() {
  const { data: revenueData, isLoading } = useQuery({
    queryKey: ['revenue-chart'],
    queryFn: async () => {
      // Mock data for now since we don't have this endpoint yet
      const mockData: RevenueData[] = [];
      const today = new Date();
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        
        mockData.push({
          date: date.toISOString().split('T')[0],
          revenue: Math.floor(Math.random() * 5000) + 3000,
          occupancy: Math.floor(Math.random() * 30) + 70,
        });
      }
      
      return mockData;
    },
  });

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-64 bg-gray-300 rounded"></div>
      </div>
    );
  }

  const maxRevenue = Math.max(...(revenueData?.map(d => d.revenue) || [0]));
  const totalRevenue = revenueData?.reduce((sum, d) => sum + d.revenue, 0) || 0;
  const avgRevenue = totalRevenue / (revenueData?.length || 1);
  const yesterdayRevenue = revenueData?.[revenueData.length - 2]?.revenue || 0;
  const todayRevenue = revenueData?.[revenueData.length - 1]?.revenue || 0;
  const revenueChange = yesterdayRevenue ? ((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-900">
            ${todayRevenue.toLocaleString()}
          </div>
          <div className="text-sm text-gray-500">Today's Revenue</div>
          <div className={`text-sm flex items-center mt-1 ${
            revenueChange >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {revenueChange >= 0 ? (
              <TrendingUp className="h-4 w-4 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 mr-1" />
            )}
            {Math.abs(revenueChange).toFixed(1)}% vs yesterday
          </div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-900">
            ${avgRevenue.toFixed(0).toLocaleString()}
          </div>
          <div className="text-sm text-gray-500">7-Day Average</div>
        </div>
        
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-2xl font-bold text-gray-900">
            ${totalRevenue.toLocaleString()}
          </div>
          <div className="text-sm text-gray-500">7-Day Total</div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Daily Revenue</h3>
        <div className="space-y-3">
          {revenueData?.map((day, index) => {
            const heightPercentage = (day.revenue / maxRevenue) * 100;
            const date = new Date(day.date);
            const isToday = date.toDateString() === new Date().toDateString();
            
            return (
              <div key={day.date} className="flex items-end space-x-2">
                <div className="w-16 text-xs text-gray-500 flex-shrink-0">
                  {date.toLocaleDateString('en-US', { 
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                  })}
                  {isToday && (
                    <div className="text-blue-600 font-medium">Today</div>
                  )}
                </div>
                <div className="flex-1 flex items-end space-x-2">
                  <div className="flex-1 bg-gray-200 rounded overflow-hidden" style={{ height: '40px' }}>
                    <div 
                      className={`${isToday ? 'bg-blue-500' : 'bg-blue-400'} transition-all duration-300 rounded`}
                      style={{ 
                        height: `${heightPercentage}%`,
                        minHeight: '4px'
                      }}
                    />
                  </div>
                  <div className="w-20 text-sm text-gray-900 text-right">
                    ${day.revenue.toLocaleString()}
                  </div>
                  <div className="w-12 text-xs text-gray-500 text-right">
                    {day.occupancy}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-4 flex justify-end space-x-4 text-xs text-gray-500">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-400 rounded mr-1"></div>
            Revenue
          </div>
          <div>Occupancy %</div>
        </div>
      </div>
    </div>
  );
}