@echo off
echo 🚀 ReGenAI Setup Script (Windows)
echo ======================

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    exit /b 1
)

:: Check if PostgreSQL is installed
psql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ PostgreSQL is not installed. Please install PostgreSQL first.
    exit /b 1
)

:: Create database
echo 📦 Creating database...
set /p db_user="Enter PostgreSQL username (default: postgres): "
if "%db_user%"=="" set db_user=postgres
set /p db_name="Enter database name (default: regenai_db): "
if "%db_name%"=="" set db_name=regenai_db

:: Create database (you'll need to enter password manually)
echo Please enter your PostgreSQL password when prompted...
createdb -U %db_user% %db_name% 2>nul || (
    echo ⚠️  Database might already exist or connection failed
)

:: Install backend dependencies
echo 📥 Installing backend dependencies...
npm install

:: Create .env file
echo ⚙️  Creating environment configuration...
set "jwt_secret="
for /f "delims=" %%i in ('openssl rand -base64 32 2^>nul') do set "jwt_secret=%%i"
if "%jwt_secret%"=="" set "jwt_secret=your-super-secret-jwt-key-change-this-in-production"

(
echo # Database Configuration
echo DB_HOST=localhost
echo DB_PORT=5432
echo DB_NAME=%db_name%
echo DB_USER=%db_user%
echo DB_PASSWORD=your_postgres_password_here
echo.
echo # JWT Configuration
echo JWT_SECRET=%jwt_secret%
echo JWT_EXPIRES_IN=24h
echo.
echo # Server Configuration
echo PORT=3000
echo NODE_ENV=development
echo.
echo # KirimChat Configuration
echo KIRIMCHAT_API_URL=https://api.kirimchat.com
echo KIRIMCHAT_API_KEY=your_kirimchat_api_key_here
echo.
echo # Security Configuration
echo BCRYPT_ROUNDS=12
echo RATE_LIMIT_WINDOW_MS=900000
echo RATE_LIMIT_MAX_REQUESTS=100
echo.
echo # Super Admin Configuration
echo SUPERADMIN_USERNAME=superadmin
echo SUPERADMIN_EMAIL=superadmin@regenai.com
) > .env

echo ✅ Environment file created!

:: Run database migrations
echo 🗄️  Running database migrations...
npx sequelize-cli db:migrate

:: Install frontend dependencies
echo 🎨 Installing frontend dependencies...
cd frontend
npm install
cd ..

echo.
echo 🎉 Setup completed successfully!
echo.
echo Next steps:
echo 1. Update the .env file with your PostgreSQL password and KirimChat API key
echo 2. Start the backend server: npm run dev
echo 3. Start the frontend server: cd frontend ^&^& npm start
echo.
echo Default login credentials:
echo Username: superadmin
echo Password: AKJASH@#2!32
echo.
echo 🚀 Happy coding!
pause