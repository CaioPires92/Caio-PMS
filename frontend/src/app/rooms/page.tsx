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
  Bed, 
  Users, 
  Wifi, 
  Tv, 
  Car,
  Coffee,
  Loader2,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';
import RoomFormModal from '@/components/rooms/room-form-modal';

interface Room {
  id: string;
  number: string;
  category: 'STANDARD' | 'SUPERIOR' | 'SUITE' | 'CHALET';
  status: 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'BLOCKED';
  maxOccupancy: number;
  description?: string;
  amenities: string[];
  isActive: boolean;
  currentReservation?: {
    id: string;
    guest: {
      fullName: string;
    };
    checkIn: string;
    checkOut: string;
  };
}

const statusConfig = {
  AVAILABLE: { label: 'Disponível', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  OCCUPIED: { label: 'Ocupado', color: 'bg-blue-100 text-blue-800', icon: Users },
  CLEANING: { label: 'Limpeza', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  BLOCKED: { label: 'Bloqueado', color: 'bg-red-100 text-red-800', icon: XCircle },
};

const categoryConfig = {
  STANDARD: { label: 'Standard', color: 'bg-gray-100 text-gray-800' },
  SUPERIOR: { label: 'Superior', color: 'bg-blue-100 text-blue-800' },
  SUITE: { label: 'Suíte', color: 'bg-purple-100 text-purple-800' },
  CHALET: { label: 'Chalé', color: 'bg-green-100 text-green-800' },
};

const amenityIcons: { [key: string]: any } = {
  'Wi-Fi': Wifi,
  'TV': Tv,
  'Estacionamento': Car,
  'Frigobar': Coffee,
};

export default function RoomsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);

  const queryClient = useQueryClient();

  // Fetch rooms
  const { data: rooms = [], isLoading, error } = useQuery({
    queryKey: ['rooms'],
    queryFn: async () => {
      const response = await apiClient.get('/api/rooms');
      return response.data as Room[];
    },
  });

  // Delete room mutation
  const deleteMutation = useMutation({
    mutationFn: async (roomId: string) => {
      await apiClient.delete(`/api/rooms/${roomId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
    },
  });

  // Filter rooms
  const filteredRooms = rooms.filter((room) => {
    const matchesSearch = room.number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         room.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || room.status === statusFilter;
    const matchesCategory = categoryFilter === 'ALL' || room.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const handleDeleteRoom = async (roomId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este quarto?')) {
      deleteMutation.mutate(roomId);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Carregando quartos...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">Erro ao carregar quartos. Tente novamente.</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Quartos</h1>
            <p className="text-gray-600">Gerencie os quartos do hotel</p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Plus className="h-4 w-4 mr-2" />
            Novo Quarto
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow border p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por número ou descrição..."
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
              <option value="AVAILABLE">Disponível</option>
              <option value="OCCUPIED">Ocupado</option>
              <option value="CLEANING">Limpeza</option>
              <option value="BLOCKED">Bloqueado</option>
            </select>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todas as Categorias</option>
              <option value="STANDARD">Standard</option>
              <option value="SUPERIOR">Superior</option>
              <option value="SUITE">Suíte</option>
              <option value="CHALET">Chalé</option>
            </select>

            {/* Results count */}
            <div className="flex items-center text-sm text-gray-600">
              {filteredRooms.length} de {rooms.length} quartos
            </div>
          </div>
        </div>

        {/* Rooms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredRooms.map((room) => {
            const StatusIcon = statusConfig[room.status].icon;
            return (
              <div key={room.id} className="bg-white rounded-lg shadow border hover:shadow-md transition-shadow">
                {/* Room Header */}
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Quarto {room.number}
                    </h3>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => setEditingRoom(room)}
                        className="p-1 text-gray-400 hover:text-blue-600"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteRoom(room.id)}
                        className="p-1 text-gray-400 hover:text-red-600"
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryConfig[room.category].color}`}>
                      {categoryConfig[room.category].label}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[room.status].color}`}>
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {statusConfig[room.status].label}
                    </span>
                  </div>
                </div>

                {/* Room Details */}
                <div className="p-4">
                  <div className="flex items-center text-sm text-gray-600 mb-2">
                    <Users className="h-4 w-4 mr-1" />
                    Até {room.maxOccupancy} pessoas
                  </div>

                  {room.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {room.description}
                    </p>
                  )}

                  {/* Amenities */}
                  {room.amenities.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {room.amenities.slice(0, 3).map((amenity) => {
                        const Icon = amenityIcons[amenity] || Coffee;
                        return (
                          <span
                            key={amenity}
                            className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-gray-100 text-gray-700"
                          >
                            <Icon className="h-3 w-3 mr-1" />
                            {amenity}
                          </span>
                        );
                      })}
                      {room.amenities.length > 3 && (
                        <span className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-gray-100 text-gray-700">
                          +{room.amenities.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Current Reservation */}
                  {room.currentReservation && (
                    <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                      <div className="text-sm font-medium text-blue-900">
                        {room.currentReservation.guest.fullName}
                      </div>
                      <div className="text-xs text-blue-700">
                        {new Date(room.currentReservation.checkIn).toLocaleDateString()} - {new Date(room.currentReservation.checkOut).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredRooms.length === 0 && (
          <div className="text-center py-12">
            <Bed className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum quarto encontrado</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter !== 'ALL' || categoryFilter !== 'ALL'
                ? 'Tente ajustar os filtros de busca.'
                : 'Comece criando um novo quarto.'}
            </p>
            {!searchTerm && statusFilter === 'ALL' && categoryFilter === 'ALL' && (
              <div className="mt-6">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Quarto
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <RoomFormModal
        isOpen={showCreateModal || !!editingRoom}
        onClose={() => {
          setShowCreateModal(false);
          setEditingRoom(null);
        }}
        room={editingRoom}
      />
    </DashboardLayout>
  );
}