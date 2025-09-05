import { render, screen, waitFor, act } from '@testing-library/react'
import { AuthProvider, useAuth } from '@/contexts/auth-context'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import apiClient from '@/lib/api-client'

// Mock API client
jest.mock('@/lib/api-client')
const mockedApiClient = apiClient as jest.Mocked<typeof apiClient>

// Test component to use the auth context
const TestComponent = () => {
  const { user, login, logout, loading, isAuthenticated } = useAuth()
  
  return (
    <div>
      {loading && <div>Loading...</div>}
      {user ? (
        <div>
          <div>Welcome {user.fullName}</div>
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <div>
          <div>Not logged in</div>
          <button onClick={() => login('test@example.com', 'password')}>
            Login
          </button>
        </div>
      )}
      <div>Authenticated: {isAuthenticated ? 'Yes' : 'No'}</div>
    </div>
  )
}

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
      email: 'test@example.com',
      fullName: 'Test User',
      role: 'ADMIN',
      hotelId: '1',
      isActive: true,
    },
  },
}

const mockUserResponse = {
  success: true,
  data: {
    id: '1',
    email: 'test@example.com',
    fullName: 'Test User',
    role: 'ADMIN',
    hotelId: '1',
    isActive: true,
  },
}

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
    mockedApiClient.isAuthenticated.mockReturnValue(false)
    mockedApiClient.getCurrentUser.mockReturnValue(null)
  })

  it('shows not logged in state when no token', async () => {
    mockedApiClient.isAuthenticated.mockReturnValue(false)
    mockedApiClient.getCurrentUser.mockReturnValue(null)
    
    renderWithProviders(<TestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
      expect(screen.getByText('Authenticated: No')).toBeInTheDocument()
    })
  })

  it('loads user from token on mount', async () => {
    mockedApiClient.isAuthenticated.mockReturnValue(true)
    mockedApiClient.getCurrentUser.mockReturnValue(mockUserResponse.data)
    
    renderWithProviders(<TestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Welcome Test User')).toBeInTheDocument()
      expect(screen.getByText('Authenticated: Yes')).toBeInTheDocument()
    })
  })

  it('fetches user data when not in localStorage', async () => {
    mockedApiClient.isAuthenticated.mockReturnValue(true)
    mockedApiClient.getCurrentUser.mockReturnValue(null)
    mockedApiClient.get.mockResolvedValue(mockUserResponse)
    
    renderWithProviders(<TestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Welcome Test User')).toBeInTheDocument()
    })
    
    expect(mockedApiClient.get).toHaveBeenCalledWith('/api/auth/me')
  })

  it('handles login successfully', async () => {
    mockedApiClient.login.mockResolvedValue(mockLoginResponse)
    
    renderWithProviders(<TestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
    
    const loginButton = screen.getByText('Login')
    await act(async () => {
      loginButton.click()
    })
    
    await waitFor(() => {
      expect(screen.getByText('Welcome Test User')).toBeInTheDocument()
    })
    
    expect(mockedApiClient.login).toHaveBeenCalledWith('test@example.com', 'password')
  })

  it('handles login failure', async () => {
    mockedApiClient.login.mockRejectedValue(new Error('Invalid credentials'))
    
    renderWithProviders(<TestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
    
    const loginButton = screen.getByText('Login')
    
    await expect(async () => {
      await act(async () => {
        loginButton.click()
      })
    }).rejects.toThrow('Invalid credentials')
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
  })

  it('handles logout', async () => {
    mockedApiClient.isAuthenticated.mockReturnValue(true)
    mockedApiClient.getCurrentUser.mockReturnValue(mockUserResponse.data)
    mockedApiClient.logout.mockResolvedValue(undefined)
    
    renderWithProviders(<TestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Welcome Test User')).toBeInTheDocument()
    })
    
    const logoutButton = screen.getByText('Logout')
    await act(async () => {
      logoutButton.click()
    })
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
    
    expect(mockedApiClient.logout).toHaveBeenCalled()
  })

  it('handles auth check failure', async () => {
    mockedApiClient.isAuthenticated.mockReturnValue(true)
    mockedApiClient.getCurrentUser.mockReturnValue(null)
    mockedApiClient.get.mockRejectedValue(new Error('Token expired'))
    mockedApiClient.logout.mockResolvedValue(undefined)
    
    renderWithProviders(<TestComponent />)
    
    await waitFor(() => {
      expect(screen.getByText('Not logged in')).toBeInTheDocument()
    })
    
    expect(mockedApiClient.logout).toHaveBeenCalled()
  })
})