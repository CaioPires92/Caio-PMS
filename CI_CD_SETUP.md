# Hotel PMS CI/CD Configuration 🚀

This document outlines the Continuous Integration and Continuous Deployment setup for the Hotel Property Management System.

## 🏗️ CI/CD Pipeline Overview

### Pipeline Stages
1. **Code Quality** - Linting, formatting, type checking
2. **Testing** - Unit tests, integration tests, coverage
3. **Security** - Dependency scanning, security audits
4. **Build** - TypeScript compilation, asset optimization
5. **Documentation** - API docs validation, README updates
6. **Deployment** - Staging and production deployment

## 📋 GitHub Actions Workflow

### Main Workflow (.github/workflows/ci.yml)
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
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        cache-dependency-path: backend/package-lock.json
    
    - name: Install dependencies
      working-directory: ./backend
      run: npm ci
    
    - name: Setup test environment
      working-directory: ./backend
      run: |
        cp .env.example .env.test
        echo \"DATABASE_URL=postgresql://postgres:postgres@localhost:5432/hotel_pms_test\" >> .env.test
        echo \"NODE_ENV=test\" >> .env.test
        echo \"JWT_SECRET=test-secret\" >> .env.test
        echo \"JWT_REFRESH_SECRET=test-refresh-secret\" >> .env.test
    
    - name: Run database migrations
      working-directory: ./backend
      run: |
        npx prisma generate
        npx prisma migrate deploy
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/hotel_pms_test
    
    - name: Run linting
      working-directory: ./backend
      run: npm run lint
    
    - name: Run type checking
      working-directory: ./backend
      run: npm run type-check
    
    - name: Run tests
      working-directory: ./backend
      run: npm run test:coverage
      env:
        DATABASE_URL: postgresql://postgres:postgres@localhost:5432/hotel_pms_test
        NODE_ENV: test
    
    - name: Upload coverage reports
      uses: codecov/codecov-action@v3
      with:
        file: ./backend/coverage/lcov.info
        flags: backend
        name: backend-coverage
    
    - name: Validate API documentation
      working-directory: ./backend
      run: |
        npm start &
        sleep 10
        curl -f http://localhost:3002/api-docs/swagger.json
        kill %1

  security:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Run security audit
      working-directory: ./backend
      run: npm audit --audit-level high
    
    - name: Run dependency check
      uses: snyk/actions/node@master
      env:
        SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
      with:
        args: --file=backend/package.json

  build:
    runs-on: ubuntu-latest
    needs: [test, security]
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
        cache-dependency-path: backend/package-lock.json
    
    - name: Install dependencies
      working-directory: ./backend
      run: npm ci
    
    - name: Build application
      working-directory: ./backend
      run: npm run build
    
    - name: Archive build artifacts
      uses: actions/upload-artifact@v3
      with:
        name: build-files
        path: backend/dist/

  deploy-staging:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/develop'
    environment: staging
    steps:
    - name: Deploy to staging
      run: echo \"Deploy to staging environment\"
      # Add actual deployment steps here

  deploy-production:
    runs-on: ubuntu-latest
    needs: build
    if: github.ref == 'refs/heads/main'
    environment: production
    steps:
    - name: Deploy to production
      run: echo \"Deploy to production environment\"
      # Add actual deployment steps here
```

## 🛠️ Local Development Scripts

### Package.json Scripts Enhancement
```json
{
  \"scripts\": {
    \"dev\": \"nodemon src/app.ts\",
    \"build\": \"tsc\",
    \"start\": \"node dist/app.js\",
    \"test\": \"jest\",
    \"test:watch\": \"jest --watch\",
    \"test:coverage\": \"jest --coverage\",
    \"test:ci\": \"jest --ci --coverage --watchAll=false\",
    \"lint\": \"eslint src/**/*.ts\",
    \"lint:fix\": \"eslint src/**/*.ts --fix\",
    \"format\": \"prettier --write src/**/*.ts\",
    \"type-check\": \"tsc --noEmit\",
    \"pre-commit\": \"npm run lint && npm run type-check && npm run test:ci\",
    \"prepare\": \"husky install\",
    \"db:generate\": \"prisma generate\",
    \"db:migrate\": \"prisma migrate dev\",
    \"db:seed\": \"ts-node seeds/seed.ts\",
    \"db:reset\": \"prisma migrate reset --force\",
    \"docs:serve\": \"npm start & sleep 5 && open http://localhost:3002/api-docs/\"
  }
}
```

## 🔧 Quality Gates

### Minimum Requirements
- **Test Coverage**: ≥ 80%
- **Code Quality**: No ESLint errors
- **Type Safety**: No TypeScript errors
- **Security**: No high/critical vulnerabilities
- **Documentation**: API docs accessible and valid

### Branch Protection Rules
```yaml
# .github/branch-protection.yml
protection_rules:
  main:
    required_status_checks:
      strict: true
      contexts:
        - \"test\"
        - \"security\"
        - \"build\"
    enforce_admins: false
    required_pull_request_reviews:
      required_approving_review_count: 2
      dismiss_stale_reviews: true
      require_code_owner_reviews: true
    restrictions: null
```

## 🐳 Docker Configuration

### Dockerfile
```dockerfile
# Multi-stage build for production
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

# Production image
FROM node:18-alpine AS production

WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./

EXPOSE 3002

USER node

CMD [\"npm\", \"start\"]
```

### Docker Compose for Development
```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - \"3002:3002\"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://postgres:password@db:5432/hotel_pms
    depends_on:
      - db
    volumes:
      - ./src:/app/src
      - ./tests:/app/tests

  db:
    image: postgres:14
    environment:
      POSTGRES_DB: hotel_pms
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - \"5432:5432\"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  test-db:
    image: postgres:14
    environment:
      POSTGRES_DB: hotel_pms_test
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - \"5433:5432\"

volumes:
  postgres_data:
```

## 📊 Monitoring and Observability

### Health Checks
```typescript
// src/middleware/health.middleware.ts
export const healthCheck = async (req: Request, res: Response) => {
  const health = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version,
    environment: process.env.NODE_ENV,
    database: 'connected', // Add actual DB health check
    memory: process.memoryUsage(),
    uptime: process.uptime()
  };
  
  res.status(200).json(health);
};
```

### Logging Configuration
```typescript
// src/utils/logger.ts
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

export default logger;
```

## 🚀 Deployment Strategies

### Blue-Green Deployment
```yaml
# deployment/blue-green.yml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: hotel-pms-blue
spec:
  replicas: 3
  selector:
    matchLabels:
      app: hotel-pms
      version: blue
  template:
    metadata:
      labels:
        app: hotel-pms
        version: blue
    spec:
      containers:
      - name: hotel-pms
        image: hotel-pms:latest
        ports:
        - containerPort: 3002
        env:
        - name: NODE_ENV
          value: \"production\"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
```

### Rolling Updates
```yaml
# deployment/rolling-update.yml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: hotel-pms
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1
      maxSurge: 1
  selector:
    matchLabels:
      app: hotel-pms
  template:
    metadata:
      labels:
        app: hotel-pms
    spec:
      containers:
      - name: hotel-pms
        image: hotel-pms:{{.Values.image.tag}}
        ports:
        - containerPort: 3002
        livenessProbe:
          httpGet:
            path: /health
            port: 3002
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 3002
          initialDelaySeconds: 5
          periodSeconds: 5
```

## 🔒 Security Considerations

### Environment Variables
```bash
# Production environment variables
NODE_ENV=production
PORT=3002
DATABASE_URL=\"postgresql://...\"
JWT_SECRET=\"secure-random-string\"
JWT_REFRESH_SECRET=\"another-secure-random-string\"
FRONTEND_URL=\"https://hotel-pms.com\"
LOG_LEVEL=warn
```

### Security Headers
```typescript
// Additional security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: [\"'self'\"],
      styleSrc: [\"'self'\", \"'unsafe-inline'\"],
      scriptSrc: [\"'self'\"],
      imgSrc: [\"'self'\", \"data:\", \"https:\"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

## 📈 Performance Monitoring

### Metrics Collection
```typescript
// src/middleware/metrics.middleware.ts
import promClient from 'prom-client';

const httpRequestDuration = new promClient.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5]
});

export const metricsMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    httpRequestDuration
      .labels(req.method, req.route?.path || req.path, res.statusCode.toString())
      .observe(duration);
  });
  
  next();
};
```

## 🎯 Checklist for Production

### Pre-deployment
- [ ] All tests passing
- [ ] Security audit clean
- [ ] Performance benchmarks met
- [ ] Documentation updated
- [ ] Environment variables configured
- [ ] Database migrations tested
- [ ] Backup strategy in place

### Post-deployment
- [ ] Health checks responding
- [ ] Logs flowing correctly
- [ ] Metrics being collected
- [ ] API documentation accessible
- [ ] Performance monitoring active
- [ ] Alerts configured

---

**Hotel PMS CI/CD Pipeline** - Ensuring Quality and Reliability 🏨🚀", "original_text": "", "replace_all": false}]