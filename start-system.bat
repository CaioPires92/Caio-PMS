@echo off
echo 🏨 Hotel PMS - Sistema de Gerenciamento Hoteleiro
echo.

echo 📦 Iniciando banco de dados PostgreSQL...
docker-compose up -d

echo ⏳ Aguardando banco de dados inicializar...
timeout /t 10 /nobreak > nul

echo 🔧 Configurando banco de dados...
cd backend
call npx prisma generate
call npx prisma db push
call npx prisma db seed

echo 🚀 Iniciando backend...
start "Backend API" cmd /k "npm run dev"

echo ⏳ Aguardando backend inicializar...
timeout /t 5 /nobreak > nul

echo 🎨 Iniciando frontend...
cd ../frontend
start "Frontend App" cmd /k "npm run dev"

echo.
echo ✅ Sistema iniciado com sucesso!
echo.
echo 🌐 Frontend: http://localhost:3000
echo 📡 Backend API: http://localhost:3002
echo 📖 Documentação: http://localhost:3002/api-docs
echo.
echo 🔐 Credenciais de teste:
echo    Admin: admin@demohotel.com.br / admin123
echo    Recepcionista: recepcao@demohotel.com.br / recep123
echo.
pause