# Curator Frontend - Quick Start

Get the frontend running in **5 minutes**.

## Prerequisites

- Node.js 18+ ([download](https://nodejs.org))
- npm (comes with Node.js)

## Step 1: Install Dependencies

```bash
cd curator/frontend
npm install
```

Takes ~2-3 minutes depending on internet speed.

## Step 2: Configure API URL

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and update the API URL if needed:

```
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Step 3: Start Development Server

```bash
npm run dev
```

Open your browser to **http://localhost:3000**

You'll be redirected to the login page.

## Step 4: Login

Use demo credentials:
- **Username**: alex
- **Password**: curator123

You'll be taken to the task dashboard.

## Explore the App

### Dashboard (`/tasks`)
- See your tasks, filtered by All/Pending/Completed
- Click a task to view details
- Click the `+` FAB to create a new task
- Click "Start Focus Session" to try the Pomodoro timer

### Task Detail (`/tasks/:id`)
- View full task information
- Add subtasks with the "+ Add Subtask" button
- Mark task complete/incomplete
- Start a focus session for this specific task
- Edit or delete the task

### Create/Edit Task (`/tasks/new`, `/tasks/:id/edit`)
- Set title, priority, due date, reminder time
- Add detailed description
- Assign to a project/category
- Save to create or update

### Focus Session
- Click "Start Focus Session" anywhere
- 25-minute countdown with visual progress ring
- Start/Pause/Reset controls
- Audio feedback (if enabled in settings)
- Optional 5-minute break after completion

### Settings (`/settings`)
- View/edit profile
- Manage task categories
- Toggle notifications and dark theme
- Read privacy policy and about info
- Sign out

## Development

### Run Dev Server

```bash
npm run dev
```

Runs on `http://localhost:3000` with hot reload.

### Build for Production

```bash
npm run build
npm start
```

Runs the optimized build on `http://localhost:3000`.

### Check TypeScript Errors

```bash
npx tsc --noEmit
```

Runs TypeScript type checking without emitting files.

## File Structure Overview

```
src/
├── app/                    # Pages (Next.js App Router)
│   ├── login/             # Login form
│   ├── tasks/             # Task dashboard
│   │   ├── new/          # Create task
│   │   └── [id]/         # Task detail & edit
│   ├── settings/          # Settings page
│   └── layout.tsx         # Root layout
├── components/            # Reusable components
│   ├── AppLayout.tsx      # Navigation shell
│   ├── TaskCard.tsx       # Task list item
│   ├── PriorityBadge.tsx  # Priority indicator
│   └── FocusSessionModal.tsx  # Pomodoro timer
├── lib/
│   ├── api.ts             # API client
│   ├── auth.ts            # Auth helpers
│   └── notifications.ts   # Notifications
└── theme/
    └── curator-theme.ts   # Design system
```

## Common Tasks

### Add a New Page

1. Create `src/app/new-page/page.tsx`
2. Add `'use client'` at the top
3. Import `AppLayout` for navigation
4. Build your component using Mantine components

Example:

```tsx
'use client'

import { AppLayout } from '@/components/AppLayout'
import { Text } from '@mantine/core'

export default function NewPage() {
  return (
    <AppLayout>
      <Text>Your content here</Text>
    </AppLayout>
  )
}
```

### Call the API

```tsx
import { getTasks, createTask } from '@/lib/api'

// Get all tasks
const tasks = await getTasks()

// Create a task
const newTask = await createTask({
  title: 'My new task',
  priority: 'high',
})
```

### Format a Date

```tsx
import dayjs from 'dayjs'

const formatted = dayjs('2024-03-26').format('MMMM D, YYYY')
// Output: "March 26, 2024"
```

### Style a Component

Use Mantine's `styles` prop:

```tsx
import { Button } from '@mantine/core'

<Button
  styles={{
    root: {
      backgroundColor: '#0052cf',
      '&:hover': {
        backgroundColor: '#003f99',
      },
    },
  }}
>
  Click me
</Button>
```

## Debugging

### Check Browser Console

Open DevTools (F12 or Cmd+Option+I):
- **Console**: JavaScript errors and logs
- **Network**: API calls to backend
- **Application**: LocalStorage (token, user)

### Check API Calls

In DevTools Network tab:
- Filter by "Fetch/XHR"
- Look for calls to `/api/*`
- Check response status and body

### Check TypeScript Errors

In your editor, hover over any red squiggly underline to see the error.

To check all errors:

```bash
npx tsc --noEmit
```

## Troubleshooting

### "Cannot find module '@/lib/api'"

The `@/` path alias might not be set up. Check that `tsconfig.json` has:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### API calls return 401

**Problem**: Not authenticated or token is invalid.

**Solution**:
1. Open DevTools → Application → LocalStorage
2. Look for `curator_token` — if missing, you need to log in
3. If present, check that your backend is accepting this token
4. Make sure `NEXT_PUBLIC_API_URL` in `.env.local` is correct

### Styles not applying

**Problem**: Using CSS files or className directly.

**Solution**: Use Mantine components with the `styles` prop:

```tsx
// ❌ Wrong
<div className="my-button">Click</div>

// ✅ Right
<Button styles={{ root: { /* styles */ } }}>Click</Button>
```

### Port 3000 already in use

**Problem**: Another process is running on port 3000.

**Solution**:
```bash
# Kill the process (macOS/Linux)
lsof -ti:3000 | xargs kill -9

# Or just use a different port
npm run dev -- -p 3001
```

## Next Steps

- Read `SETUP_GUIDE.md` for detailed architecture
- Check `README.md` for API endpoint docs
- Look at existing pages for component patterns
- Run `npm run build` to check for any build errors

## Getting Help

- Check the browser console for error messages
- Review the Network tab for API failures
- Look at TypeScript errors in your editor
- Read the SETUP_GUIDE.md for detailed docs

---

**Happy building!** 🚀
