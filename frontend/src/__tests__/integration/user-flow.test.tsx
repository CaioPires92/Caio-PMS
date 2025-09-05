import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/contexts/auth-context'
import LoginPage from '@/app/login/page'
import DashboardPage from '@/app/dashboard/page'
import RoomsPage from '@/app/rooms/page'
import apiClient from '@/lib/api-client'

// Mock API client
jest.mock('@/lib/api-client')
const mockedApiClient = apiClient as jest.Mocked<typeof apiClient>

// Mock Next.js navigation
const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: mockPush,
      replace: jest.fn(),
      prefetch: jest.fn(),
      back: jest.fn(),
      forward: jest.fn(),
      refresh: jest.fn(),
    }
  },
  useSearchParams() {
    return new URLSearchParams()
  },
  usePathname() {
    return '/dashboard'
  },
}))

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

const mockLoginResponse = {
  success: true,
  data: {
    accessToken: 'mock-token',
    refreshToken: 'mock-refresh-token',
    user: {
      id: '1',
      email: 'admin@demohotel.com.br',
      fullName: 'Administrador',
      role: 'ADMIN',
      hotelId: '1',
      isActive: true,
    },
  },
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

const mockRoomsData = {
  success: true,
  data: [
    {
      id: '1',
      number: '101',
      category: 'STANDARD',
      status: 'AVAILABLE',
      maxOccupancy: 2,
      description: 'Quarto standard com vista para o jardim',
      amenities: ['Wi-Fi', 'TV', 'Ar Condicionado'],
      isActive: true,
    },
    {
      id: '2',
      number: '102',
      category: 'SUPERIOR',
      status: 'OCCUPIED',
      maxOccupancy: 3,
      description: 'Quarto superior com varanda',
      amenities: ['Wi-Fi', 'TV', 'Ar Condicionado', 'Frigobar'],
      isActive: true,
      currentReservation: {
        id: '1',
        guest: { fullName: 'João Silva' },
        checkIn: '2024-01-15',
        checkOut: '2024-01-18',
      },
    },
  ],
}

describe('User Flow Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
    mockedApiClient.post.mockResolvedValue(mockLoginResponse)
    mockedApiClient.get.mockImplementation((url) => {
      if (url === '/api/dashboard/overview') {
        return Promise.resolve(mockDashboardData)
      }
      if (url === '/api/rooms') {
        return Promise.resolve(mockRoomsData)
      }
      if (url === '/api/auth/me') {
        return Promise.resolve({ success: true, data: mockLoginResponse.data.user })
      }
      return Promise.resolve({ success: true, data: [] })
    })
  })

  describe('Complete Login to Dashboard Flow', () => {
    it('should complete full login flow and navigate to dashboard', async () => {
      const user = userEvent.setup()
      
      // Start at login page
      renderWithProviders(<LoginPage />)
      
      // Fill login form
      await user.type(screen.getByLabelText('Email Address'), 'admin@demohotel.com.br')
      await user.type(screen.getByLabelText('Password'), 'admin123')
      
      // Submit login
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      
      // Verify API calls
      expect(mockedApiClient.post).toHaveBeenCalledWith('/api/auth/login', {
        email: 'admin@demohotel.com.br',
        password: 'admin123',
      })
      
      // Verify token storage
      await waitFor(() => {
        expect(localStorage.getItem('hotel_pms_token')).toBe('mock-token')
      })
    })
  })

  describe('Dashboard Data Loading Flow', () => {
    it('should load dashboard data after successful login', async () => {
      // Set up authenticated state
      localStorage.setItem('hotel_pms_token', 'mock-token')
      
      renderWithProviders(<DashboardPage />)
      
      // Should show loading initially
      expect(screen.getByText('Carregando dashboard...')).toBeInTheDocument()
      
      // Should load dashboard data
      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })
      
      // Verify API call
      expect(mockedApiClient.get).toHaveBeenCalledWith('/api/dashboard/overview')
      
      // Verify dashboard content
      await waitFor(() => {
        expect(screen.getByText('Total de Quartos')).toBeInTheDocument()
        expect(screen.getByText('20')).toBeInTheDocument()
      })
    })
  })

  describe('Navigation Flow', () => {
    it('should navigate between pages maintaining state', async () => {
      localStorage.setItem('hotel_pms_token', 'mock-token')
      
      // Start at dashboard
      const { rerender } = renderWithProviders(<DashboardPage />)
      
      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })
      
      // Navigate to rooms
      rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <AuthProvider>
            <RoomsPage />
          </AuthProvider>
        </QueryClientProvider>
      )
      
      await waitFor(() => {
        expect(screen.getByText('Quartos')).toBeInTheDocument()
      })
      
      // Verify rooms data loaded
      expect(mockedApiClient.get).toHaveBeenCalledWith('/api/rooms')
      
      await waitFor(() => {
        expect(screen.getByText('Quarto 101')).toBeInTheDocument()
      })
    })
  })

  describe('Error Handling Flow', () => {
    it('should handle API errors gracefully', async () => {
      const user = userEvent.setup()
      
      // Mock API error
      mockedApiClient.post.mockRejectedValue(new Error('Network error'))
      
      renderWithProviders(<LoginPage />)
      
      await user.type(screen.getByLabelText('Email Address'), 'admin@demohotel.com.br')
      await user.type(screen.getByLabelText('Password'), 'admin123')
      await user.click(screen.getByRole('button', { name: /sign in/i }))
      
      // Should show error message
      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument()
      })
      
      // Should remain on login page
      expect(screen.getByText('Sign in to your account')).toBeInTheDocument()
    })

    it('should handle dashboard loading errors', async () => {
      localStorage.setItem('hotel_pms_token', 'mock-token')
      mockedApiClient.get.mockRejectedValue(new Error('Failed to load dashboard'))
      
      renderWithProviders(<DashboardPage />)
      
      await waitFor(() => {
        expect(screen.getByText('Erro ao carregar dashboard. Tente novamente.')).toBeInTheDocument()
      })
    })
  })

  describe('Authentication State Management', () => {
    it('should maintain authentication across page reloads', async () => {
      // Simulate existing token
      localStorage.setItem('hotel_pms_token', 'mock-token')
      
      renderWithProviders(<DashboardPage />)
      
      // Should call /api/auth/me to verify token
      expect(mockedApiClient.get).toHaveBeenCalledWith('/api/auth/me')
      
      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })
    })

    it('should handle token expiration', async () => {
      localStorage.setItem('hotel_pms_token', 'expired-token')
      mockedApiClient.get.mockRejectedValue(new Error('Token expired'))
      
      renderWithProviders(<DashboardPage />)
      
      // Should clear token and show login state
      await waitFor(() => {
        expect(localStorage.getItem('hotel_pms_token')).toBeNull()
      })
    })
  })

  describe('Data Consistency Flow', () => {
    it('should maintain data consistency across components', async () => {
      localStorage.setItem('hotel_pms_token', 'mock-token')
      
      // Load dashboard first
      const { rerender } = renderWithProviders(<DashboardPage />)
      
      await waitFor(() => {
        expect(screen.getByText('20')).toBeInTheDocument() // Total rooms
      })
      
      // Navigate to rooms page
      rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <AuthProvider>
            <RoomsPage />
          </AuthProvider>
        </QueryClientProvider>
      )
      
      await waitFor(() => {
        expect(screen.getByText('2 de 2 quartos')).toBeInTheDocument()
      })
      
      // Data should be consistent (though this is a simplified test)
      expect(mockedApiClient.get).toHaveBeenCalledWith('/api/dashboard/overview')
      expect(mockedApiClient.get).toHaveBeenCalledWith('/api/rooms')
    })
  })

  describe('Performance Under Load', () => {
    it('should handle multiple rapid API calls', async () => {
      localStorage.setItem('hotel_pms_token', 'mock-token')
      
      // Render multiple components rapidly
      const promises = []
      for (let i = 0; i < 5; i++) {
        promises.push(
          new Promise(resolve => {
            const { unmount } = renderWithProviders(<DashboardPage />)
            setTimeout(() => {
              unmount()
              resolve(true)
            }, 100)
          })
        )
      }
      
      await Promise.all(promises)
      
      // Should handle all requests without errors
      expect(mockedApiClient.get).toHaveBeenCalled()
    })
  })
})