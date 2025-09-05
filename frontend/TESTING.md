# 🧪 Hotel PMS - Guia de Testes

Este documento descreve a estratégia de testes implementada no frontend do Hotel PMS.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Tipos de Teste](#tipos-de-teste)
- [Configuração](#configuração)
- [Executando Testes](#executando-testes)
- [Estrutura de Arquivos](#estrutura-de-arquivos)
- [Cobertura de Código](#cobertura-de-código)
- [Boas Práticas](#boas-práticas)

## 🎯 Visão Geral

Nossa estratégia de testes segue a pirâmide de testes:

```
    /\
   /  \     E2E Tests (Poucos)
  /____\    
 /      \   Integration Tests (Alguns)
/________\  Unit Tests (Muitos)
```

### Objetivos dos Testes

- ✅ Garantir funcionalidade correta
- ✅ Prevenir regressões
- ✅ Documentar comportamento esperado
- ✅ Facilitar refatoração
- ✅ Melhorar qualidade do código

## 🔬 Tipos de Teste

### 1. Testes Unitários (Jest + Testing Library)

**Localização:** `src/__tests__/`

**Foco:** Componentes individuais e funções

**Exemplos:**
- Renderização de componentes
- Interações do usuário
- Estados e props
- Hooks customizados

### 2. Testes de Integração

**Localização:** `src/__tests__/integration/`

**Foco:** Interação entre componentes

**Exemplos:**
- Fluxos de autenticação
- Navegação entre páginas
- Gerenciamento de estado global
- Chamadas de API

### 3. Testes E2E (Playwright)

**Localização:** `e2e/`

**Foco:** Fluxos completos do usuário

**Exemplos:**
- Login → Dashboard → Gerenciamento
- Workflows completos
- Testes cross-browser
- Testes responsivos

### 4. Testes de QA

**Localização:** `src/__tests__/qa/`

**Foco:** Qualidade e segurança

**Tipos:**
- **Acessibilidade:** Conformidade WCAG
- **Performance:** Tempos de renderização
- **Segurança:** Validação de entrada, XSS

## ⚙️ Configuração

### Jest

```javascript
// jest.config.js
const nextJest = require('next/jest')
const createJestConfig = nextJest({ dir: './' })

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
}

module.exports = createJestConfig(customJestConfig)
```

### Playwright

```typescript
// playwright.config.ts
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
  },
})
```

## 🚀 Executando Testes

### Comandos Básicos

```bash
# Todos os testes unitários
npm run test

# Testes em modo watch
npm run test:watch

# Testes com cobertura
npm run test:coverage

# Testes E2E
npm run test:e2e

# Testes E2E com interface
npm run test:e2e:ui

# Todos os testes
npm run test:all
```

### Test Runner Customizado

```bash
# Runner completo com relatórios
npm run test:suite

# Apenas testes unitários
npm run test:unit

# Runner interativo
npm run test:runner
```

## 📁 Estrutura de Arquivos

```
frontend/
├── src/
│   └── __tests__/
│       ├── login.test.tsx           # Testes da página de login
│       ├── dashboard.test.tsx       # Testes do dashboard
│       ├── rooms.test.tsx           # Testes de quartos
│       ├── auth-context.test.tsx    # Testes do contexto de auth
│       ├── integration/
│       │   └── user-flow.test.tsx   # Testes de fluxo do usuário
│       └── qa/
│           ├── accessibility.test.tsx # Testes de acessibilidade
│           ├── performance.test.tsx   # Testes de performance
│           └── validation.test.tsx    # Testes de validação
├── e2e/
│   ├── login.spec.ts               # E2E login
│   ├── dashboard.spec.ts           # E2E dashboard
│   ├── rooms.spec.ts               # E2E quartos
│   └── complete-workflow.spec.ts   # E2E workflow completo
├── jest.config.js                  # Configuração Jest
├── jest.setup.js                   # Setup Jest
├── playwright.config.ts            # Configuração Playwright
└── test-runner.js                  # Runner customizado
```

## 📊 Cobertura de Código

### Metas de Cobertura

- **Branches:** 70%
- **Functions:** 70%
- **Lines:** 70%
- **Statements:** 70%

### Visualizando Cobertura

```bash
# Gerar relatório de cobertura
npm run test:coverage

# Abrir relatório no navegador
open coverage/lcov-report/index.html
```

### Arquivos Excluídos

- `src/app/layout.tsx`
- `src/app/globals.css`
- `**/*.d.ts`
- Arquivos de configuração

## 🎯 Boas Práticas

### 1. Nomenclatura de Testes

```javascript
// ✅ Bom
describe('LoginPage', () => {
  it('should display error message on invalid credentials', () => {
    // teste
  })
})

// ❌ Ruim
describe('Login', () => {
  it('test login', () => {
    // teste
  })
})
```

### 2. Arrange, Act, Assert

```javascript
it('should update user profile', async () => {
  // Arrange
  const user = userEvent.setup()
  renderWithProviders(<ProfilePage />)
  
  // Act
  await user.type(screen.getByLabelText('Name'), 'New Name')
  await user.click(screen.getByText('Save'))
  
  // Assert
  expect(screen.getByText('Profile updated')).toBeInTheDocument()
})
```

### 3. Mocking Efetivo

```javascript
// Mock específico para o teste
jest.mock('@/lib/api-client', () => ({
  __esModule: true,
  default: {
    get: jest.fn().mockResolvedValue({ success: true, data: [] }),
  },
}))
```

### 4. Testes Independentes

```javascript
describe('Component', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    localStorage.clear()
  })
  
  // Cada teste deve ser independente
})
```

### 5. Seletores Semânticos

```javascript
// ✅ Bom - Semântico
screen.getByRole('button', { name: 'Submit' })
screen.getByLabelText('Email Address')

// ❌ Ruim - Implementação específica
screen.getByClassName('submit-btn')
screen.getByTestId('email-input')
```

## 🔍 Debugging Testes

### Jest

```bash
# Debug específico
npm test -- --testNamePattern="should login"

# Modo verbose
npm test -- --verbose

# Watch mode com coverage
npm run test:watch -- --coverage
```

### Playwright

```bash
# Debug mode
npx playwright test --debug

# Headed mode
npx playwright test --headed

# Specific test
npx playwright test login.spec.ts
```

## 📈 Métricas e Relatórios

### Relatórios Gerados

1. **Jest Coverage:** `coverage/lcov-report/index.html`
2. **Playwright Report:** `playwright-report/index.html`
3. **Test Summary:** `test-reports/test-report-*.md`

### CI/CD Integration

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test:coverage
      - run: npm run test:e2e
```

## 🚨 Troubleshooting

### Problemas Comuns

1. **Testes lentos:** Verificar mocks e timeouts
2. **Flaky tests:** Adicionar waitFor e expect assíncronos
3. **Memory leaks:** Limpar mocks e estados entre testes
4. **E2E instáveis:** Usar seletores mais robustos

### Comandos Úteis

```bash
# Limpar cache do Jest
npx jest --clearCache

# Reinstalar Playwright browsers
npx playwright install

# Debug específico
npm test -- --testPathPattern=login --verbose
```

## 📚 Recursos Adicionais

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- [Playwright Documentation](https://playwright.dev/)
- [Jest Axe](https://github.com/nickcolley/jest-axe)

---

**Última atualização:** Janeiro 2025
**Versão:** 1.0.0