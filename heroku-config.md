# Heroku Configuration

## Backend (Node.js)
- **Buildpack**: Node.js
- **Procfile**: `web: node server.js`
- **Database**: Heroku PostgreSQL (free tier)

## Frontend (React)
- **Buildpack**: Static Buildpack
- **Build Command**: `cd frontend && npm install && npm run build`

## Environment Variables
```
NODE_ENV=production
JWT_SECRET=your-super-secret-jwt-key
WEBHOOK_BASE_URL=https://your-app.herokuapp.com
```

## Files Needed:
- `Procfile` (for backend)
- `static.json` (for frontend)
- `app.json` (for deployment)