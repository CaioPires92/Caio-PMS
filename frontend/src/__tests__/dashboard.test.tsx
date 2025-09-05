import { render, screen, waitFor } from '@testing-library/react'
import DashboardPage from '@/app/dashboard/page'
import { AuthProvider } from '@/contexts/auth-context'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import apiClient from '@/lib/api-client'

// Mock API client
jest.mock('@/lib/api-client')
const mockedApiClient = apiClient as jest.Mocked<typeof apiClient>

// Mock Next.js router
const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

// Mock dashboard components
jest.mock('@/components/layout/dashboard-layout', () => {
  return function MockDashboardLayout({ children }: { children: React.ReactNode }) {
    return <div data-testid="dashboard-layout">{children}</div>
  }
})

jest.mock('@/components/dashboard/stats-cards', () => {
  return function MockStatsCards({ data }: any) {
    return (
      <div data-testid="stats-cards">
        <div>Total de Quartos: {data?.totalRooms}</div>
        <div>Quartos Ocupados: {data?.occupiedRooms}</div>
        <div>Check-ins Hoje: {data?.checkInsToday}</div>
        <div>Receita Total: {data?.totalRevenue}</div>
      </div>
    )
  }
})

jest.mock('@/components/dashboard/room-status-chart', () => {
  return function MockRoomStatusChart() {
    return <div data-testid="room-status-chart">Room Status Chart</div>
  }
})

jest.mock('@/components/dashboard/recent-activity-feed', () => {
  return function MockRecentActivityFeed() {
    return <div data-testid="recent-activity">Recent Activity</div>
  }
})

jest.mock('@/components/dashboard/revenue-chart', () => {
  return function MockRevenueChart() {
    return <div data-testid="revenue-chart">Revenue Chart</div>
  }
})

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  })

const renderWithProviders = (component: React.ReactElement) => {
  const queryClient = createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        {component}
      </AuthProvider>
    </QueryClientProvider>
  )
}

const mockDashboardData = {
  success: true,
  data: {
    totalRooms: 20,
    occupiedRooms: 12,
    availableRooms: 6,
    outOfOrderRooms: 2,
    totalGuests: 25,
    checkInsToday: 3,
    checkOutsToday: 2,
    totalRevenue: 15000.00,
    occupancyRate: 75.5,
    averageDailyRate: 180.00,
  },
}

const mockUser = {
  id: '1',
  email: 'admin@demohotel.com.br',
  fullName: 'Administrador',
  role: 'ADMIN' as const,
  hotelId: '1',
  isActive: true,
}

describe('DashboardPage', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockedApiClient.isAuthenticated.mockReturnValue(true)
    mockedApiClient.getCurrentUser.mockReturnValue(mockUser)
    mockedApiClient.get.mockResolvedValue(mockDashboardData)
  })

  it('renders dashboard with loading state initially', () => {
    mockedApiClient.isAuthenticated.mockReturnValue(false)
    mockedApiClient.getCurrentUser.mockReturnValue(null)
    
    renderWithProviders(<DashboardPage />)
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('displays dashboard content after loading', async () => {
    renderWithProviders(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/Welcome back, Administrador/)).toBeInTheDocument()
    })
    
    // Check if stats cards are displayed
    expect(screen.getByText('Total de Quartos: 20')).toBeInTheDocument()
    expect(screen.getByText('Quartos Ocupados: 12')).toBeInTheDocument()
    expect(screen.getByText('Check-ins Hoje: 3')).toBeInTheDocument()
    expect(screen.getByText('Receita Total: 15000')).toBeInTheDocument()
  })

  it('displays dashboard components', async () => {
    renderWithProviders(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByTestId('dashboard-layout')).toBeInTheDocument()
    })
    
    expect(screen.getByTestId('stats-cards')).toBeInTheDocument()
    expect(screen.getByTestId('room-status-chart')).toBeInTheDocument()
    expect(screen.getByTestId('recent-activity')).toBeInTheDocument()
    expect(screen.getByTestId('revenue-chart')).toBeInTheDocument()
  })

  it('handles API error gracefully', async () => {
    mockedApiClient.get.mockRejectedValue(new Error('API Error'))
    
    renderWithProviders(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to load dashboard data/)).toBeInTheDocument()
    })
  })

  it('makes correct API call', async () => {
    renderWithProviders(<DashboardPage />)
    
    await waitFor(() => {
      expect(mockedApiClient.get).toHaveBeenCalledWith('/api/dashboard/overview')
    })
  })

  it('redirects to login when not authenticated', async () => {
    mockedApiClient.isAuthenticated.mockReturnValue(false)
    mockedApiClient.getCurrentUser.mockReturnValue(null)
    
    renderWithProviders(<DashboardPage />)
    
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/login')
    })
  })

  it('displays welcome message with user name', async () => {
    renderWithProviders(<DashboardPage />)
    
    await waitFor(() => {
      expect(screen.getByText(/Welcome back, Administrador/)).toBeInTheDocument()
    })
  })
})