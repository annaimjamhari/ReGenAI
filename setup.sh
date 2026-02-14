#!/bin/bash

# ReGenAI Setup Script
# This script helps set up the ReGenAI application

echo "🚀 ReGenAI Setup Script"
echo "======================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install PostgreSQL first."
    exit 1
fi

# Create database
echo "📦 Creating database..."
read -p "Enter PostgreSQL username (default: postgres): " db_user
db_user=${db_user:-postgres}
read -p "Enter PostgreSQL password: " -s db_password
echo
read -p "Enter database name (default: regenai_db): " db_name
db_name=${db_name:-regenai_db}

# Create database
PGPASSWORD=$db_password psql -U $db_user -h localhost -c "CREATE DATABASE $db_name;" 2>/dev/null || {
    echo "⚠️  Database might already exist or connection failed"
}

# Install backend dependencies
echo "📥 Installing backend dependencies..."
npm install

# Create .env file
echo "⚙️  Creating environment configuration..."
cat > .env << EOF
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=$db_name
DB_USER=$db_user
DB_PASSWORD=$db_password

# JWT Configuration
JWT_SECRET=$(openssl rand -base64 32)
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=3000
NODE_ENV=development

# KirimChat Configuration
KIRIMCHAT_API_URL=https://api.kirimchat.com
KIRIMCHAT_API_KEY=your_kirimchat_api_key_here

# Security Configuration
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Super Admin Configuration
SUPERADMIN_USERNAME=superadmin
SUPERADMIN_EMAIL=superadmin@regenai.com
EOF

echo "✅ Environment file created!"

# Run database migrations
echo "🗄️  Running database migrations..."
npx sequelize-cli db:migrate

# Install frontend dependencies
echo "🎨 Installing frontend dependencies..."
cd frontend
npm install
cd ..

echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Update the .env file with your KirimChat API key"
echo "2. Start the backend server: npm run dev"
echo "3. Start the frontend server: cd frontend && npm start"
echo ""
echo "Default login credentials:"
echo "Username: superadmin"
echo "Password: AKJASH@#2!32"
echo ""
echo "🚀 Happy coding!"