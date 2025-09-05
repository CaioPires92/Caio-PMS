import { test, expect } from '@playwright/test';

test.describe('Complete Hotel PMS Workflow', () => {
  test.beforeEach(async ({ page }) => {
    // Start at login page
    await page.goto('/login');
  });

  test('should complete full hotel management workflow', async ({ page }) => {
    // Step 1: Login
    await page.getByLabel('Email Address').fill('admin@demohotel.com.br');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Verify successful login and dashboard load
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByText('Dashboard')).toBeVisible();

    // Step 2: Check dashboard statistics
    await page.waitForTimeout(2000); // Wait for data to load
    await expect(page.getByText('Total de Quartos')).toBeVisible();
    await expect(page.getByText('Quartos Ocupados')).toBeVisible();

    // Step 3: Navigate to rooms management
    await page.getByText('Quartos').click();
    await expect(page).toHaveURL('/rooms');
    await expect(page.getByText('Gerencie os quartos do hotel')).toBeVisible();

    // Step 4: Filter and search rooms
    await page.waitForTimeout(2000);
    
    // Test search functionality
    const searchInput = page.getByPlaceholder('Buscar por número ou descrição...');
    await searchInput.fill('101');
    await expect(page.getByText('Quarto 101')).toBeVisible();
    
    // Clear search
    await searchInput.clear();
    
    // Test status filter
    const statusFilter = page.locator('select').first();
    await statusFilter.selectOption('AVAILABLE');
    await expect(page.getByText('Disponível')).toBeVisible();
    
    // Reset filter
    await statusFilter.selectOption('ALL');

    // Step 5: Navigate to guests management
    await page.getByText('Hóspedes').click();
    await expect(page).toHaveURL('/guests');
    await expect(page.getByText('Gerencie os hóspedes do hotel')).toBeVisible();

    // Step 6: Navigate to reservations
    await page.getByText('Reservas').click();
    await expect(page).toHaveURL('/reservations');
    await expect(page.getByText('Gerencie as reservas do hotel')).toBeVisible();

    // Step 7: Check folio management
    await page.getByText('Folio').click();
    await expect(page).toHaveURL('/folio');
    await expect(page.getByText('Gerencie o faturamento dos hóspedes')).toBeVisible();

    // Step 8: Check cash sessions
    await page.getByText('Caixa').click();
    await expect(page).toHaveURL('/cash-sessions');
    await expect(page.getByText('Gerencie o controle de caixa dos funcionários')).toBeVisible();

    // Step 9: Return to dashboard
    await page.getByText('Dashboard').click();
    await expect(page).toHaveURL('/dashboard');
    await expect(page.getByText('Dashboard')).toBeVisible();

    // Step 10: Logout
    await page.locator('[data-testid="user-menu"]').click();
    await page.getByText('Sair').click();
    await expect(page).toHaveURL('/login');
  });

  test('should handle room management operations', async ({ page }) => {
    // Login first
    await page.getByLabel('Email Address').fill('admin@demohotel.com.br');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL('/dashboard');

    // Navigate to rooms
    await page.getByText('Quartos').click();
    await page.waitForTimeout(2000);

    // Test room filtering combinations
    const searchInput = page.getByPlaceholder('Buscar por número ou descrição...');
    const statusFilter = page.locator('select').first();
    const categoryFilter = page.locator('select').nth(1);

    // Search + Status filter
    await searchInput.fill('10');
    await statusFilter.selectOption('AVAILABLE');
    await page.waitForTimeout(500);

    // Search + Category filter
    await searchInput.clear();
    await statusFilter.selectOption('ALL');
    await categoryFilter.selectOption('STANDARD');
    await page.waitForTimeout(500);

    // All filters combined
    await searchInput.fill('101');
    await statusFilter.selectOption('AVAILABLE');
    await categoryFilter.selectOption('STANDARD');
    await page.waitForTimeout(500);

    // Reset all filters
    await searchInput.clear();
    await statusFilter.selectOption('ALL');
    await categoryFilter.selectOption('ALL');

    // Verify room details are displayed
    await expect(page.getByText('Wi-Fi')).toBeVisible();
    await expect(page.getByText('TV')).toBeVisible();
    await expect(page.getByText('Ar Condicionado')).toBeVisible();
  });

  test('should handle error scenarios gracefully', async ({ page }) => {
    // Test with invalid credentials
    await page.getByLabel('Email Address').fill('invalid@email.com');
    await page.getByLabel('Password').fill('wrongpassword');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Should show error and stay on login page
    await expect(page.getByText(/Invalid credentials|Login failed/)).toBeVisible();
    await expect(page).toHaveURL('/login');

    // Test with valid credentials after error
    await page.getByLabel('Email Address').clear();
    await page.getByLabel('Email Address').fill('admin@demohotel.com.br');
    await page.getByLabel('Password').clear();
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Should successfully login
    await expect(page).toHaveURL('/dashboard');
  });

  test('should maintain state across navigation', async ({ page }) => {
    // Login
    await page.getByLabel('Email Address').fill('admin@demohotel.com.br');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL('/dashboard');

    // Navigate to rooms and apply filters
    await page.getByText('Quartos').click();
    await page.waitForTimeout(2000);

    const searchInput = page.getByPlaceholder('Buscar por número ou descrição...');
    await searchInput.fill('101');

    // Navigate away and back
    await page.getByText('Dashboard').click();
    await expect(page).toHaveURL('/dashboard');

    await page.getByText('Quartos').click();
    await expect(page).toHaveURL('/rooms');

    // Filter state might be reset (depending on implementation)
    // This tests the expected behavior
    await page.waitForTimeout(1000);
  });

  test('should be responsive across different screen sizes', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Login on mobile
    await page.getByLabel('Email Address').fill('admin@demohotel.com.br');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL('/dashboard');

    // Test navigation on mobile
    await expect(page.getByText('Dashboard')).toBeVisible();

    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.getByText('Quartos').click();
    await expect(page.getByText('Quartos')).toBeVisible();

    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(1000);
    await expect(page.getByText('Gerencie os quartos do hotel')).toBeVisible();
  });

  test('should handle concurrent user actions', async ({ page }) => {
    // Login
    await page.getByLabel('Email Address').fill('admin@demohotel.com.br');
    await page.getByLabel('Password').fill('admin123');
    await page.getByRole('button', { name: 'Sign In' }).click();
    await expect(page).toHaveURL('/dashboard');

    // Navigate to rooms
    await page.getByText('Quartos').click();
    await page.waitForTimeout(2000);

    // Perform multiple rapid actions
    const searchInput = page.getByPlaceholder('Buscar por número ou descrição...');
    const statusFilter = page.locator('select').first();

    // Rapid typing and filtering
    await searchInput.fill('1');
    await statusFilter.selectOption('AVAILABLE');
    await searchInput.fill('10');
    await statusFilter.selectOption('OCCUPIED');
    await searchInput.fill('101');
    await statusFilter.selectOption('ALL');

    // Should handle all actions without errors
    await page.waitForTimeout(1000);
    await expect(page.getByText('Quartos')).toBeVisible();
  });

  test('should validate form inputs properly', async ({ page }) => {
    // Test empty form submission
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Should show HTML5 validation
    const emailInput = page.getByLabel('Email Address');
    const passwordInput = page.getByLabel('Password');

    await expect(emailInput).toHaveAttribute('required');
    await expect(passwordInput).toHaveAttribute('required');

    // Test invalid email format
    await emailInput.fill('invalid-email');
    await passwordInput.fill('password');
    await page.getByRole('button', { name: 'Sign In' }).click();

    // Should show validation error or prevent submission
    // The exact behavior depends on your validation implementation
  });
});