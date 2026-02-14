# ReGenAI - KirimChat Integration Platform

A comprehensive web application that integrates with KirimChat to provide messaging services, contact management, and CRM integration capabilities.

## Features

### Core Functionality
- **Webhook Integration**: Receive and process KirimChat webhooks for message events
- **Message Management**: Store and display conversation history
- **Contact CRM**: Automatic contact creation and external CRM integration
- **User Management**: Multi-user support with role-based access control
- **Admin Panel**: Comprehensive administration interface

### Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting on API endpoints
- CORS protection
- Environment-based configuration

### User Roles
- **Super Admin**: Full system administration
- **Admin**: User and system management
- **User**: Access to personal inbox and contacts

## Installation

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ReGenAI
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Database Setup**
   ```bash
   # Create PostgreSQL database
   createdb regenai_db
   
   # Copy environment file
   cp .env.example .env
   
   # Edit .env with your database credentials
   ```

4. **Environment Configuration**
   Edit the `.env` file with your configuration:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=regenai_db
   DB_USER=postgres
   DB_PASSWORD=your_password
   JWT_SECRET=your_super_secret_jwt_key
   KIRIMCHAT_API_KEY=your_kirimchat_api_key
   ```

5. **Run database migrations**
   ```bash
   npm run migrate
   ```

6. **Start the server**
   ```bash
   # Development
   npm run dev
   
   # Production
   npm start
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## Default Credentials

**Super Admin Account:**
- Username: `superadmin`
- Password: `AKJASH@#2!32`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password

### Webhooks
- `POST /api/webhooks/kirimchat` - KirimChat webhook endpoint
- `GET /api/webhooks/events` - Get webhook events (admin only)

### Messages
- `GET /api/messages` - Get user messages
- `GET /api/messages/contact/:id` - Get messages by contact
- `POST /api/messages/send` - Send new message
- `GET /api/messages/stats` - Get message statistics

### Contacts
- `GET /api/contacts` - Get user contacts
- `GET /api/contacts/:id` - Get single contact
- `PUT /api/contacts/:id` - Update contact
- `DELETE /api/contacts/:id` - Delete contact
- `GET /api/contacts/stats/summary` - Get contact statistics

### Admin
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users` - Create new user
- `PUT /api/admin/users/:id` - Update user
- `POST /api/admin/users/:id/reset-password` - Reset user password
- `DELETE /api/admin/users/:id` - Delete user (superadmin only)
- `GET /api/admin/stats` - Get system statistics
- `POST /api/admin/users/:id/generate-webhook` - Generate webhook URL for user
- `GET /api/admin/users/:id/webhook-config` - Get user's webhook configuration

## Webhook Configuration

### KirimChat Webhook Setup

#### **NEW: Secure Webhook URLs with User ID and Secret**
Generate unique webhook URLs for each user in the admin panel. Each URL includes:
- User ID
- Webhook secret for security

**Format:** `https://your-domain.com/api/webhooks/kirimchat/{userId}/{secret}`

#### **Legacy Webhook URL (still supported)**
```
https://your-domain.com/api/webhooks/kirimchat
```

### Webhook URL Generation (Admin Only)
1. Go to Admin Panel → Users
2. Click the webhook icon (🔗) next to any user
3. Click "Generate New URL" with confirmation
4. Copy the webhook URL and secret
5. Configure in KirimChat dashboard

### Bearer Token Configuration
Admin can configure KirimChat bearer tokens for each user:
- Go to Admin Panel → Users → Edit User
- Enter the KirimChat bearer token (e.g., `kc_live_xxxxxxxxxx`)
- Required for sending messages via KirimChat API

### CRM Webhook Configuration
Users can configure their CRM webhook URLs in the profile settings. New contacts will be automatically sent to these webhooks.

## Database Schema

### Users Table
- `id` (UUID) - Primary key
- `username` (String) - Unique username
- `email` (String) - Unique email
- `password_hash` (String) - Encrypted password
- `role` (String) - User role (user/admin/superadmin)
- `is_active` (Boolean) - Account status
- `kirimchat_webhook_url` (Text) - KirimChat webhook URL
- `crm_webhook_url` (Text) - CRM webhook URL
- `kirimchat_bearer_token` (Text) - KirimChat API bearer token
- `webhook_secret` (Text) - Webhook secret for secure URLs

### Contacts Table
- `id` (UUID) - Primary key
- `user_id` (UUID) - Foreign key to users
- `customer_id` (String) - KirimChat customer ID
- `phone_number` (String) - Contact phone number
- `name` (String) - Contact name
- `notes` (Text) - Additional notes
- `last_message_at` (DateTime) - Last message timestamp

### Messages Table
- `id` (UUID) - Primary key
- `user_id` (UUID) - Foreign key to users
- `contact_id` (UUID) - Foreign key to contacts
- `message_id` (String) - KirimChat message ID
- `direction` (String) - Message direction (inbound/outbound)
- `message_type` (String) - Type of message
- `content` (Text) - Message content
- `channel` (String) - Communication channel
- `timestamp` (DateTime) - Message timestamp
- `event_type` (String) - KirimChat event type
- `event_id` (String) - KirimChat event ID

### Webhook Events Table
- `id` (UUID) - Primary key
- `user_id` (UUID) - Foreign key to users (nullable)
- `event_type` (String) - Type of webhook event
- `payload` (JSONB) - Webhook payload data
- `processed` (Boolean) - Processing status
- `error_message` (Text) - Error details if any

## Security Considerations

1. **Environment Variables**: All sensitive configuration is stored in environment variables
2. **Password Security**: Passwords are hashed using bcrypt with configurable rounds
3. **JWT Tokens**: Secure JWT implementation with expiration
4. **Input Validation**: All user inputs are validated and sanitized
5. **Rate Limiting**: API endpoints are protected against abuse
6. **CORS**: Configured for secure cross-origin requests
7. **Database Security**: Connection encryption and parameterized queries

## Development

### Running Tests
```bash
npm test
```

### Database Migrations
```bash
# Create new migration
npx sequelize-cli migration:generate --name migration-name

# Run migrations
npm run migrate

# Undo last migration
npm run migrate:undo
```

### Code Style
The project follows standard JavaScript/Node.js conventions. Use ESLint for linting:
```bash
npx eslint .
```

## Production Deployment

1. **Build frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Set production environment variables**
   ```bash
   NODE_ENV=production
   PORT=3000
   # Add other production-specific variables
   ```

3. **Use PM2 for process management**
   ```bash
   npm install -g pm2
   pm2 start server.js --name regenai
   ```

4. **Configure reverse proxy (nginx)**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Support

For issues and support, please contact the development team or create an issue in the repository.