#!/bin/bash

# Create .env file for Docker
cat > .env << 'EOF'
# Database
DB_HOST=postgres
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=appointment_reminder

# Redis
REDIS_HOST=redis
REDIS_PORT=6379

# JWT
JWT_SECRET=appointment-reminder-secret-key-2025
JWT_EXPIRES_IN=24h

# App
PORT=3000
NODE_ENV=development
EOF

echo "✅ .env file created successfully!"

# Create .env.development file for local development
cat > .env.development << 'EOF'
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=appointment_reminder

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=appointment-reminder-secret-key-2025
JWT_EXPIRES_IN=24h

# App
PORT=3000
NODE_ENV=development
EOF

echo "✅ .env.development file created successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Run: docker-compose up --build"
echo "2. Open: http://localhost:3000/api (Swagger)"
echo "3. Open: http://localhost:3000/queues (Bull Board)"
echo ""
echo "Happy coding! 🚀"

