'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import DashboardLayout from '@/components/layout/dashboard-layout';
import { 
  Plus, 
  Search, 
  Filter,
  Edit, 
  Trash2, 
  Calendar, 
  Users,
  Bed,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  Eye,
  UserCheck,
  LogIn,
  LogOut
} from 'lucide-react';
import ReservationStats from '@/components/reservations/reservation-stats';

interface Reservation {
  id: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  status: 'CONFIRMED' | 'CHECKED_IN' | 'CHECKED_OUT' | 'CANCELLED' | 'NO_SHOW';
  totalAmount: number;
  notes?: string;
  guest: {
    id: string;
    fullName: string;
    email?: string;
    phone?: string;
  };
  room: {
    id: string;
    number: string;
    category: string;
  };
  ratePlan?: {
    name: string;
    rate: number;
  };
  createdAt: string;
}

const statusConfig = {
  CONFIRMED: { label: 'Confirmada', color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  CHECKED_IN: { label: 'Check-in', color: 'bg-green-100 text-green-800', icon: LogIn },
  CHECKED_OUT: { label: 'Check-out', color: 'bg-gray-100 text-gray-800', icon: LogOut },
  CANCELLED: { label: 'Cancelada', color: 'bg-red-100 text-red-800', icon: XCircle },
  NO_SHOW: { label: 'No-show', color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
};

export default function ReservationsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [dateFilter, setDateFilter] = useState<string>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);

  const queryClient = useQueryClient();

  // Fetch reservations
  const { data: reservations = [], isLoading, error } = useQuery({
    queryKey: ['reservations'],
    queryFn: async () => {
      const response = await apiClient.get('/api/reservations');
      return response.data as Reservation[];
    },
  });

  // Check-in mutation
  const checkinMutation = useMutation({
    mutationFn: async (reservationId: string) => {
      await apiClient.post(`/api/reservations/${reservationId}/checkin`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
  });

  // Check-out mutation
  const checkoutMutation = useMutation({
    mutationFn: async (reservationId: string) => {
      await apiClient.post(`/api/reservations/${reservationId}/checkout`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
  });

  // Cancel mutation
  const cancelMutation = useMutation({
    mutationFn: async (reservationId: string) => {
      await apiClient.patch(`/api/reservations/${reservationId}/cancel`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
    },
  });

  // Filter reservations
  const filteredReservations = reservations.filter((reservation) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      reservation.guest.fullName.toLowerCase().includes(searchLower) ||
      reservation.room.number.toLowerCase().includes(searchLower) ||
      reservation.guest.email?.toLowerCase().includes(searchLower);

    const matchesStatus = statusFilter === 'ALL' || reservation.status === statusFilter;

    let matchesDate = true;
    const today = new Date();
    const checkIn = new Date(reservation.checkIn);
    const checkOut = new Date(reservation.checkOut);

    if (dateFilter === 'TODAY') {
      matchesDate = checkIn.toDateString() === today.toDateString() || 
                   checkOut.toDateString() === today.toDateString();
    } else if (dateFilter === 'CHECKIN_TODAY') {
      matchesDate = checkIn.toDateString() === today.toDateString();
    } else if (dateFilter === 'CHECKOUT_TODAY') {
      matchesDate = checkOut.toDateString() === today.toDateString();
    } else if (dateFilter === 'CURRENT') {
      matchesDate = checkIn <= today && checkOut >= today;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const handleCheckin = async (reservationId: string) => {
    if (window.confirm('Confirmar check-in desta reserva?')) {
      checkinMutation.mutate(reservationId);
    }
  };

  const handleCheckout = async (reservationId: string) => {
    if (window.confirm('Confirmar check-out desta reserva?')) {
      checkoutMutation.mutate(reservationId);
    }
  };

  const handleCancel = async (reservationId: string) => {
    if (window.confirm('Tem certeza que deseja cancelar esta reserva?')) {
      cancelMutation.mutate(reservationId);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getDaysDifference = (checkIn: string, checkOut: string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Carregando reservas...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">Erro ao carregar reservas. Tente novamente.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reservas</h1>
            <p className="text-gray-600">Gerencie as reservas do hotel</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="h-4 w-4 mr-2" />
            Nova Reserva
          </button>
        </div>

        {/* Stats */}
        <ReservationStats reservations={reservations} />

        {/* Filters */}
        <div className="bg-white rounded-lg shadow border p-4">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Search */}
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por hóspede, quarto ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Status</option>
              <option value="CONFIRMED">Confirmada</option>
              <option value="CHECKED_IN">Check-in</option>
              <option value="CHECKED_OUT">Check-out</option>
              <option value="CANCELLED">Cancelada</option>
              <option value="NO_SHOW">No-show</option>
            </select>

            {/* Date Filter */}
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todas as Datas</option>
              <option value="TODAY">Hoje</option>
              <option value="CHECKIN_TODAY">Check-in Hoje</option>
              <option value="CHECKOUT_TODAY">Check-out Hoje</option>
              <option value="CURRENT">Em Andamento</option>
            </select>

            {/* Results count */}
            <div className="flex items-center text-sm text-gray-600">
              {filteredReservations.length} de {reservations.length} reservas
            </div>
          </div>
        </div>

        {/* Reservations Table */}
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hóspede
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Quarto
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Período
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ocupação
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredReservations.map((reservation) => {
                  const StatusIcon = statusConfig[reservation.status].icon;
                  const nights = getDaysDifference(reservation.checkIn, reservation.checkOut);
                  
                  return (
                    <tr key={reservation.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <Users className="h-5 w-5 text-blue-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {reservation.guest.fullName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {reservation.guest.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <Bed className="h-4 w-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              Quarto {reservation.room.number}
                            </div>
                            <div className="text-sm text-gray-500">
                              {reservation.room.category}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          <div>{formatDate(reservation.checkIn)}</div>
                          <div>{formatDate(reservation.checkOut)}</div>
                        </div>
                        <div className="text-sm text-gray-500">
                          {nights} {nights === 1 ? 'diária' : 'diárias'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-900">
                          <Users className="h-4 w-4 text-gray-400 mr-1" />
                          {reservation.adults + reservation.children} pessoas
                        </div>
                        <div className="text-sm text-gray-500">
                          {reservation.adults} adultos, {reservation.children} crianças
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatCurrency(reservation.totalAmount)}
                        </div>
                        {reservation.ratePlan && (
                          <div className="text-sm text-gray-500">
                            {reservation.ratePlan.name}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[reservation.status].color}`}>
                          <StatusIcon className="h-3 w-3 mr-1" />
                          {statusConfig[reservation.status].label}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          {/* Check-in button */}
                          {reservation.status === 'CONFIRMED' && (
                            <button
                              onClick={() => handleCheckin(reservation.id)}
                              className="text-green-600 hover:text-green-900"
                              title="Check-in"
                              disabled={checkinMutation.isPending}
                            >
                              <LogIn className="h-4 w-4" />
                            </button>
                          )}
                          
                          {/* Check-out button */}
                          {reservation.status === 'CHECKED_IN' && (
                            <button
                              onClick={() => handleCheckout(reservation.id)}
                              className="text-blue-600 hover:text-blue-900"
                              title="Check-out"
                              disabled={checkoutMutation.isPending}
                            >
                              <LogOut className="h-4 w-4" />
                            </button>
                          )}
                          
                          {/* Edit button */}
                          {['CONFIRMED', 'CHECKED_IN'].includes(reservation.status) && (
                            <button
                              onClick={() => setEditingReservation(reservation)}
                              className="text-indigo-600 hover:text-indigo-900"
                              title="Editar"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                          )}
                          
                          {/* Cancel button */}
                          {['CONFIRMED'].includes(reservation.status) && (
                            <button
                              onClick={() => handleCancel(reservation.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Cancelar"
                              disabled={cancelMutation.isPending}
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredReservations.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma reserva encontrada</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter !== 'ALL' || dateFilter !== 'ALL'
                ? 'Tente ajustar os filtros de busca.'
                : 'Comece criando uma nova reserva.'}
            </p>
            {!searchTerm && statusFilter === 'ALL' && dateFilter === 'ALL' && (
              <div className="mt-6">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nova Reserva
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Modal will be added here */}
    </DashboardLayout>
  );
}