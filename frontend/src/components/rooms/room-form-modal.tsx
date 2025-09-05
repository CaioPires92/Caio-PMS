'use client';

import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import { X, Loader2, Plus, Trash2 } from 'lucide-react';

interface Room {
  id: string;
  number: string;
  category: 'STANDARD' | 'SUPERIOR' | 'SUITE' | 'CHALET';
  status: 'AVAILABLE' | 'OCCUPIED' | 'CLEANING' | 'BLOCKED';
  maxOccupancy: number;
  description?: string;
  amenities: string[];
  isActive: boolean;
}

interface RoomFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  room?: Room | null;
}

const availableAmenities = [
  'Wi-Fi',
  'TV',
  'Ar Condicionado',
  'Frigobar',
  'Cofre',
  'Estacionamento',
  'Varanda',
  'Banheira',
  'Secador de Cabelo',
  'Telefone',
  'Room Service',
  'Vista para o Mar',
];

export default function RoomFormModal({ isOpen, onClose, room }: RoomFormModalProps) {
  const [formData, setFormData] = useState({
    number: '',
    category: 'STANDARD' as const,
    maxOccupancy: 2,
    description: '',
    amenities: [] as string[],
    isActive: true,
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const queryClient = useQueryClient();

  // Reset form when modal opens/closes or room changes
  useEffect(() => {
    if (isOpen) {
      if (room) {
        setFormData({
          number: room.number,
          category: room.category,
          maxOccupancy: room.maxOccupancy,
          description: room.description || '',
          amenities: room.amenities,
          isActive: room.isActive,
        });
      } else {
        setFormData({
          number: '',
          category: 'STANDARD',
          maxOccupancy: 2,
          description: '',
          amenities: [],
          isActive: true,
        });
      }
      setErrors({});
    }
  }, [isOpen, room]);

  // Create/Update mutation
  const mutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      if (room) {
        return await apiClient.put(`/api/rooms/${room.id}`, data);
      } else {
        return await apiClient.post('/api/rooms', data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rooms'] });
      onClose();
    },
    onError: (error: any) => {
      if (error.message.includes('validation')) {
        // Handle validation errors
        setErrors({ general: 'Verifique os dados informados' });
      } else {
        setErrors({ general: error.message });
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    const newErrors: { [key: string]: string } = {};
    
    if (!formData.number.trim()) {
      newErrors.number = 'Número do quarto é obrigatório';
    }
    
    if (formData.maxOccupancy < 1 || formData.maxOccupancy > 10) {
      newErrors.maxOccupancy = 'Ocupação deve ser entre 1 e 10 pessoas';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    mutation.mutate(formData);
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        {/* Backdrop */}
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose} />

        {/* Modal */}
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          {/* Header */}
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                {room ? 'Editar Quarto' : 'Novo Quarto'}
              </h3>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
                disabled={mutation.isPending}
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* General Error */}
              {errors.general && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                  {errors.general}
                </div>
              )}

              {/* Room Number */}
              <div>
                <label htmlFor="number" className="block text-sm font-medium text-gray-700 mb-1">
                  Número do Quarto *
                </label>
                <input
                  type="text"
                  id="number"
                  value={formData.number}
                  onChange={(e) => setFormData(prev => ({ ...prev, number: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.number ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Ex: 101, Chalé A"
                  disabled={mutation.isPending}
                />
                {errors.number && (
                  <p className="mt-1 text-sm text-red-600">{errors.number}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                  Categoria *
                </label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={mutation.isPending}
                >
                  <option value="STANDARD">Standard</option>
                  <option value="SUPERIOR">Superior</option>
                  <option value="SUITE">Suíte</option>
                  <option value="CHALET">Chalé</option>
                </select>
              </div>

              {/* Max Occupancy */}
              <div>
                <label htmlFor="maxOccupancy" className="block text-sm font-medium text-gray-700 mb-1">
                  Ocupação Máxima *
                </label>
                <input
                  type="number"
                  id="maxOccupancy"
                  min="1"
                  max="10"
                  value={formData.maxOccupancy}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxOccupancy: parseInt(e.target.value) || 1 }))}
                  className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.maxOccupancy ? 'border-red-300' : 'border-gray-300'
                  }`}
                  disabled={mutation.isPending}
                />
                {errors.maxOccupancy && (
                  <p className="mt-1 text-sm text-red-600">{errors.maxOccupancy}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  id="description"
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Descrição opcional do quarto..."
                  disabled={mutation.isPending}
                />
              </div>

              {/* Amenities */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comodidades
                </label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-gray-200 rounded-md p-3">
                  {availableAmenities.map((amenity) => (
                    <label key={amenity} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.amenities.includes(amenity)}
                        onChange={() => handleAmenityToggle(amenity)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        disabled={mutation.isPending}
                      />
                      <span className="ml-2 text-sm text-gray-700">{amenity}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Active Status */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={mutation.isPending}
                />
                <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
                  Quarto ativo
                </label>
              </div>
            </form>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={mutation.isPending}
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4 mr-2" />
                  {room ? 'Salvando...' : 'Criando...'}
                </>
              ) : (
                room ? 'Salvar Alterações' : 'Criar Quarto'
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={mutation.isPending}
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}