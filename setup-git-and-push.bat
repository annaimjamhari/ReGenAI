@echo off
echo 🚀 Setting up Git Configuration for ReGenAI
echo ===========================================
echo.

:: Configure Git user
echo 📧 Setting up Git user configuration...

:: Get user input
set /p GIT_NAME=Enter your GitHub username: 
set /p GIT_EMAIL=Enter your GitHub email: 

:: Configure Git
git config user.name "%GIT_NAME%"
git config user.email "%GIT_EMAIL%"

echo ✅ Git configuration set!
echo Name: %GIT_NAME%
echo Email: %GIT_EMAIL%
echo.

:: Now commit and push
echo 📦 Committing files...
git commit -m "Initial ReGenAI deployment with Railway configuration"

if %errorlevel% neq 0 (
    echo ❌ Commit failed
    pause
    exit /b 1
)

echo ✅ Files committed successfully!
echo.

:: Push to GitHub
echo 📤 Pushing to GitHub repository: https://github.com/annaimjamhari/regenai
echo.
echo ⚠️  This will push all your ReGenAI code to GitHub
echo.

choice /C YN /M "Do you want to push to GitHub?"
if %errorlevel% equ 2 (
    echo ❌ Push cancelled
    pause
    exit /b 1
)

echo 🚀 Pushing to GitHub...
git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo 🎉 SUCCESS! Code pushed to GitHub!
    echo.
    echo 🔗 Repository URL: https://github.com/annaimjamhari/regenai
    echo 🌐 Your code is now ready for Railway deployment!
    echo.
    echo 🎯 Next steps:
    echo 1. Go to https://railway.app
    echo 2. Sign up with GitHub
    echo 3. Deploy from your GitHub repository
    echo 4. Follow the Railway deployment guide
    echo.
    echo 📖 Railway deployment guide: RAILWAY_STEP_BY_STEP_GUIDE.md
) else (
    echo ❌ Push failed!
    echo.
    echo 🔧 Troubleshooting:
    echo - Check your internet connection
    echo - Verify GitHub credentials
    echo - Check repository permissions
    echo.
    echo Try running: git push -u origin main
)

pause