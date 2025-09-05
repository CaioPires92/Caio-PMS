'use client';

import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { Calendar, User, CreditCard, Clock, AlertCircle } from 'lucide-react';

interface Activity {
  id: string;
  type: 'check_in' | 'check_out' | 'reservation' | 'payment' | 'maintenance';
  title: string;
  description: string;
  timestamp: string;
  user?: string;
  room?: string;
}

export default function RecentActivityFeed() {
  const { data: activities, isLoading } = useQuery({
    queryKey: ['recent-activities'],
    queryFn: async () => {
      // Mock data for now since we don't have this endpoint yet
      const mockActivities: Activity[] = [
        {
          id: '1',
          type: 'check_in',
          title: 'Guest Check-in',
          description: 'John Smith checked into Room 205',
          timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          user: 'Sarah Wilson',
          room: '205',
        },
        {
          id: '2',
          type: 'payment',
          title: 'Payment Received',
          description: 'Payment of $450.00 processed',
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          user: 'Mike Johnson',
        },
        {
          id: '3',
          type: 'reservation',
          title: 'New Reservation',
          description: 'Reservation for Emily Davis created',
          timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          user: 'Sarah Wilson',
        },
        {
          id: '4',
          type: 'check_out',
          title: 'Guest Check-out',
          description: 'Michael Brown checked out of Room 312',
          timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          user: 'Mike Johnson',
          room: '312',
        },
        {
          id: '5',
          type: 'maintenance',
          title: 'Maintenance Request',
          description: 'AC repair needed in Room 408',
          timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
          user: 'System',
          room: '408',
        },
      ];
      return mockActivities;
    },
    refetchInterval: 60000, // Refresh every minute
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'check_in':
      case 'check_out':
        return Calendar;
      case 'reservation':
        return User;
      case 'payment':
        return CreditCard;
      case 'maintenance':
        return AlertCircle;
      default:
        return Clock;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'check_in':
        return 'text-green-600 bg-green-100';
      case 'check_out':
        return 'text-blue-600 bg-blue-100';
      case 'reservation':
        return 'text-purple-600 bg-purple-100';
      case 'payment':
        return 'text-yellow-600 bg-yellow-100';
      case 'maintenance':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex space-x-4">
              <div className="rounded-full bg-gray-300 h-10 w-10"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                <div className="h-3 bg-gray-300 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flow-root">
        <ul className="-mb-8">
          {activities?.map((activity, activityIdx) => {
            const Icon = getActivityIcon(activity.type);
            const colorClasses = getActivityColor(activity.type);
            
            return (
              <li key={activity.id}>
                <div className="relative pb-8">
                  {activityIdx !== activities.length - 1 && (
                    <span
                      className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"
                      aria-hidden="true"
                    />
                  )}
                  <div className="relative flex space-x-3">
                    <div>
                      <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${colorClasses}`}>
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p className="text-sm text-gray-900 font-medium">
                          {activity.title}
                        </p>
                        <p className="text-sm text-gray-500">
                          {activity.description}
                        </p>
                        {activity.user && (
                          <p className="text-xs text-gray-400">
                            by {activity.user}
                          </p>
                        )}
                      </div>
                      <div className="text-right text-sm whitespace-nowrap text-gray-500">
                        <time dateTime={activity.timestamp}>
                          {formatTimeAgo(activity.timestamp)}
                        </time>
                        {activity.room && (
                          <div className="text-xs text-gray-400">
                            Room {activity.room}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      
      {(!activities || activities.length === 0) && (
        <div className="text-center py-6">
          <Clock className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No recent activity</h3>
          <p className="mt-1 text-sm text-gray-500">
            Activity will appear here as it happens.
          </p>
        </div>
      )}
    </div>
  );
}