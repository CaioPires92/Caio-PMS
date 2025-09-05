'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import DashboardLayout from '@/components/layout/dashboard-layout';
import { 
  Search, 
  Receipt, 
  CreditCard,
  Plus,
  Minus,
  Eye,
  Printer,
  Users,
  Bed,
  Calendar,
  DollarSign,
  Loader2
} from 'lucide-react';

interface Folio {
  id: string;
  reservationId: string;
  guestName: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  status: 'OPEN' | 'CLOSED';
  balance: number;
  totalCharges: number;
  totalPayments: number;
  transactions: FolioTransaction[];
}

interface FolioTransaction {
  id: string;
  type: 'CHARGE' | 'PAYMENT';
  amount: number;
  description: string;
  createdAt: string;
  product?: {
    name: string;
    category: string;
  };
  paymentMethod?: {
    name: string;
  };
}

export default function FolioPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedFolio, setSelectedFolio] = useState<Folio | null>(null);

  // Fetch folios
  const { data: folios = [], isLoading, error } = useQuery({
    queryKey: ['folios'],
    queryFn: async () => {
      const response = await apiClient.get('/api/folios');
      return response.data as Folio[];
    },
  });

  // Filter folios
  const filteredFolios = folios.filter((folio) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      folio.guestName.toLowerCase().includes(searchLower) ||
      folio.roomNumber.toLowerCase().includes(searchLower);

    const matchesStatus = statusFilter === 'ALL' || folio.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Carregando folios...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">Erro ao carregar folios. Tente novamente.</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Folio - Faturamento</h1>
            <p className="text-gray-600">Gerencie o faturamento dos hóspedes</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Receipt className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Folios Abertos
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {folios.filter(f => f.status === 'OPEN').length}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Saldo Total
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatCurrency(folios.reduce((sum, f) => sum + f.balance, 0))}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Plus className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Cobranças
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatCurrency(folios.reduce((sum, f) => sum + f.totalCharges, 0))}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CreditCard className="h-6 w-6 text-gray-400" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      Total Pagamentos
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {formatCurrency(folios.reduce((sum, f) => sum + f.totalPayments, 0))}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow border p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por hóspede ou quarto..."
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
              <option value="OPEN">Aberto</option>
              <option value="CLOSED">Fechado</option>
            </select>

            {/* Results count */}
            <div className="flex items-center text-sm text-gray-600">
              {filteredFolios.length} de {folios.length} folios
            </div>
          </div>
        </div>

        {/* Folios Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredFolios.map((folio) => (
            <div key={folio.id} className="bg-white rounded-lg shadow border">
              {/* Folio Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-medium text-gray-900">
                        {folio.guestName}
                      </h3>
                      <div className="flex items-center text-sm text-gray-500">
                        <Bed className="h-4 w-4 mr-1" />
                        Quarto {folio.roomNumber}
                      </div>
                    </div>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    folio.status === 'OPEN' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {folio.status === 'OPEN' ? 'Aberto' : 'Fechado'}
                  </span>
                </div>

                <div className="flex items-center text-sm text-gray-500 mb-4">
                  <Calendar className="h-4 w-4 mr-1" />
                  {formatDate(folio.checkIn)} - {formatDate(folio.checkOut)}
                </div>

                {/* Balance Summary */}
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-sm text-gray-500">Cobranças</div>
                    <div className="text-lg font-medium text-red-600">
                      {formatCurrency(folio.totalCharges)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Pagamentos</div>
                    <div className="text-lg font-medium text-green-600">
                      {formatCurrency(folio.totalPayments)}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Saldo</div>
                    <div className={`text-lg font-medium ${
                      folio.balance > 0 ? 'text-red-600' : folio.balance < 0 ? 'text-green-600' : 'text-gray-900'
                    }`}>
                      {formatCurrency(folio.balance)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="p-6">
                <h4 className="text-sm font-medium text-gray-900 mb-3">
                  Transações Recentes
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {folio.transactions.slice(0, 5).map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between text-sm">
                      <div className="flex items-center">
                        {transaction.type === 'CHARGE' ? (
                          <Plus className="h-4 w-4 text-red-500 mr-2" />
                        ) : (
                          <Minus className="h-4 w-4 text-green-500 mr-2" />
                        )}
                        <span className="text-gray-900">
                          {transaction.description}
                        </span>
                      </div>
                      <span className={`font-medium ${
                        transaction.type === 'CHARGE' ? 'text-red-600' : 'text-green-600'
                      }`}>
                        {transaction.type === 'CHARGE' ? '+' : '-'}{formatCurrency(transaction.amount)}
                      </span>
                    </div>
                  ))}
                  {folio.transactions.length === 0 && (
                    <div className="text-sm text-gray-500 text-center py-4">
                      Nenhuma transação ainda
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="mt-4 flex space-x-2">
                  <button
                    onClick={() => setSelectedFolio(folio)}
                    className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Ver Detalhes
                  </button>
                  <button className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                    <Printer className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredFolios.length === 0 && (
          <div className="text-center py-12">
            <Receipt className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum folio encontrado</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || statusFilter !== 'ALL'
                ? 'Tente ajustar os filtros de busca.'
                : 'Os folios são criados automaticamente com as reservas.'}
            </p>
          </div>
        )}
      </div>

      {/* Folio Detail Modal would go here */}
    </DashboardLayout>
  );
}