# 🚀 Guia de Início Rápido - Hotel PMS

Este guia te ajudará a executar o sistema completo de gerenciamento hoteleiro.

## 📋 Pré-requisitos

- **Node.js** 18+ 
- **PostgreSQL** 12+
- **npm** ou **yarn**

## 🔧 Configuração do Backend

### 1. Instalar dependências
```bash
cd backend
npm install
```

### 2. Configurar banco de dados
Crie um banco PostgreSQL e configure a URL no arquivo `.env`:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/hotel_pms?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-refresh-secret-key"
PORT=3002
NODE_ENV=development
FRONTEND_URL="http://localhost:3000"
```

### 3. Executar migrações e seed
```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 4. Iniciar o servidor backend
```bash
npm run dev
```

O backend estará rodando em: `http://localhost:3002`

## 🎨 Configuração do Frontend

### 1. Instalar dependências
```bash
cd frontend
npm install
```

### 2. Configurar variáveis de ambiente
Crie um arquivo `.env.local` no diretório frontend:

```env
NEXT_PUBLIC_API_URL=http://localhost:3002
```

### 3. Iniciar o servidor frontend
```bash
npm run dev
```

O frontend estará rodando em: `http://localhost:3000`

## 🔐 Credenciais de Teste

Após executar o seed, você pode fazer login com:

### Admin
- **Email:** `admin@demohotel.com.br`
- **Senha:** `admin123`

### Gerente
- **Email:** `gerente@demohotel.com.br`
- **Senha:** `gerente123`

### Recepcionista
- **Email:** `recepcao@demohotel.com.br`
- **Senha:** `recep123`

## 📊 Funcionalidades Disponíveis

### ✅ **Módulos Implementados**

1. **Dashboard**
   - Estatísticas em tempo real
   - Gráficos de ocupação
   - Métricas de receita
   - Status dos quartos

2. **Gestão de Quartos**
   - Criar, editar e excluir quartos
   - Categorias (Standard, Superior, Suíte, Chalé)
   - Status (Disponível, Ocupado, Limpeza, Bloqueado)
   - Comodidades e descrições

3. **Gestão de Hóspedes**
   - Cadastro completo de hóspedes
   - Documentos (CPF, RG, Passaporte)
   - Endereço e contatos
   - Empresas corporativas
   - Preferências e observações

4. **Gestão de Reservas**
   - Listagem com filtros avançados
   - Check-in e check-out
   - Status da reserva
   - Informações de ocupação
   - Cancelamento de reservas

5. **Sistema de Folio (Faturamento)**
   - Visualização de contas dos hóspedes
   - Cobranças e pagamentos
   - Saldo em tempo real
   - Histórico de transações

6. **Sessões de Caixa**
   - Abertura e fechamento de caixa
   - Controle por funcionário
   - Reconciliação de valores
   - Histórico de sessões

## 🧪 Testes

### Backend
```bash
cd backend
npm test                # Executar todos os testes
npm run test:coverage   # Executar com cobertura
npm run test:watch      # Executar em modo watch
```

### Documentação da API
Acesse: `http://localhost:3002/api-docs/`

## 🔍 Estrutura do Projeto

```
PMS/
├── backend/                 # API Node.js + TypeScript
│   ├── src/
│   │   ├── controllers/     # Controladores da API
│   │   ├── services/        # Lógica de negócio
│   │   ├── routes/          # Rotas da API
│   │   ├── middleware/      # Middlewares
│   │   └── utils/           # Utilitários
│   ├── prisma/              # Schema e migrações
│   ├── tests/               # Testes automatizados
│   └── seeds/               # Dados de exemplo
│
├── frontend/                # App Next.js + React
│   ├── src/
│   │   ├── app/             # Páginas (App Router)
│   │   ├── components/      # Componentes React
│   │   ├── contexts/        # Contextos (Auth, etc)
│   │   └── lib/             # Utilitários e API client
│   └── public/              # Arquivos estáticos
│
└── docs/                    # Documentação
```

## 🚀 Próximos Passos

1. **Explorar o Dashboard**
   - Acesse `http://localhost:3000`
   - Faça login com as credenciais de teste
   - Navegue pelos módulos disponíveis

2. **Testar Funcionalidades**
   - Crie novos quartos
   - Cadastre hóspedes
   - Faça reservas
   - Teste o sistema de folio

3. **Verificar a API**
   - Acesse a documentação em `http://localhost:3002/api-docs/`
   - Teste os endpoints interativamente

## 🆘 Solução de Problemas

### Erro de Conexão com Banco
- Verifique se o PostgreSQL está rodando
- Confirme as credenciais no arquivo `.env`
- Execute `npm run db:migrate` novamente

### Erro de CORS
- Verifique se `FRONTEND_URL` está configurado corretamente no backend
- Confirme se `NEXT_PUBLIC_API_URL` aponta para o backend

### Erro de Autenticação
- Verifique se `JWT_SECRET` está configurado
- Limpe o localStorage do navegador
- Tente fazer login novamente

## 📞 Suporte

Para dúvidas ou problemas:
1. Verifique os logs do console (F12 no navegador)
2. Consulte a documentação da API
3. Execute os testes para verificar a integridade do sistema

---

**Hotel PMS** - Sistema Completo de Gerenciamento Hoteleiro 🏨✨