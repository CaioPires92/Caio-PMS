import { render, screen, waitFor } from '@testing-library/react'
import { performance } from 'perf_hooks'
import DashboardPage from '@/app/dashboard/page'
import RoomsPage from '@/app/rooms/page'
import { AuthProvider } from '@/contexts/auth-context'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Mock auth context
jest.mock('@/contexts/auth-context', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({
    user: {
      id: '1',
      email: 'admin@demohotel.com.br',
      fullName: 'Administrador',
      role: 'ADMIN',
    },
    loading: false,
    logout: jest.fn(),
  }),
}))

// Mock API client with realistic delays
jest.mock('@/lib/api-client', () => ({
  __esModule: true,
  default: {
    get: jest.fn().mockImplementation(() => 
      new Promise(resolve => 
        setTimeout(() => resolve({ 
          success: true, 
          data: Array.from({ length: 100 }, (_, i) => ({ id: i, name: `Item ${i}` }))
        }), 100)
      )
    ),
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

describe('Performance Tests', () => {
  it('Dashboard should render within acceptable time', async () => {
    const startTime = performance.now()
    renderWithProviders(<DashboardPage />)
    await waitFor(() => {
      expect(screen.getByText('Dashboard')).toBeInTheDocument()
    })
    const endTime = performance.now()
    const renderTime = endTime - startTime
    // Should render within 2 seconds
    expect(renderTime).toBeLessThan(2000)
  })

  it('Rooms page should render within acceptable time', async () => {
    const startTime = performance.now()
    renderWithProviders(<RoomsPage />)
    await waitFor(() => {
      expect(screen.getByText('Quartos')).toBeInTheDocument()
    })
    const endTime = performance.now()
    const renderTime = endTime - startTime
    // Should render within 2 seconds
    expect(renderTime).toBeLessThan(2000)
  })

  it('should handle large datasets efficiently', async () => {
    const startTime = performance.now()
    renderWithProviders(<RoomsPage />)
    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('Quartos')).toBeInTheDocument()
    }, { timeout: 5000 })
    const endTime = performance.now()
    const totalTime = endTime - startTime
    // Should handle 100 items within 5 seconds
    expect(totalTime).toBeLessThan(5000)
  })

  it('should not cause memory leaks', async () => {
    const initialMemory = process.memoryUsage().heapUsed
    
    // Render and unmount component multiple times
    for (let i = 0; i < 10; i++) {
      const { unmount } = renderWithProviders(<DashboardPage />)
      await waitFor(() => {
        expect(screen.getByText('Dashboard')).toBeInTheDocument()
      })
      unmount()
    }
    
    // Force garbage collection if available
    if (global.gc) {
      global.gc()
    }
    
    const finalMemory = process.memoryUsage().heapUsed
    const memoryIncrease = finalMemory - initialMemory
    
    // Memory increase should be reasonable (less than 50MB)
    expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024)
  })

  it('should handle rapid re-renders efficiently', async () => {
    const { rerender } = renderWithProviders(<DashboardPage />)
    
    const startTime = performance.now()
    
    // Perform multiple re-renders
    for (let i = 0; i < 20; i++) {
      rerender(
        <QueryClientProvider client={createTestQueryClient()}>
          <AuthProvider>
            <DashboardPage />
          </AuthProvider>
        </QueryClientProvider>
      )
    }
    
    const endTime = performance.now()
    const rerenderTime = endTime - startTime
    
    // 20 re-renders should complete within 1 second
    expect(rerenderTime).toBeLessThan(1000)
  })
})