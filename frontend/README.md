# Curator Frontend

A production-ready Next.js 14 + Mantine v7 frontend for the Curator task management application.

## Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Environment Setup

Copy the example environment file and configure your API URL:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` to point to your backend API:

```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### Development

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build & Production

Build for production:

```bash
npm run build
```

Start the production server:

```bash
npm start
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **UI Library**: Mantine v7
- **Styling**: CSS-in-JS with Mantine components
- **Icons**: Tabler Icons
- **HTTP Client**: Axios
- **Date Handling**: dayjs
- **Fonts**: Manrope (headings) + Inter (body)

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── login/             # Login page
│   ├── tasks/             # Task dashboard
│   │   ├── new/           # New task creation
│   │   └── [id]/          # Task detail & editing
│   ├── settings/          # Settings page
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Auth redirect
│   └── globals.css        # Global styles
├── components/            # Reusable React components
│   ├── AppLayout.tsx      # Main app shell
│   ├── TaskCard.tsx       # Task list item
│   ├── PriorityBadge.tsx  # Priority indicator
│   └── FocusSessionModal.tsx  # Pomodoro timer
├── lib/                   # Utilities & services
│   ├── api.ts             # API client & types
│   ├── auth.ts            # Auth helpers
│   └── notifications.ts   # Browser notifications
└── theme/
    └── curator-theme.ts   # Mantine theme config
```

## Features

### Task Management
- Create, read, update, and delete tasks
- Set priority levels (Low, Medium, High)
- Add due dates and reminder times
- Create subtasks for detailed tracking
- Organize tasks into categories/projects

### Focus Sessions
- 25-minute Pomodoro timer with visual progress ring
- Audio feedback (tick sounds during session, completion chime)
- Optional 5-minute break timer
- Task-specific focus sessions

### Notifications
- Desktop notifications for task reminders
- Customizable notification settings
- Automatic reminder checking

### Responsive Design
- Mobile-first approach
- Bottom navigation on mobile
- Left sidebar on desktop
- Adaptive layout at 768px breakpoint

### Design System
- Custom color palette (blues, purples, grays)
- Consistent spacing and typography
- Manrope font for headlines, Inter for body
- Card-based UI with subtle shadows
- No borders—background color separation

## API Integration

The app expects a backend API at `NEXT_PUBLIC_API_URL` with the following endpoints:

### Authentication
- `POST /auth/login` - Login with username/password

### Tasks
- `GET /tasks` - List all tasks
- `POST /tasks` - Create a task
- `GET /tasks/:id` - Get task details
- `PUT /tasks/:id` - Update a task
- `DELETE /tasks/:id` - Delete a task
- `POST /tasks/:id/toggle-complete` - Toggle completion

### Subtasks
- `POST /tasks/:taskId/subtasks` - Create subtask
- `PUT /subtasks/:id` - Update subtask
- `DELETE /subtasks/:id` - Delete subtask

### Categories
- `GET /categories` - List categories
- `POST /categories` - Create category
- `DELETE /categories/:id` - Delete category

### Settings
- `GET /settings` - Get user settings
- `PUT /settings` - Update user settings

## Development Guidelines

### Component Patterns

All page components use `'use client'` directive and hooks:

```tsx
'use client'

import { useEffect, useState } from 'react'
// ... component code
```

### Styling

Use Mantine's `styles` prop instead of CSS modules:

```tsx
<TextInput
  styles={{
    input: {
      backgroundColor: '#f1efff',
      border: 'none',
    },
  }}
/>
```

### API Calls

Use the typed API client from `@/lib/api.ts`:

```tsx
import { getTasks, createTask } from '@/lib/api'

const tasks = await getTasks()
await createTask({ title: 'New task', priority: 'high' })
```

### Date Formatting

Always use dayjs for date operations:

```tsx
import dayjs from 'dayjs'

const formatted = dayjs(date).format('MMM D, YYYY')
```

## Demo Credentials

The login page includes demo credentials:
- **Username**: alex
- **Password**: curator123

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## License

Proprietary © 2024 Curator Inc.
