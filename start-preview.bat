@echo off
echo 🏨 Hotel PMS - Iniciando Prévia do Sistema
echo.

echo 🔧 Parando processos existentes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak > nul

echo 🚀 Iniciando backend mock na porta 3005...
cd backend
start "Backend Mock" cmd /k "node mock-server.js"

echo ⏳ Aguardando backend inicializar...
timeout /t 3 /nobreak > nul

echo 🎨 Iniciando frontend na porta 3000...
cd ../frontend
start "Frontend" cmd /k "npm run dev"

echo.
echo ✅ Sistema iniciado!
echo.
echo 🌐 Acesse: http://localhost:3000
echo 📡 API Mock: http://localhost:3005
echo.
echo 🔐 Credenciais para teste:
echo    📧 admin@demohotel.com.br
echo    🔑 admin123
echo.
echo    📧 recepcao@demohotel.com.br  
echo    🔑 recep123
echo.
echo ⚠️  Aguarde alguns segundos para tudo carregar!
pause