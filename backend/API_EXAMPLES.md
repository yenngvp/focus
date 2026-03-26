# Curator Backend - API Examples

This document provides comprehensive examples for all API endpoints.

## Base URL

```
http://localhost:3001/api
```

## Authentication

Most endpoints require a JWT token. Get one by logging in:

```bash
POST /auth/login
Content-Type: application/json

{
  "username": "alex",
  "password": "curator123"
}
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsInVzZXJuYW1lIjoiYWxleCIsIm5hbWUiOiJBbGV4IFN0ZXJsaW5nIiwiZW1haWwiOiJhbGV4LnN0ZXJsaW5nQGN1cmF0b3IuYXBwIiwiaWF0IjoxNzExNDAwMDAwLCJleHAiOjE3MTE5OTk5OTl9...",
  "user": {
    "name": "Alex Sterling",
    "email": "alex.sterling@curator.app"
  }
}
```

Use token in Authorization header:
```bash
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Tasks API

### GET /tasks
Get all tasks

**Request:**
```bash
curl http://localhost:3001/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
[
  {
    "id": 1,
    "title": "Build Curator Backend",
    "description": "Create a production-ready NestJS backend",
    "priority": "high",
    "dueDate": "2026-04-30",
    "reminderTime": "09:00",
    "isCompleted": false,
    "completedAt": null,
    "subtasks": [],
    "categories": [
      {
        "id": 1,
        "name": "Design System",
        "color": "#799dff",
        "createdAt": "2026-03-26T10:00:00Z"
      }
    ],
    "createdAt": "2026-03-26T10:00:00Z",
    "updatedAt": "2026-03-26T10:00:00Z"
  }
]
```

### POST /tasks
Create a new task

**Request:**
```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Design Homepage",
    "description": "Create the homepage design in Figma",
    "priority": "high",
    "dueDate": "2026-04-15",
    "reminderTime": "10:00",
    "categoryIds": [1, 2]
  }'
```

**Response:**
```json
{
  "id": 2,
  "title": "Design Homepage",
  "description": "Create the homepage design in Figma",
  "priority": "high",
  "dueDate": "2026-04-15",
  "reminderTime": "10:00",
  "isCompleted": false,
  "completedAt": null,
  "subtasks": [],
  "categories": [
    {
      "id": 1,
      "name": "Design System",
      "color": "#799dff",
      "createdAt": "2026-03-26T10:00:00Z"
    },
    {
      "id": 2,
      "name": "Q4 Roadmap",
      "color": "#fd9df6",
      "createdAt": "2026-03-26T10:00:00Z"
    }
  ],
  "createdAt": "2026-03-26T10:05:00Z",
  "updatedAt": "2026-03-26T10:05:00Z"
}
```

### GET /tasks/:id
Get a specific task

**Request:**
```bash
curl http://localhost:3001/api/tasks/2 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "id": 2,
  "title": "Design Homepage",
  "description": "Create the homepage design in Figma",
  "priority": "high",
  "dueDate": "2026-04-15",
  "reminderTime": "10:00",
  "isCompleted": false,
  "completedAt": null,
  "subtasks": [],
  "categories": [...],
  "createdAt": "2026-03-26T10:05:00Z",
  "updatedAt": "2026-03-26T10:05:00Z"
}
```

### PUT /tasks/:id
Update a task

**Request:**
```bash
curl -X PUT http://localhost:3001/api/tasks/2 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Design Homepage and Components",
    "priority": "medium",
    "dueDate": "2026-04-20",
    "categoryIds": [1]
  }'
```

**Response:**
```json
{
  "id": 2,
  "title": "Design Homepage and Components",
  "description": "Create the homepage design in Figma",
  "priority": "medium",
  "dueDate": "2026-04-20",
  "reminderTime": "10:00",
  "isCompleted": false,
  "completedAt": null,
  "subtasks": [],
  "categories": [
    {
      "id": 1,
      "name": "Design System",
      "color": "#799dff",
      "createdAt": "2026-03-26T10:00:00Z"
    }
  ],
  "createdAt": "2026-03-26T10:05:00Z",
  "updatedAt": "2026-03-26T10:10:00Z"
}
```

### PATCH /tasks/:id/complete
Toggle task completion status

**Request:**
```bash
curl -X PATCH http://localhost:3001/api/tasks/2/complete \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "id": 2,
  "title": "Design Homepage and Components",
  "description": "Create the homepage design in Figma",
  "priority": "medium",
  "dueDate": "2026-04-20",
  "reminderTime": "10:00",
  "isCompleted": true,
  "completedAt": "2026-03-26T10:15:00Z",
  "subtasks": [],
  "categories": [...],
  "createdAt": "2026-03-26T10:05:00Z",
  "updatedAt": "2026-03-26T10:15:00Z"
}
```

### DELETE /tasks/:id
Delete a task

**Request:**
```bash
curl -X DELETE http://localhost:3001/api/tasks/2 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:** 204 No Content

---

## Subtasks API

### POST /tasks/:taskId/subtasks
Create a subtask under a task

**Request:**
```bash
curl -X POST http://localhost:3001/api/tasks/1/subtasks \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Set up NestJS project"
  }'
```

**Response:**
```json
{
  "id": 1,
  "title": "Set up NestJS project",
  "isCompleted": false,
  "task": {...},
  "createdAt": "2026-03-26T10:20:00Z"
}
```

### PATCH /subtasks/:id
Update a subtask

**Request:**
```bash
curl -X PATCH http://localhost:3001/api/subtasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Set up NestJS project and database",
    "isCompleted": true
  }'
```

**Response:**
```json
{
  "id": 1,
  "title": "Set up NestJS project and database",
  "isCompleted": true,
  "task": {...},
  "createdAt": "2026-03-26T10:20:00Z"
}
```

### DELETE /subtasks/:id
Delete a subtask

**Request:**
```bash
curl -X DELETE http://localhost:3001/api/subtasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:** 204 No Content

---

## Categories API

### GET /categories
Get all categories

**Request:**
```bash
curl http://localhost:3001/api/categories \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Design System",
    "color": "#799dff",
    "createdAt": "2026-03-26T09:00:00Z"
  },
  {
    "id": 2,
    "name": "Q4 Roadmap",
    "color": "#fd9df6",
    "createdAt": "2026-03-26T09:00:00Z"
  },
  {
    "id": 3,
    "name": "Personal",
    "color": "#0052cf",
    "createdAt": "2026-03-26T09:00:00Z"
  }
]
```

### POST /categories
Create a new category

**Request:**
```bash
curl -X POST http://localhost:3001/api/categories \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Backend Development",
    "color": "#FF6B6B"
  }'
```

**Response:**
```json
{
  "id": 4,
  "name": "Backend Development",
  "color": "#FF6B6B",
  "createdAt": "2026-03-26T10:30:00Z"
}
```

### PUT /categories/:id
Update a category

**Request:**
```bash
curl -X PUT http://localhost:3001/api/categories/4 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Backend & DevOps",
    "color": "#4ECDC4"
  }'
```

**Response:**
```json
{
  "id": 4,
  "name": "Backend & DevOps",
  "color": "#4ECDC4",
  "createdAt": "2026-03-26T10:30:00Z"
}
```

### DELETE /categories/:id
Delete a category

**Request:**
```bash
curl -X DELETE http://localhost:3001/api/categories/4 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:** 204 No Content

---

## Settings API

### GET /settings
Get user settings

**Request:**
```bash
curl http://localhost:3001/api/settings \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "id": 1,
  "darkTheme": false,
  "accentColor": "curator-blue",
  "notificationsEnabled": true,
  "reminderSound": true
}
```

### PUT /settings
Update user settings

**Request:**
```bash
curl -X PUT http://localhost:3001/api/settings \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "darkTheme": true,
    "accentColor": "curator-purple",
    "notificationsEnabled": false,
    "reminderSound": true
  }'
```

**Response:**
```json
{
  "id": 1,
  "darkTheme": true,
  "accentColor": "curator-purple",
  "notificationsEnabled": false,
  "reminderSound": true
}
```

---

## Error Responses

### 400 Bad Request
Invalid input data

```json
{
  "statusCode": 400,
  "message": ["title should not be empty"],
  "error": "Bad Request"
}
```

### 401 Unauthorized
Missing or invalid JWT token

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 404 Not Found
Resource not found

```json
{
  "statusCode": 404,
  "message": "Task with ID 999 not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error
Server error

```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

---

## Useful Commands

### Get Token
```bash
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"alex","password":"curator123"}' \
  | jq -r '.access_token')

echo "Token: $TOKEN"
```

### Create Task with Token
```bash
curl -X POST http://localhost:3001/api/tasks \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Task",
    "priority": "high"
  }'
```

### List All Tasks with Pretty Print
```bash
curl http://localhost:3001/api/tasks \
  -H "Authorization: Bearer $TOKEN" | jq '.'
```

---

## Testing with Postman

1. **Import Collection:** Create a new Postman collection
2. **Add Variables:**
   - `base_url`: `http://localhost:3001/api`
   - `token`: (set this after login)

3. **Create Requests:**
   - Login → Get token
   - Create task → Get task ID
   - Create subtask → Use task ID
   - Create category → Get category ID
   - Link category to task

4. **Set Up Pre-request Scripts** to automatically manage tokens

---

## Rate Limiting (Future)

Currently no rate limiting. Consider implementing:
- IP-based rate limiting
- User-based rate limiting
- Different limits for different endpoints

---

## Pagination (Future)

Current implementation returns all results. Consider adding:
- `limit` parameter
- `offset` parameter
- Total count in response

Example future response:
```json
{
  "data": [...],
  "pagination": {
    "total": 50,
    "limit": 10,
    "offset": 0,
    "hasMore": true
  }
}
```
