# Curator Backend - Complete Setup Guide

## System Requirements

- Node.js 16.0.0 or higher
- npm 8.0.0 or higher (or yarn)
- PostgreSQL 12.0 or higher
- Git (optional, for cloning)

## Step 1: Install Dependencies

```bash
cd curator/backend
npm install
```

This will install all required packages:
- NestJS and core dependencies
- TypeORM for database management
- PostgreSQL driver (pg)
- JWT authentication packages
- Validation libraries
- TypeScript and development tools

## Step 2: PostgreSQL Setup

### Option A: Local PostgreSQL Installation

If you don't have PostgreSQL installed, download and install it from https://www.postgresql.org/download/

### Option B: Using Docker (Recommended)

```bash
docker run --name curator-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=curator \
  -p 5432:5432 \
  -d postgres:15
```

### Create Database (if not using Docker)

```bash
createdb -U postgres curator
```

## Step 3: Environment Configuration

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=curator

# JWT Configuration
JWT_SECRET=curator-secret-key-change-in-production

# Server Configuration
PORT=3001
NODE_ENV=development
```

### Important Security Notes

- Change `JWT_SECRET` to a random string in production
- Use strong database passwords in production
- Never commit `.env` to version control

## Step 4: Start the Application

### Development Mode (with hot reload)

```bash
npm run start:dev
```

The server will start on `http://localhost:3001`

### Production Mode

```bash
npm run build
npm run start
```

## Step 5: Verify the Installation

### Check API Health

```bash
curl http://localhost:3001/api/auth/login -X POST \
  -H "Content-Type: application/json" \
  -d '{"username":"alex","password":"curator123"}'
```

Expected response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "name": "Alex Sterling",
    "email": "alex.sterling@curator.app"
  }
}
```

## Step 6: Test Core Features

### 1. Login and Get Token

```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alex","password":"curator123"}'
```

Copy the `access_token` from the response.

### 2. Create a Task

```bash
TOKEN="your-access-token-here"

curl -X POST http://localhost:3001/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build Curator Backend",
    "description": "Create a production-ready NestJS backend",
    "priority": "high",
    "dueDate": "2026-04-30"
  }'
```

### 3. Get All Tasks

```bash
TOKEN="your-access-token-here"

curl http://localhost:3001/api/tasks \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Create a Category

```bash
TOKEN="your-access-token-here"

curl -X POST http://localhost:3001/api/categories \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Backend Development",
    "color": "#FF6B6B"
  }'
```

### 5. Get Settings

```bash
TOKEN="your-access-token-here"

curl http://localhost:3001/api/settings \
  -H "Authorization: Bearer $TOKEN"
```

## Database Verification

Connect to your PostgreSQL database to verify tables were created:

```bash
psql -U postgres -d curator
```

Then run:

```sql
\dt  -- List all tables

-- Check specific tables
SELECT * FROM tasks;
SELECT * FROM subtasks;
SELECT * FROM categories;
SELECT * FROM user_settings;
SELECT * FROM task_categories;
```

You should see:
- `tasks` table with sample data
- `subtasks` table
- `categories` table with 3 seeded categories
- `user_settings` table with default settings
- `task_categories` junction table

## Troubleshooting

### Port Already in Use

If port 3001 is already in use:

```bash
# Linux/macOS
lsof -i :3001
kill -9 <PID>

# Windows
netstat -ano | findstr :3001
taskkill /PID <PID> /F
```

Or change the port in `.env`:

```env
PORT=3002
```

### Database Connection Failed

Check your `.env` file and verify:
- Database host is correct
- Database port is correct (default: 5432)
- Username and password are correct
- Database exists

### Module Not Found Errors

Clear cache and reinstall:

```bash
rm -rf node_modules dist
npm install
```

### TypeORM Synchronization Issues

If schema doesn't sync properly:

1. Stop the server
2. Connect to PostgreSQL and drop the database:

```bash
psql -U postgres
DROP DATABASE curator;
CREATE DATABASE curator;
```

3. Restart the application

## Default Credentials

- **Username:** alex
- **Password:** curator123

These credentials are hardcoded in `auth.service.ts` for demonstration purposes. In production, implement a proper user authentication system.

## Project Structure Overview

```
backend/
├── src/
│   ├── main.ts                    # Entry point
│   ├── app.module.ts              # Root module with DB config & seeding
│   ├── auth/                      # Authentication (login, JWT)
│   ├── tasks/                     # Task management
│   ├── subtasks/                  # Subtask management
│   ├── categories/                # Category management
│   └── settings/                  # User preferences
├── dist/                          # Compiled output (after build)
├── package.json                   # Dependencies
├── tsconfig.json                  # TypeScript config
├── nest-cli.json                  # NestJS CLI config
└── .env                           # Environment variables
```

## Key Features Implemented

✅ JWT Authentication (7-day expiry)
✅ Task CRUD with subtasks and categories
✅ Category management
✅ User settings/preferences
✅ Automatic database seeding
✅ Comprehensive validation
✅ CORS enabled
✅ Global error handling
✅ PostgreSQL integration
✅ TypeORM with auto-sync

## API Documentation

### Authentication

- `POST /api/auth/login` - Login with credentials

### Tasks

- `GET /api/tasks` - List all tasks (ordered by creation date DESC)
- `POST /api/tasks` - Create task
- `GET /api/tasks/:id` - Get specific task
- `PUT /api/tasks/:id` - Update task
- `PATCH /api/tasks/:id/complete` - Toggle completion
- `DELETE /api/tasks/:id` - Delete task

### Subtasks

- `POST /api/tasks/:taskId/subtasks` - Create subtask
- `PATCH /api/subtasks/:id` - Update subtask
- `DELETE /api/subtasks/:id` - Delete subtask

### Categories

- `GET /api/categories` - List categories
- `POST /api/categories` - Create category
- `PUT /api/categories/:id` - Update category
- `DELETE /api/categories/:id` - Delete category

### Settings

- `GET /api/settings` - Get settings
- `PUT /api/settings` - Update settings

## Next Steps

1. **Frontend Integration:** Connect your frontend to these API endpoints
2. **User Authentication:** Replace hardcoded credentials with a proper user system
3. **Database Backups:** Set up automated PostgreSQL backups
4. **Monitoring:** Add logging and monitoring for production
5. **Testing:** Add unit and integration tests
6. **Deployment:** Deploy to production server (AWS, DigitalOcean, Heroku, etc.)

## Support & Resources

- NestJS Documentation: https://docs.nestjs.com
- TypeORM Documentation: https://typeorm.io
- PostgreSQL Documentation: https://www.postgresql.org/docs
- JWT Documentation: https://jwt.io

## Production Checklist

- [ ] Change `JWT_SECRET` to a random secure string
- [ ] Use strong database password
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS
- [ ] Set up database backups
- [ ] Configure logging
- [ ] Set up error monitoring
- [ ] Add rate limiting
- [ ] Implement proper user authentication
- [ ] Add request validation
- [ ] Set up CI/CD pipeline
- [ ] Test all endpoints thoroughly
