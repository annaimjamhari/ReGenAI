# 🚂 ReGenAI Railway Deployment - Step by Step Guide

## 🎯 Quick Overview
This guide will help you deploy ReGenAI to Railway.app in under 10 minutes!

**What you'll get:**
- ✅ Live ReGenAI web application
- ✅ PostgreSQL database
- ✅ Custom domain (optional)
- ✅ SSL certificate
- ✅ Admin panel access
- ✅ KirimChat integration ready

---

## 📋 Prerequisites
- GitHub account
- Basic Git knowledge
- KirimChat API key (optional, for full functionality)

---

## 🚀 Step 1: Prepare Your Code

### 1.1 Create GitHub Repository
1. Go to https://github.com/new
2. Create new repository named "ReGenAI"
3. **Don't initialize with README** (we'll push existing code)

### 1.2 Initialize Git (if not done)
```bash
# Navigate to your ReGenAI project
cd "C:\Users\Admin\Documents\Trae AI\ReGenAI"

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial ReGenAI deployment"

# Add remote repository
git remote add origin https://github.com/YOUR_USERNAME/ReGenAI.git

# Push to GitHub
git push -u origin main
```

### 1.3 Run Setup Script
```bash
# Windows (PowerShell)
.\deploy-to-railway.bat

# Linux/Mac
chmod +x deploy-to-railway.sh
./deploy-to-railway.sh
```

---

## 🚀 Step 2: Create Railway Account

### 2.1 Sign Up
1. Visit https://railway.app
2. Click "Start a New Project"
3. Sign up with GitHub (recommended)

### 2.2 Verify Email
Check your email and verify your Railway account

---

## 🚀 Step 3: Deploy Backend

### 3.1 Create New Project
1. Click "New Project" in Railway dashboard
2. Select "Deploy from GitHub repo"
3. Choose your "ReGenAI" repository
4. Railway will automatically detect Node.js

### 3.2 Add PostgreSQL Database
1. Click "New" → "Database"
2. Select "PostgreSQL"
3. Railway creates database automatically
4. Note the connection details (we'll need them)

### 3.3 Configure Environment Variables
1. Go to your project → "Variables" tab
2. Add these variables:

```
NODE_ENV=production
JWT_SECRET=your-super-secret-jwt-key-here
WEBHOOK_BASE_URL=https://your-app.railway.app
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3.4 Deploy
Railway automatically deploys when you push to GitHub!

**Check deployment:**
- Monitor "Deploys" tab
- View logs in "Logs" tab
- Wait for "✅ Deployed" status

---

## 🚀 Step 4: Database Setup

### 4.1 Run Migrations
1. Go to Railway project → "Console"
2. Run:
```bash
npx sequelize-cli db:migrate
```

### 4.2 Verify Database
Check logs for "Database connection established successfully"

---

## 🚀 Step 5: Get Your Railway URL

### 5.1 Find Your URL
1. Go to project "Settings" → "Domains"
2. Your URL will be: `https://your-project-name.railway.app`
3. This is your `WEBHOOK_BASE_URL`

### 5.2 Update Environment Variables
Update `WEBHOOK_BASE_URL` in Railway Variables tab with your actual URL

---

## 🚀 Step 6: Test Your Deployment

### 6.1 Test Health Endpoint
Open browser: `https://your-app.railway.app/api/health`
Should return: `{"status":"OK",...}`

### 6.2 Test Admin Access
Go to: `https://your-app.railway.app/admin`
Login with: `superadmin` / `AKJASH@#2!32`

---

## 🚀 Step 7: Deploy Frontend (Options)

### Option A: Deploy Frontend Separately (Recommended)
1. Create new Railway project for frontend
2. Use static site deployment
3. Set API URL in frontend config

### Option B: Serve Frontend from Backend
Update Railway to serve static files (advanced)

---

## 🚀 Step 8: KirimChat Integration

### 8.1 Generate Webhook URL
1. Login to your deployed app
2. Go to Admin Panel → Users
3. Click webhook icon next to your user
4. Generate webhook URL
5. Copy the URL

### 8.2 Configure KirimChat
1. Login to KirimChat dashboard
2. Go to Webhook settings
3. Add your Railway webhook URL
4. Test webhook delivery

### 8.3 Add KirimChat Bearer Token
1. Get your KirimChat API key
2. In admin panel, edit your user
3. Add bearer token (e.g., `kc_live_xxxxx`)
4. Save changes

---

## 🚀 Step 9: Custom Domain (Optional)

### 9.1 Add Custom Domain
1. Railway → Settings → Domains
2. Click "Add Custom Domain"
3. Enter your domain (e.g., `regenai.yourdomain.com`)

### 9.2 Configure DNS
Add these DNS records:
```
Type: CNAME
Name: regenai
Value: your-app.railway.app
```

### 9.3 Update Environment Variables
Update `WEBHOOK_BASE_URL` with your custom domain

---

## 🚀 Step 10: Monitoring & Maintenance

### 10.1 Monitor Logs
- Railway dashboard → "Logs" tab
- Check for errors or warnings
- Monitor performance metrics

### 10.2 Set Up Alerts
- Configure uptime monitoring
- Set up email notifications
- Monitor database usage

### 10.3 Regular Updates
- Keep dependencies updated
- Monitor security advisories
- Backup database regularly

---

## 🎯 Your Application URLs

**Backend API:** `https://your-app.railway.app`
**Admin Panel:** `https://your-app.railway.app/admin`
**Webhook Endpoint:** `https://your-app.railway.app/api/webhooks/kirimchat/{userId}/{secret}`

**Default Login:**
- Username: `superadmin`
- Password: `AKJASH@#2!32`

---

## 🔧 Troubleshooting

### Common Issues:

#### 1. Deployment Fails
- Check Railway logs
- Verify environment variables
- Ensure database is connected

#### 2. Database Connection Error
- Verify PostgreSQL is running
- Check connection strings
- Run migrations manually

#### 3. CORS Issues
- Update `WEBHOOK_BASE_URL` correctly
- Check frontend API calls
- Verify CORS configuration

#### 4. Webhook Not Working
- Check webhook URL format
- Verify KirimChat configuration
- Test webhook manually

---

## 📞 Support

**Railway Documentation:** https://docs.railway.app
**Railway Discord:** https://discord.gg/railway
**ReGenAI Issues:** Create GitHub issue in your repository

---

## 🎉 Congratulations!

Your ReGenAI application is now live on Railway! 🚀

**Next Steps:**
1. Test all functionality
2. Configure KirimChat integration
3. Invite team members
4. Set up monitoring
5. Consider custom domain

**You're ready to start managing KirimChat conversations online!** 📱💬