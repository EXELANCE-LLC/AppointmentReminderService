@echo off
echo 🚀 Starting Appointment Reminder Service...
echo.

REM Check if .env file exists
if not exist .env (
    echo 📝 .env file not found. Creating it...
    call create-env.bat
    echo.
)

echo 🐳 Starting Docker containers...
docker-compose up --build

echo.
echo ✅ Application started successfully!
echo.
echo 📚 Access points:
echo    - Swagger API: http://localhost:3000/api
echo    - Bull Board: http://localhost:3000/queues
echo    - API Base: http://localhost:3000
echo.
pause

