#!/bin/bash

# ReGenAI GitHub Setup Script
# Pushes code to your existing GitHub repository

echo "🚀 Setting up ReGenAI for GitHub deployment"
echo "=========================================="
echo

# Check if we're in the right directory
if [ ! -f "server.js" ]; then
    echo "❌ Please run this script from the ReGenAI root directory"
    exit 1
fi

echo "📁 Current directory: $(pwd)"
echo

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing Git repository..."
    git init
else
    echo "📦 Git repository already initialized"
fi

# Check if remote already exists
if git remote get-url origin > /dev/null 2>&1; then
    CURRENT_URL=$(git remote get-url origin)
    echo "🔗 Current remote URL: $CURRENT_URL"
    echo
    read -p "Do you want to update the remote URL? (y/n): " UPDATE_REMOTE
    if [ "$UPDATE_REMOTE" = "y" ]; then
        echo "🔄 Updating remote URL..."
        git remote set-url origin https://github.com/annaimjamhari/regenai.git
    fi
else
    echo "🔗 Adding remote repository..."
    git remote add origin https://github.com/annaimjamhari/regenai.git
fi

echo "📝 Adding all files to Git..."
git add .

echo "📝 Checking for existing commits..."
if git rev-parse HEAD > /dev/null 2>&1; then
    echo "📊 Current commit history:"
    git log --oneline -5
    echo
    read -p "Do you want to create a new commit? (y/n): " NEW_COMMIT
    if [ "$NEW_COMMIT" = "y" ]; then
        read -p "Enter commit message: " COMMIT_MSG
        git commit -m "$COMMIT_MSG"
    fi
else
    echo "📝 Creating initial commit..."
    read -p "Enter commit message (default: "Initial ReGenAI deployment"): " COMMIT_MSG
    if [ -z "$COMMIT_MSG" ]; then
        COMMIT_MSG="Initial ReGenAI deployment"
    fi
    git commit -m "$COMMIT_MSG"
fi

echo "🚀 Pushing to GitHub..."
echo "This will push to: https://github.com/annaimjamhari/regenai"
echo
read -p "Are you sure you want to push? (y/n): " CONFIRM

if [ "$CONFIRM" = "y" ]; then
    echo "📤 Pushing to GitHub..."
    git push -u origin main
    echo "✅ Successfully pushed to GitHub!"
    echo
    echo "🔗 Repository URL: https://github.com/annaimjamhari/regenai"
    echo "🌐 Your code is now ready for Railway deployment!"
else
    echo "❌ Push cancelled"
fi

echo
echo "🎯 Next steps:"
echo "1. Go to https://railway.app"
echo "2. Create account/sign in"
echo "3. Deploy from your GitHub repository"
echo "4. Follow the Railway deployment guide"
echo
echo "📖 Railway deployment guide: RAILWAY_STEP_BY_STEP_GUIDE.md"