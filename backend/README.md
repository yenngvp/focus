# Curator Backend

A production-ready NestJS backend for the Curator task management application.

## Setup

### Prerequisites
- Node.js 16+ and npm
- PostgreSQL 12+

### Installation

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Create a `.env` file based on `.env.example`:
```bash
cp .env.example .env
```

3. Configure your PostgreSQL database connection in `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_DATABASE=curator
JWT_SECRET=your-secret-key-change-in-production
PORT=3001
```

### Running the Application

Development mode with auto-reload:
```bash
npm run start:dev
```

Production build:
```bash
npm run build
npm run start
```

## API Authentication

### Login
All requests except `POST /api/auth/login` require JWT authentication.

**Default credentials:**
- Username: `alex`
- Password: `curator123`

**Login endpoint:**
```bash
POST /api/auth/login
Content-Type: application/json

{
  "username": "alex",
  "password": "curator123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "name": "Alex Sterling",
    "email": "alex.sterling@curator.app"
  }
}
```

Include the access token in subsequent requests:
```bash
Authorization: Bearer <access_token>
```

## API Endpoints

### Authentication
- `POST /api/auth/login` — Login with credentials

### Tasks
- `GET /api/tasks` — Get all tasks (with subtasks and categories)
- `POST /api/tasks` — Create a new task
- `GET /api/tasks/:id` — Get a specific task
- `PUT /api/tasks/:id` — Update a task
- `PATCH /api/tasks/:id/complete` — Toggle task completion status
- `DELETE /api/tasks/:id` — Delete a task

### Subtasks
- `POST /api/tasks/:taskId/subtasks` — Create a subtask for a task
- `PATCH /api/subtasks/:id` — Update a subtask
- `DELETE /api/subtasks/:id` — Delete a subtask

### Categories
- `GET /api/categories` — Get all categories
- `POST /api/categories` — Create a new category
- `PUT /api/categories/:id` — Update a category
- `DELETE /api/categories/:id` — Delete a category

### Settings
- `GET /api/settings` — Get user settings
- `PUT /api/settings` — Update user settings

## Database Schema

### Tasks Table
- `id` (INT, Primary Key)
- `title` (VARCHAR, Required)
- `description` (TEXT, Optional)
- `priority` (ENUM: 'low', 'medium', 'high', Default: 'medium')
- `dueDate` (DATE, Optional)
- `reminderTime` (VARCHAR, Format: "HH:MM", Optional)
- `isCompleted` (BOOLEAN, Default: false)
- `completedAt` (TIMESTAMP, Optional)
- `createdAt` (TIMESTAMP, Auto)
- `updatedAt` (TIMESTAMP, Auto)

### Subtasks Table
- `id` (INT, Primary Key)
- `title` (VARCHAR, Required)
- `isCompleted` (BOOLEAN, Default: false)
- `taskId` (INT, Foreign Key to Tasks)
- `createdAt` (TIMESTAMP, Auto)

### Categories Table
- `id` (INT, Primary Key)
- `name` (VARCHAR, Unique, Required)
- `color` (VARCHAR, Default: '#799dff')
- `createdAt` (TIMESTAMP, Auto)

### Task_Categories Junction Table
- `taskId` (INT, Foreign Key)
- `categoryId` (INT, Foreign Key)

### UserSettings Table
- `id` (INT, Primary Key)
- `darkTheme` (BOOLEAN, Default: false)
- `accentColor` (VARCHAR, Default: 'curator-blue')
- `notificationsEnabled` (BOOLEAN, Default: true)
- `reminderSound` (BOOLEAN, Default: true)

## Initial Seeding

On first run, the application automatically seeds:

**Categories:**
- Design System (#799dff)
- Q4 Roadmap (#fd9df6)
- Personal (#0052cf)

**User Settings:**
- Default settings row (id=1) with theme and notification preferences

## Project Structure

```
src/
├── main.ts                    # Application entry point
├── app.module.ts              # Root module with database config
├── auth/                      # Authentication module
│   ├── auth.service.ts
│   ├── auth.controller.ts
│   ├── auth.module.ts
│   ├── dto/login.dto.ts
│   ├── guards/jwt-auth.guard.ts
│   └── strategies/jwt.strategy.ts
├── tasks/                     # Tasks module
│   ├── tasks.service.ts
│   ├── tasks.controller.ts
│   ├── tasks.module.ts
│   ├── entities/task.entity.ts
│   └── dto/
│       ├── create-task.dto.ts
│       └── update-task.dto.ts
├── subtasks/                  # Subtasks module
│   ├── subtasks.service.ts
│   ├── subtasks.controller.ts
│   ├── subtasks.module.ts
│   ├── entities/subtask.entity.ts
│   └── dto/
│       ├── create-subtask.dto.ts
│       └── update-subtask.dto.ts
├── categories/                # Categories module
│   ├── categories.service.ts
│   ├── categories.controller.ts
│   ├── categories.module.ts
│   ├── entities/category.entity.ts
│   └── dto/
│       ├── create-category.dto.ts
│       └── update-category.dto.ts
└── settings/                  # Settings module
    ├── settings.service.ts
    ├── settings.controller.ts
    ├── settings.module.ts
    └── entities/user-settings.entity.ts
```

## Features

- JWT-based authentication
- Full CRUD operations for tasks, subtasks, categories, and settings
- Automatic database synchronization
- Data validation with class-validator
- CORS enabled
- TypeORM integration with PostgreSQL
- Environment configuration management
- Complete error handling

## Technologies

- **Framework:** NestJS 10
- **Database:** PostgreSQL with TypeORM
- **Authentication:** JWT with Passport.js
- **Validation:** class-validator & class-transformer
- **Configuration:** @nestjs/config
- **Language:** TypeScript 5

## License

MIT
