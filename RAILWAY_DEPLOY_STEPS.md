# Railway Deployment Steps 
 
## 1. Prepare Your Code 
```bash 
# Make sure your code is committed 
git add . 
git commit -m "Prepare for Railway deployment" 
``` 
 
## 2. Create Railway Account 
- Visit: https://railway.app 
- Sign up with GitHub 
 
## 3. Create New Project 
- Click "New Project" 
- Choose "Deploy from GitHub repo" 
- Select your ReGenAI repository 
 
## 4. Add PostgreSQL Database 
- Click "New" >> "Database" 
- Choose "PostgreSQL" 
- Railway automatically creates database 
 
## 5. Configure Environment Variables 
In Railway dashboard: 
- Go to "Variables" tab 
- Add these variables: 
 
\`\`\` 
NODE_ENV=production 
JWT_SECRET=your-generated-jwt-secret 
WEBHOOK_BASE_URL=your-railway-app-url 
\`\`\` 
 
Generate JWT secret with: 
\`\`\`bash 
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))" 
\`\`\` 
 
## 6. Deploy 
- Railway automatically deploys on git push 
- Monitor deployment in "Deploys" tab 
- View logs in "Logs" tab 
 
## 7. Post-Deployment Setup 
### Run Database Migrations 
In Railway console: 
\`\`\`bash 
npx sequelize-cli db:migrate 
\`\`\` 
 
### Create Super Admin (if not auto-created) 
Check logs for super admin creation message 
 
## 8. Access Your Application 
- Backend API: https://your-app.railway.app 
- Frontend: Deploy frontend separately or configure Railway to serve static files 
 
## 9. Configure KirimChat Webhook 
1. Get your Railway URL 
2. Generate webhook URL in admin panel: https://your-app.railway.app/admin 
3. Configure in KirimChat dashboard 
 
## 10. Monitor & Scale 
- Monitor logs in Railway dashboard 
- Scale up if needed (paid plans available) 
- Set up custom domain (optional) 
