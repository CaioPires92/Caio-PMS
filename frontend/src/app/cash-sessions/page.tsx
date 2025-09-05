'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '@/lib/api-client';
import DashboardLayout from '@/components/layout/dashboard-layout';
import { 
  CreditCard,
  Plus,
  Clock,
  CheckCircle,
  XCircle,
  DollarSign,
  TrendingUp,
  Calendar,
  User,
  Loader2,
  Eye,
  AlertTriangle
} from 'lucide-react';

interface CashSession {
  id: string;
  openingAmount: number;
  closingAmount?: number;
  expectedAmount: number;
  difference: number;
  status: 'OPEN' | 'CLOSED';
  openedAt: string;
  closedAt?: string;
  user: {
    fullName: string;
  };
  transactions: CashTransaction[];
}

interface CashTransaction {
  id: string;
  type: 'CASH_IN' | 'CASH_OUT';
  amount: number;
  description: string;
  createdAt: string;
}

export default function CashSessionsPage() {
  const [showOpenModal, setShowOpenModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [selectedSession, setSelectedSession] = useState<CashSession | null>(null);

  const queryClient = useQueryClient();

  // Fetch current session
  const { data: currentSession, isLoading: loadingCurrent } = useQuery({
    queryKey: ['current-cash-session'],
    queryFn: async () => {
      const response = await apiClient.get('/api/cash-sessions/current');
      return response.data as CashSession | null;
    },
  });

  // Fetch session history
  const { data: sessions = [], isLoading: loadingHistory } = useQuery({
    queryKey: ['cash-sessions-history'],
    queryFn: async () => {
      const response = await apiClient.get('/api/cash-sessions/history');
      return response.data as CashSession[];
    },
  });

  // Open session mutation
  const openSessionMutation = useMutation({
    mutationFn: async (openingAmount: number) => {
      await apiClient.post('/api/cash-sessions/open', { openingAmount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-cash-session'] });
      queryClient.invalidateQueries({ queryKey: ['cash-sessions-history'] });
      setShowOpenModal(false);
    },
  });

  // Close session mutation
  const closeSessionMutation = useMutation({
    mutationFn: async (closingAmount: number) => {
      await apiClient.post('/api/cash-sessions/close', { closingAmount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-cash-session'] });
      queryClient.invalidateQueries({ queryKey: ['cash-sessions-history'] });
      setShowCloseModal(false);
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(amount);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const formatDuration = (start: string, end?: string) => {
    const startDate = new Date(start);
    const endDate = end ? new Date(end) : new Date();
    const diffMs = endDate.getTime() - startDate.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    return `${diffHours}h ${diffMinutes}m`;
  };

  if (loadingCurrent || loadingHistory) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Carregando sessões de caixa...</span>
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
            <h1 className="text-2xl font-bold text-gray-900">Sessões de Caixa</h1>
            <p className="text-gray-600">Gerencie o controle de caixa dos funcionários</p>
          </div>
          
          {!currentSession ? (
            <button
              onClick={() => setShowOpenModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <Plus className="h-4 w-4 mr-2" />
              Abrir Caixa
            </button>
          ) : (
            <button
              onClick={() => setShowCloseModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Fechar Caixa
            </button>
          )}
        </div>

        {/* Current Session */}
        {currentSession && (
          <div className="bg-white rounded-lg shadow border">
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-medium text-gray-900">Sessão Atual</h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  <Clock className="h-3 w-3 mr-1" />
                  Aberta
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <div className="text-sm text-gray-500">Valor Inicial</div>
                  <div className="text-2xl font-bold text-gray-900">
                    {formatCurrency(currentSession.openingAmount)}
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-sm text-gray-500">Valor Esperado</div>
                  <div className="text-2xl font-bold text-blue-600">
                    {formatCurrency(currentSession.expectedAmount)}
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-sm text-gray-500">Funcionário</div>
                  <div className="text-lg font-medium text-gray-900">
                    {currentSession.user.fullName}
                  </div>
                </div>
                
                <div className="text-center">
                  <div className="text-sm text-gray-500">Duração</div>
                  <div className="text-lg font-medium text-gray-900">
                    {formatDuration(currentSession.openedAt)}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <div className="text-sm text-gray-500 mb-2">
                  Aberta em: {formatDateTime(currentSession.openedAt)}
                </div>
                
                {/* Recent Transactions */}
                <div className="mt-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">
                    Transações Recentes
                  </h3>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {currentSession.transactions.slice(0, 5).map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center">
                          {transaction.type === 'CASH_IN' ? (
                            <TrendingUp className="h-4 w-4 text-green-500 mr-2" />
                          ) : (
                            <TrendingUp className="h-4 w-4 text-red-500 mr-2 transform rotate-180" />
                          )}
                          <span className="text-gray-900">
                            {transaction.description}
                          </span>
                        </div>
                        <span className={`font-medium ${
                          transaction.type === 'CASH_IN' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'CASH_IN' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </span>
                      </div>
                    ))}
                    {currentSession.transactions.length === 0 && (
                      <div className="text-sm text-gray-500 text-center py-4">
                        Nenhuma transação ainda
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* No Current Session */}
        {!currentSession && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
            <div className="flex items-center">
              <AlertTriangle className="h-6 w-6 text-yellow-600 mr-3" />
              <div>
                <h3 className="text-lg font-medium text-yellow-800">
                  Nenhuma sessão de caixa ativa
                </h3>
                <p className="text-yellow-700 mt-1">
                  Abra uma nova sessão de caixa para começar a registrar transações.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Session History */}
        <div className="bg-white rounded-lg shadow border">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Histórico de Sessões</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Funcionário
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Período
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Valores
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Diferença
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
                {sessions.map((session) => (
                  <tr key={session.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {session.user.fullName}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div>{formatDateTime(session.openedAt)}</div>
                        {session.closedAt && (
                          <div className="text-gray-500">
                            {formatDateTime(session.closedAt)}
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        {formatDuration(session.openedAt, session.closedAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        <div>Inicial: {formatCurrency(session.openingAmount)}</div>
                        <div>Esperado: {formatCurrency(session.expectedAmount)}</div>
                        {session.closingAmount !== undefined && (
                          <div>Final: {formatCurrency(session.closingAmount)}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {session.status === 'CLOSED' ? (
                        <span className={`text-sm font-medium ${
                          session.difference === 0 
                            ? 'text-green-600' 
                            : session.difference > 0 
                              ? 'text-blue-600' 
                              : 'text-red-600'
                        }`}>
                          {session.difference === 0 
                            ? 'Correto' 
                            : formatCurrency(Math.abs(session.difference))
                          }
                          {session.difference > 0 && ' (sobra)'}
                          {session.difference < 0 && ' (falta)'}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-500">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        session.status === 'OPEN' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {session.status === 'OPEN' ? (
                          <>
                            <Clock className="h-3 w-3 mr-1" />
                            Aberta
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Fechada
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => setSelectedSession(session)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Ver detalhes"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {sessions.length === 0 && (
            <div className="text-center py-12">
              <CreditCard className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma sessão encontrada</h3>
              <p className="mt-1 text-sm text-gray-500">
                O histórico de sessões aparecerá aqui após a primeira abertura de caixa.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Open Session Modal would go here */}
      {/* Close Session Modal would go here */}
    </DashboardLayout>
  );
}