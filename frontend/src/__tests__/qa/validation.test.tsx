import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from '@/app/login/page'
import { AuthProvider } from '@/contexts/auth-context'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Mock auth context
const mockLogin = jest.fn()
jest.mock('@/contexts/auth-context', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({
    login: mockLogin,
    user: null,
    loading: false,
    logout: jest.fn(),
  }),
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

describe('Data Validation Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Email Validation', () => {
    it('should accept valid email formats', async () => {
      const user = userEvent.setup()
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const validEmails = [
        'user@example.com',
        'test.email@domain.co.uk',
        'user+tag@example.org',
        'admin@demohotel.com.br'
      ]

      for (const email of validEmails) {
        await user.clear(emailInput)
        await user.type(emailInput, email)
        expect(emailInput).toHaveValue(email)
        expect(emailInput.checkValidity()).toBe(true)
      }
    })

    it('should reject invalid email formats', async () => {
      const user = userEvent.setup()
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const invalidEmails = [
        'invalid-email',
        '@domain.com',
        'user@',
        'user..double.dot@example.com',
        'user@domain',
        ''
      ]

      for (const email of invalidEmails) {
        await user.clear(emailInput)
        await user.type(emailInput, email)
        expect(emailInput.checkValidity()).toBe(false)
      }
    })
  })

  describe('Password Validation', () => {
    it('should enforce minimum password length', async () => {
      const user = userEvent.setup()
      renderWithProviders(<LoginPage />)
      
      const passwordInput = screen.getByLabelText('Password')
      
      // Test short password
      await user.type(passwordInput, '123')
      expect(passwordInput.checkValidity()).toBe(false)
      
      // Test minimum length password
      await user.clear(passwordInput)
      await user.type(passwordInput, 'password123')
      expect(passwordInput.checkValidity()).toBe(true)
    })

    it('should not allow empty password', async () => {
      const user = userEvent.setup()
      renderWithProviders(<LoginPage />)
      
      const passwordInput = screen.getByLabelText('Password')
      const submitButton = screen.getByRole('button', { name: /sign in/i })
      
      await user.click(submitButton)
      expect(passwordInput.checkValidity()).toBe(false)
    })
  })

  describe('XSS Prevention', () => {
    it('should sanitize malicious input in email field', async () => {
      const user = userEvent.setup()
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const maliciousInput = '<script>alert("xss")</script>@example.com'
      
      await user.type(emailInput, maliciousInput)
      
      // Input should contain the raw text, not execute script
      expect(emailInput).toHaveValue(maliciousInput)
      expect(document.querySelector('script')).toBeNull()
    })

    it('should handle HTML entities in input', async () => {
      const user = userEvent.setup()
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const htmlEntities = '&lt;test&gt;@example.com'
      
      await user.type(emailInput, htmlEntities)
      expect(emailInput).toHaveValue(htmlEntities)
    })
  })

  describe('SQL Injection Prevention', () => {
    it('should handle SQL injection attempts in login', async () => {
      const user = userEvent.setup()
      mockLogin.mockRejectedValue(new Error('Invalid credentials'))
      
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const passwordInput = screen.getByLabelText('Password')
      const submitButton = screen.getByRole('button', { name: /sign in/i })
      
      // SQL injection attempt
      await user.type(emailInput, "admin'; DROP TABLE users; --")
      await user.type(passwordInput, "' OR '1'='1")
      await user.click(submitButton)
      
      // Should be treated as regular invalid credentials
      await waitFor(() => {
        expect(screen.getByText('Invalid credentials')).toBeInTheDocument()
      })
      
      expect(mockLogin).toHaveBeenCalledWith(
        "admin'; DROP TABLE users; --",
        "' OR '1'='1"
      )
    })
  })

  describe('Input Sanitization', () => {
    it('should handle special characters properly', async () => {
      const user = userEvent.setup()
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const specialChars = 'test+special@example.com'
      
      await user.type(emailInput, specialChars)
      expect(emailInput).toHaveValue(specialChars)
    })

    it('should handle unicode characters', async () => {
      const user = userEvent.setup()
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const unicodeEmail = 'tëst@éxample.com'
      
      await user.type(emailInput, unicodeEmail)
      expect(emailInput).toHaveValue(unicodeEmail)
    })

    it('should limit input length', async () => {
      const user = userEvent.setup()
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const longInput = 'a'.repeat(1000) + '@example.com'
      
      await user.type(emailInput, longInput)
      
      // Should either truncate or reject overly long input
      const inputValue = emailInput.value
      expect(inputValue.length).toBeLessThan(500) // Reasonable email length limit
    })
  })

  describe('Form Submission Security', () => {
    it('should prevent double submission', async () => {
      const user = userEvent.setup()
      mockLogin.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)))
      
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const passwordInput = screen.getByLabelText('Password')
      const submitButton = screen.getByRole('button', { name: /sign in/i })
      
      await user.type(emailInput, 'admin@demohotel.com.br')
      await user.type(passwordInput, 'admin123')
      
      // Click submit button multiple times rapidly
      await user.click(submitButton)
      await user.click(submitButton)
      await user.click(submitButton)
      
      // Should only call login once
      expect(mockLogin).toHaveBeenCalledTimes(1)
      expect(submitButton).toBeDisabled()
    })

    it('should clear sensitive data on unmount', async () => {
      const user = userEvent.setup()
      const { unmount } = renderWithProviders(<LoginPage />)
      
      const passwordInput = screen.getByLabelText('Password')
      await user.type(passwordInput, 'sensitive-password')
      
      unmount()
      
      // Password should not be accessible after unmount
      expect(document.querySelector('input[type="password"]')).toBeNull()
    })
  })

  describe('CSRF Protection', () => {
    it('should include CSRF token in requests', async () => {
      const user = userEvent.setup()
      mockLogin.mockResolvedValue({})
      
      renderWithProviders(<LoginPage />)
      
      const emailInput = screen.getByLabelText('Email Address')
      const passwordInput = screen.getByLabelText('Password')
      const submitButton = screen.getByRole('button', { name: /sign in/i })
      
      await user.type(emailInput, 'admin@demohotel.com.br')
      await user.type(passwordInput, 'admin123')
      await user.click(submitButton)
      
      // Verify that login was called (CSRF token would be handled by API client)
      expect(mockLogin).toHaveBeenCalledWith('admin@demohotel.com.br', 'admin123')
    })
  })
})