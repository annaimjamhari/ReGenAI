# Render.com Configuration

## Backend Service (Web Service)
- **Environment**: Node
- **Build Command**: `npm install && npm run build`
- **Start Command**: `node server.js`
- **Instance Type**: Free

## Frontend Service (Static Site)
- **Environment**: Static Site
- **Build Command**: `cd frontend && npm install && npm run build`
- **Publish Directory**: `frontend/build`
- **Instance Type**: Free

## PostgreSQL Database
- **Type**: PostgreSQL
- **Plan**: Free (90 days)

## Environment Variables (Add in Render Dashboard)
```
NODE_ENV=production
JWT_SECRET=your-super-secret-jwt-key
WEBHOOK_BASE_URL=https://your-app.onrender.com
```