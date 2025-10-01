@echo off
REM Create .env file for Docker

(
echo # Database
echo DB_HOST=postgres
echo DB_PORT=5432
echo DB_USERNAME=postgres
echo DB_PASSWORD=postgres
echo DB_DATABASE=appointment_reminder
echo.
echo # Redis
echo REDIS_HOST=redis
echo REDIS_PORT=6379
echo.
echo # JWT
echo JWT_SECRET=appointment-reminder-secret-key-2025
echo JWT_EXPIRES_IN=24h
echo.
echo # App
echo PORT=3000
echo NODE_ENV=development
) > .env

echo ✅ .env file created successfully!

REM Create .env.development file for local development

(
echo # Database
echo DB_HOST=localhost
echo DB_PORT=5432
echo DB_USERNAME=postgres
echo DB_PASSWORD=postgres
echo DB_DATABASE=appointment_reminder
echo.
echo # Redis
echo REDIS_HOST=localhost
echo REDIS_PORT=6379
echo.
echo # JWT
echo JWT_SECRET=appointment-reminder-secret-key-2025
echo JWT_EXPIRES_IN=24h
echo.
echo # App
echo PORT=3000
echo NODE_ENV=development
) > .env.development

echo ✅ .env.development file created successfully!
echo.
echo 📋 Next steps:
echo 1. Run: docker-compose up --build
echo 2. Open: http://localhost:3000/api (Swagger)
echo 3. Open: http://localhost:3000/queues (Bull Board)
echo.
echo Happy coding! 🚀
pause

