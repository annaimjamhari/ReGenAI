@echo off
echo 🚀 ReGenAI Prerequisites Installer (Windows)
echo ========================================
echo.

:: Check if running as administrator
net session >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Please run this script as Administrator
    echo Right-click on this file and select "Run as administrator"
    pause
    exit /b 1
)

echo 📦 Installing Prerequisites for ReGenAI...
echo.

:: Create installation directory
set INSTALL_DIR=C:\ReGenAI-Tools
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"
cd /d "%INSTALL_DIR%"

echo 1️⃣  Downloading Node.js...
powershell -Command "Invoke-WebRequest -Uri 'https://nodejs.org/dist/v18.17.1/node-v18.17.1-x64.msi' -OutFile 'nodejs.msi'"
echo ✅ Node.js downloaded

echo 2️⃣  Installing Node.js...
start /wait msiexec /i nodejs.msi /quiet
echo ✅ Node.js installed

echo 3️⃣  Downloading PostgreSQL...
powershell -Command "Invoke-WebRequest -Uri 'https://get.enterprisedb.com/postgresql/postgresql-15.4-1-windows-x64.exe' -OutFile 'postgresql.exe'"
echo ✅ PostgreSQL downloaded

echo 4️⃣  Installing PostgreSQL...
start /wait postgresql.exe --mode unattended --superpassword admin123 --servicename PostgreSQL
echo ✅ PostgreSQL installed

echo 5️⃣  Downloading Git...
powershell -Command "Invoke-WebRequest -Uri 'https://github.com/git-for-windows/git/releases/download/v2.42.0.windows.2/Git-2.42.0.2-64-bit.exe' -OutFile 'git.exe'"
echo ✅ Git downloaded

echo 6️⃣  Installing Git...
start /wait git.exe /VERYSILENT /NORESTART
echo ✅ Git installed

echo.
echo 🎉 Prerequisites installed successfully!
echo.
echo ⚠️  IMPORTANT NOTES:
echo - PostgreSQL password is: admin123
echo - Please change this password after installation
echo - PostgreSQL service name: PostgreSQL
echo.
echo 🔄 Next steps:
echo 1. Restart your computer
echo 2. Verify installations:
echo    - Open Command Prompt
echo    - Run: node --version
echo    - Run: psql --version
echo    - Run: git --version
echo 3. Navigate to your ReGenAI project
echo 4. Run the setup script
echo.
pause