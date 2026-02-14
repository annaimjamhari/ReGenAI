@echo off
echo 🚀 Setting up ReGenAI for GitHub deployment
echo ===========================================
echo.

:: Check if we're in the right directory
if not exist "server.js" (
    echo ❌ Please run this script from the ReGenAI root directory
    pause
    exit /b 1
)

echo 📁 Current directory: %cd%
echo.

:: Check if git is initialized
if not exist ".git" (
    echo 📦 Initializing Git repository...
    git init
) else (
    echo 📦 Git repository already initialized
)

:: Check if remote already exists
git remote get-url origin >nul 2>&1
if %errorlevel% equ 0 (
    echo 🔗 Current remote URL:
    git remote get-url origin
    echo.
    set /p UPDATE_REMOTE=Do you want to update the remote URL? (y/n): 
    if /i "%UPDATE_REMOTE%"=="y" (
        echo 🔄 Updating remote URL...
        git remote set-url origin https://github.com/annaimjamhari/regenai.git
    )
) else (
    echo 🔗 Adding remote repository...
    git remote add origin https://github.com/annaimjamhari/regenai.git
)

echo 📝 Adding all files to Git...
git add .

echo 📝 Checking for existing commits...
git rev-parse HEAD >nul 2>&1
if %errorlevel% equ 0 (
    echo 📊 Current commit history:
    git log --oneline -5
    echo.
    set /p NEW_COMMIT=Do you want to create a new commit? (y/n): 
    if /i "%NEW_COMMIT%"=="y" (
        set /p COMMIT_MSG=Enter commit message: 
        git commit -m "%COMMIT_MSG%"
    )
) else (
    echo 📝 Creating initial commit...
    set /p COMMIT_MSG=Enter commit message (default: "Initial ReGenAI deployment"): 
    if "%COMMIT_MSG%"=="" (
        set COMMIT_MSG=Initial ReGenAI deployment
    )
    git commit -m "%COMMIT_MSG%"
)

echo 🚀 Pushing to GitHub...
echo This will push to: https://github.com/annaimjamhari/regenai
echo.
set /p CONFIRM=Are you sure you want to push? (y/n): 

if /i "%CONFIRM%"=="y" (
    echo 📤 Pushing to GitHub...
    git push -u origin main
    echo ✅ Successfully pushed to GitHub!
    echo.
    echo 🔗 Repository URL: https://github.com/annaimjamhari/regenai
    echo 🌐 Your code is now ready for Railway deployment!
) else (
    echo ❌ Push cancelled
)

echo.
echo 🎯 Next steps:
echo 1. Go to https://railway.app
echo 2. Create account/sign in
echo 3. Deploy from your GitHub repository
echo 4. Follow the Railway deployment guide
echo.
echo 📖 Railway deployment guide: RAILWAY_STEP_BY_STEP_GUIDE.md
pause