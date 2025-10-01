#!/bin/bash

echo "🚀 Starting Appointment Reminder Service..."
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📝 .env file not found. Creating it..."
    ./create-env.sh
    echo ""
fi

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop first."
    exit 1
fi

echo "🐳 Starting Docker containers..."
docker-compose up --build

echo ""
echo "✅ Application started successfully!"
echo ""
echo "📚 Access points:"
echo "   - Swagger API: http://localhost:3000/api"
echo "   - Bull Board: http://localhost:3000/queues"
echo "   - API Base: http://localhost:3000"
echo ""

