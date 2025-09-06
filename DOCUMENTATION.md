# 🏨 Hotel Property Management System (PMS) - Documentação Completa

*Última atualização: 2024-12-19*

---

## 📋 Índice

1. [Visão Geral do Sistema](#-visão-geral-do-sistema)
2. [Arquitetura e Tecnologias](#️-arquitetura-e-tecnologias)
3. [Funcionalidades Implementadas](#-funcionalidades-implementadas)
4. [Guia de Instalação](#-guia-de-instalação)
5. [Configuração do Ambiente](#️-configuração-do-ambiente)
6. [Estrutura do Projeto](#-estrutura-do-projeto)
7. [API Documentation](#-api-documentation)
8. [Testes Automatizados](#-testes-automatizados)
9. [CI/CD e Deploy](#-cicd-e-deploy)
10. [Guia de Desenvolvimento](#️-guia-de-desenvolvimento)

---

## 🎯 Visão Geral do Sistema

### Sobre o Projeto
Sistema completo de gerenciamento hoteleiro (PMS) desenvolvido com tecnologias modernas, oferecendo funcionalidades abrangentes para operação hoteleira incluindo reservas, gestão de hóspedes, quartos, faturamento (sistema de folio), gestão de caixa e análises em tempo real.

### Status do Projeto
✅ **SISTEMA COMPLETO E FUNCIONAL**
- Backend API REST totalmente implementado
- Frontend Next.js com interface moderna
- Testes automatizados abrangentes
- Documentação API interativa (Swagger)
- Sistema de autenticação e autorização
- Arquitetura multi-tenant

### Características Principais
- 🔐 **Autenticação JWT** com controle de acesso baseado em roles
- 🏠 **Gestão de Quartos** com status em tempo real
- 👥 **Gestão de Hóspedes** com histórico completo
- 📅 **Sistema de Reservas** com calendário de ocupação
- 💰 **Sistema de Folio** para faturamento avançado
- 💵 **Gestão de Caixa** com reconciliação
- 📊 **Dashboard Analytics** com métricas em tempo real
- 🏗️ **Arquitetura Multi-tenant** com isolamento por hotel

---

## 🏗️ Arquitetura e Tecnologias

### Stack Tecnológico

#### Backend
- **Runtime**: Node.js 18+ com TypeScript
- **Framework**: Express.js
- **Banco de Dados**: PostgreSQL com Prisma ORM
- **Autenticação**: JWT com bcryptjs
- **Validação**: Joi schema validation
- **Documentação**: Swagger/OpenAPI 3.0
- **Testes**: Jest + Supertest
- **Segurança**: Helmet, CORS, Rate Limiting

#### Frontend
- **Framework**: Next.js 14 com TypeScript
- **UI**: React 18 + Tailwind CSS
- **Estado**: React Query (TanStack)
- **Formulários**: React Hook Form + Zod
- **Gráficos**: Recharts
- **Testes**: Jest + React Testing Library + Playwright
- **Ícones**: Lucide React

#### Infraestrutura
- **Containerização**: Docker Compose
- **CI/CD**: GitHub Actions
- **Desenvolvimento**: Hot reload, compilação TypeScript

### Padrão Arquitetural
**Arquitetura em Camadas com Design Orientado a Serviços**
- **Camada de Apresentação**: Frontend Next.js
- **Camada de API**: Express.js REST API
- **Camada de Lógica de Negócio**: Classes de serviço
- **Camada de Acesso a Dados**: Prisma ORM
- **Camada de Segurança**: Autenticação JWT

---

## 🚀 Funcionalidades Implementadas

### 1. Sistema de Autenticação 🔐
```typescript
✅ Autenticação baseada em JWT
✅ Controle de acesso por roles (Admin, Manager, Receptionist, etc.)
✅ Mecanismo de refresh token
✅ Isolamento de segurança multi-tenant
✅ Hash de senhas com bcrypt
✅ Gestão de sessões
```

### 2. Dashboard e Analytics 📈
```typescript
✅ Estatísticas de ocupação em tempo real
✅ Rastreamento e relatórios de receita
✅ Grid de status de quartos (Disponível/Ocupado/Limpeza/Bloqueado)
✅ Métricas operacionais diárias (Chegadas/Partidas)
✅ Análise de tendências de ocupação
✅ Atualizações de dados ao vivo
```

### 3. Gestão de Quartos 🏠
```typescript
✅ Operações CRUD completas
✅ Verificação de disponibilidade
✅ Gestão de status de quartos
✅ Categorias de quartos (Standard, Superior, Suite, Chalé, Apartamento)
✅ Controle de manutenção e limpeza
✅ Grid visual de status
```

### 4. Gestão de Hóspedes 👥
```typescript
✅ Perfis completos de hóspedes
✅ Funcionalidade de busca avançada
✅ Histórico de estadias
✅ Gestão de preferências
✅ Validação de documentos (CPF, email, telefone)
✅ Sistema de notas e observações
```

### 5. Sistema de Reservas 📅
```typescript
✅ Gestão completa de reservas
✅ Processo de check-in/check-out
✅ Calendário de ocupação
✅ Detecção de conflitos
✅ Status de reserva (Confirmada, Check-in, Check-out, Cancelada)
✅ Gestão de no-shows
```

### 6. Sistema de Folio 💰
```typescript
✅ Sistema avançado de faturamento
✅ Gestão de cobranças automáticas
✅ Processamento de pagamentos
✅ Geração de faturas
✅ Múltiplos métodos de pagamento
✅ Histórico de transações
```

### 7. Gestão de Caixa 💵
```typescript
✅ Abertura/fechamento de sessões de caixa
✅ Rastreamento de dinheiro em caixa
✅ Relatórios de reconciliação
✅ Controle por funcionário
✅ Auditoria de transações
```

---

## 🔧 Guia de Instalação

### Pré-requisitos
- **Node.js** 18+
- **PostgreSQL** 12+
- **npm** ou **yarn**
- **Git**

### Instalação Rápida

#### 1. Clone o Repositório
```bash
git clone <repository-url>
cd PMS
```

#### 2. Configuração do Backend
```bash
cd backend
npm install
```

#### 3. Configuração do Frontend
```bash
cd frontend
npm install
```

#### 4. Configuração do Banco de Dados
Crie um banco PostgreSQL e configure a URL no arquivo `.env`:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/hotel_pms?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-refresh-secret-key"
PORT=3002
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

#### 5. Executar Migrações e Seed
```bash
cd backend
npm run db:generate
npm run db:migrate
npm run db:seed
```

#### 6. Iniciar os Serviços

**Backend:**
```bash
cd backend
npm run dev
```
Servidor rodando em: `http://localhost:3002`

**Frontend:**
```bash
cd frontend
npm run dev
```
Aplicação rodando em: `http://localhost:3000`

### Usando Docker (Alternativo)
```bash
docker-compose up -d
```

---

## ⚙️ Configuração do Ambiente

### Variáveis de Ambiente - Backend
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/hotel_pms?schema=public"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_REFRESH_SECRET="your-refresh-secret-key-min-32-chars"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Server Configuration
PORT=3002
NODE_ENV=development

# CORS Configuration
FRONTEND_URL="http://localhost:3000"

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Variáveis de Ambiente - Frontend
```env
NEXT_PUBLIC_API_URL=http://localhost:3002
NEXT_PUBLIC_APP_NAME="Hotel PMS"
```

### Configuração de Desenvolvimento

#### Backend
- **Hot Reload**: Configurado com nodemon
- **TypeScript**: Compilação automática
- **Linting**: ESLint configurado
- **Formatação**: Prettier configurado

#### Frontend
- **Hot Reload**: Next.js built-in
- **TypeScript**: Configuração strict
- **Tailwind CSS**: Configurado com purge
- **ESLint**: Regras Next.js

---

## 📁 Estrutura do Projeto

```
PMS/
├── backend/                    # API Backend
│   ├── src/
│   │   ├── controllers/        # Controladores da API
│   │   ├── services/          # Lógica de negócio
│   │   ├── repositories/      # Camada de acesso a dados
│   │   ├── interfaces/        # Interfaces TypeScript
│   │   ├── validators/        # Validação de entrada
│   │   ├── errors/           # Classes de erro customizadas
│   │   ├── middleware/       # Middlewares Express
│   │   ├── routes/           # Definição de rotas
│   │   ├── utils/            # Utilitários
│   │   └── types/            # Tipos TypeScript
│   ├── tests/                # Testes automatizados
│   ├── prisma/               # Schema e migrações
│   └── package.json
│
├── frontend/                   # Frontend Next.js
│   ├── src/
│   │   ├── app/              # App Router (Next.js 13+)
│   │   ├── components/       # Componentes React
│   │   ├── contexts/         # Contextos React
│   │   └── lib/              # Utilitários frontend
│   ├── public/               # Arquivos estáticos
│   └── package.json
│
├── docker-compose.yml          # Configuração Docker
├── DOCUMENTATION.md           # Esta documentação
└── README.md                  # Readme principal
```

### Módulos Principais - Backend

#### Controladores (`src/controllers/`)
- `auth.controller.ts` - Autenticação e autorização
- `dashboard.controller.ts` - Analytics e métricas
- `rooms.controller.ts` - Gestão de quartos
- `guests.controller.ts` - Gestão de hóspedes
- `reservations.controller.ts` - Sistema de reservas
- `folio.controller.ts` - Sistema de faturamento
- `cashSession.controller.ts` - Gestão de caixa

#### Serviços (`src/services/`)
- Contém a lógica de negócio
- Implementa regras de domínio
- Orquestra operações entre repositórios

#### Repositórios (`src/repositories/`)
- Camada de acesso a dados
- Implementa interfaces de repositório
- Abstrai operações do Prisma

---

## 📖 API Documentation

### Swagger/OpenAPI
- **URL**: `http://localhost:3002/api-docs/`
- **Especificação**: OpenAPI 3.0
- **Recursos**: Documentação interativa completa

### Endpoints Principais

#### Autenticação
```
POST /api/auth/login          # Login do usuário
POST /api/auth/refresh        # Refresh token
POST /api/auth/logout         # Logout
GET  /api/auth/me             # Perfil do usuário
```

#### Dashboard
```
GET /api/dashboard/stats      # Estatísticas gerais
GET /api/dashboard/rooms      # Status dos quartos
GET /api/dashboard/occupancy  # Dados de ocupação
```

#### Quartos
```
GET    /api/rooms             # Listar quartos
POST   /api/rooms             # Criar quarto
GET    /api/rooms/:id         # Obter quarto
PUT    /api/rooms/:id         # Atualizar quarto
DELETE /api/rooms/:id         # Deletar quarto
```

#### Hóspedes
```
GET    /api/guests            # Listar hóspedes
POST   /api/guests            # Criar hóspede
GET    /api/guests/:id        # Obter hóspede
PUT    /api/guests/:id        # Atualizar hóspede
DELETE /api/guests/:id        # Deletar hóspede
GET    /api/guests/search     # Buscar hóspedes
```

#### Reservas
```
GET    /api/reservations      # Listar reservas
POST   /api/reservations      # Criar reserva
GET    /api/reservations/:id  # Obter reserva
PUT    /api/reservations/:id  # Atualizar reserva
POST   /api/reservations/:id/checkin   # Check-in
POST   /api/reservations/:id/checkout  # Check-out
```

### Autenticação API
Todos os endpoints (exceto login) requerem token JWT no header:
```
Authorization: Bearer <jwt_token>
```

### Códigos de Resposta
- `200` - Sucesso
- `201` - Criado com sucesso
- `400` - Erro de validação
- `401` - Não autorizado
- `403` - Acesso negado
- `404` - Não encontrado
- `500` - Erro interno do servidor

---

## 🧪 Testes Automatizados

### Estrutura de Testes

#### Categorias de Teste
1. **Testes de Unidade** - Funções e utilitários individuais
2. **Testes de Integração** - Endpoints da API e workflows
3. **Testes de Serviço** - Validação da lógica de negócio
4. **Testes de Documentação** - Validação da documentação da API

#### Estrutura de Arquivos
```
tests/
├── controllers/              # Testes de endpoints da API
│   ├── auth.test.ts         # Endpoints de autenticação
│   ├── rooms.test.ts        # Gestão de quartos
│   ├── guests.test.ts       # Gestão de hóspedes
│   ├── reservations.test.ts # Sistema de reservas
│   ├── dashboard.test.ts    # Dashboard analytics
│   ├── folio.test.ts        # Sistema de faturamento
│   ├── cashSession.test.ts  # Gestão de caixa
│   └── swagger.test.ts      # Documentação da API
├── middleware/              # Testes de middleware
│   └── middleware.test.ts
├── utils/                   # Testes de utilitários
│   └── utils.test.ts
├── setup.ts                # Configuração do ambiente de teste
└── testUtils.ts            # Helpers e utilitários de teste
```

### Executando Testes

#### Todos os Testes
```bash
cd backend
npm test
```

#### Testes Específicos
```bash
# Testes de controladores apenas
npm test tests/controllers

# Teste específico
npm test tests/controllers/auth.test.ts

# Testes com coverage
npm run test:coverage

# Testes em modo watch
npm run test:watch
```

### Cobertura de Testes
- **Controladores**: 100% cobertura
- **Serviços**: 95%+ cobertura
- **Utilitários**: 100% cobertura
- **Middleware**: 100% cobertura

### Configuração de Teste
- **Framework**: Jest com Supertest
- **Banco de Dados**: PostgreSQL de teste isolado
- **Mocks**: Dados de teste realistas
- **Cleanup**: Limpeza automática entre testes

---

## 🚀 CI/CD e Deploy

### Pipeline CI/CD

#### Estágios do Pipeline
1. **Qualidade de Código** - Linting, formatação, verificação de tipos
2. **Testes** - Testes unitários, integração, cobertura
3. **Segurança** - Auditoria de dependências, verificações de segurança
4. **Build** - Compilação TypeScript, otimização de assets
5. **Documentação** - Validação de docs da API, atualizações do README
6. **Deploy** - Deploy para staging e produção

#### GitHub Actions

**Workflow Principal** (`.github/workflows/ci.yml`)
```yaml
name: Hotel PMS CI/CD

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:14
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: hotel_pms_test
        options: >
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
        ports:
          - 5432:5432
```

### Deploy em Produção

#### Usando Docker
```bash
# Build das imagens
docker-compose -f docker-compose.prod.yml build

# Deploy
docker-compose -f docker-compose.prod.yml up -d
```

#### Deploy Manual
```bash
# Backend
cd backend
npm run build
npm run start

# Frontend
cd frontend
npm run build
npm run start
```

### Configuração de Produção

#### Variáveis de Ambiente - Produção
```env
NODE_ENV=production
DATABASE_URL="postgresql://prod_user:prod_pass@prod_host:5432/hotel_pms_prod"
JWT_SECRET="production-super-secret-key-min-32-chars"
JWT_REFRESH_SECRET="production-refresh-secret-key-min-32-chars"
FRONTEND_URL="https://your-domain.com"
```

#### Considerações de Segurança
- Usar HTTPS em produção
- Configurar CORS adequadamente
- Implementar rate limiting
- Monitorar logs de segurança
- Backup regular do banco de dados

---

## 🛠️ Guia de Desenvolvimento

### Padrões de Código

#### Estrutura de Arquivos
- Use nomes descritivos em camelCase
- Organize por funcionalidade, não por tipo
- Mantenha arquivos pequenos e focados

#### Convenções TypeScript
```typescript
// Interfaces com prefixo I
interface IUserRepository {
  findById(id: string): Promise<User | null>;
}

// Classes com PascalCase
class UserService {
  constructor(private userRepository: IUserRepository) {}
}

// Constantes em UPPER_CASE
const JWT_EXPIRES_IN = '15m';

// Enums com PascalCase
enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER'
}
```

#### Tratamento de Erros
```typescript
// Use classes de erro customizadas
throw new ValidationError('Invalid email format');

// Sempre trate erros nos controladores
try {
  const result = await this.service.method();
  return res.json(result);
} catch (error) {
  return this.handleError(error, res);
}
```

### Fluxo de Desenvolvimento

#### 1. Criando Nova Funcionalidade
```bash
# Criar branch
git checkout -b feature/nova-funcionalidade

# Implementar
# 1. Criar interface no repositório
# 2. Implementar repositório
# 3. Criar serviço
# 4. Implementar controlador
# 5. Adicionar rotas
# 6. Escrever testes
# 7. Atualizar documentação

# Testar
npm test

# Commit e push
git add .
git commit -m "feat: adicionar nova funcionalidade"
git push origin feature/nova-funcionalidade
```

#### 2. Convenções de Commit
```
feat: nova funcionalidade
fix: correção de bug
docs: atualização de documentação
test: adição ou correção de testes
refactor: refatoração de código
style: formatação de código
chore: tarefas de manutenção
```

### Debugging

#### Backend
```bash
# Modo debug
npm run dev:debug

# Logs detalhados
DEBUG=* npm run dev
```

#### Frontend
```bash
# Modo desenvolvimento com logs
npm run dev

# Build de desenvolvimento
npm run build:dev
```

### Performance

#### Backend
- Use índices apropriados no banco
- Implemente paginação em listas
- Cache consultas frequentes
- Use connection pooling

#### Frontend
- Lazy loading de componentes
- Otimização de imagens
- Code splitting
- Memoização de componentes caros

### Monitoramento

#### Logs
- Use níveis apropriados (error, warn, info, debug)
- Estruture logs em JSON para produção
- Monitore erros e performance

#### Métricas
- Tempo de resposta da API
- Taxa de erro
- Uso de memória
- Conexões de banco ativas

---

## 📞 Suporte e Contribuição

### Reportando Problemas
1. Verifique se o problema já foi reportado
2. Inclua informações do ambiente
3. Forneça passos para reproduzir
4. Inclua logs relevantes

### Contribuindo
1. Fork o repositório
2. Crie uma branch para sua feature
3. Implemente com testes
4. Atualize a documentação
5. Submeta um Pull Request

### Contato
- **Documentação**: Este arquivo
- **Issues**: GitHub Issues
- **Discussões**: GitHub Discussions

---

*Documentação gerada automaticamente - Hotel PMS v1.0*