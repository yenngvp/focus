'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Stack,
  Text,
  Group,
  SegmentedControl,
  Box,
  Center,
  Loader,
  ActionIcon,
  Badge,
  Modal,
  Button,
} from '@mantine/core'
import { IconPlus, IconTrash } from '@tabler/icons-react'
import { Task, getTasks, deleteTask, getOverdueTasks } from '@/lib/api'
import { requestNotificationPermission, checkReminders } from '@/lib/notifications'
import { AppLayout } from '@/components/AppLayout'
import { getUser } from '@/lib/auth'
import { TaskCard } from '@/components/TaskCard'
import { FocusSessionModal } from '@/components/FocusSessionModal'
import { toggleTaskComplete } from '@/lib/api'

type FilterType = 'all' | 'pending' | 'completed'

export default function TasksPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<FilterType>('pending')
  const [focusModalOpened, setFocusModalOpened] = useState(false)
  const [clearConfirmOpened, setClearConfirmOpened] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [overdueWarningOpened, setOverdueWarningOpened] = useState(false)
  const [overdueTasks, setOverdueTasks] = useState<Task[]>([])

  useEffect(() => {
    requestNotificationPermission()
    loadTasks()
    checkOverdue()
  }, [])

  const checkOverdue = async () => {
    try {
      const data = await getOverdueTasks()
      if (data.length > 0) {
        setOverdueTasks(data)
        setOverdueWarningOpened(true)
      }
    } catch {
      // silently ignore
    }
  }

  useEffect(() => {
    const interval = setInterval(() => {
      checkReminders(tasks)
    }, 60000)

    return () => clearInterval(interval)
  }, [tasks])

  const loadTasks = async () => {
    try {
      setLoading(true)
      const data = await getTasks()
      setTasks(data)
    } catch (error) {
      console.error('Failed to load tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleToggleComplete = async (id: number) => {
    try {
      await toggleTaskComplete(id)
      await loadTasks()
    } catch (error) {
      console.error('Failed to toggle task:', error)
    }
  }

  const handleClearAll = async () => {
    setClearing(true)
    try {
      await Promise.all(filteredTasks.map((t) => deleteTask(t.id)))
      await loadTasks()
    } catch (error) {
      console.error('Failed to clear tasks:', error)
    } finally {
      setClearing(false)
      setClearConfirmOpened(false)
    }
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
  }

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'pending') return !task.isCompleted
    if (filter === 'completed') return task.isCompleted
    return true
  })

  const pendingCount = tasks.filter((t) => !t.isCompleted).length

  if (loading) {
    return (
      <AppLayout>
        <Center h="60vh">
          <Loader size="lg" color="blue" />
        </Center>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <Stack gap="1.5rem">
        {/* Greeting Section */}
        <Stack gap="xs">
          <Text
            style={{
              fontSize: '2rem',
              fontWeight: 700,
              fontFamily: 'Manrope, sans-serif',
              color: 'var(--text)',
            }}
          >
            {getGreeting()}, {getUser()?.name?.split(' ')[0] || 'there'}.
          </Text>
          <Group gap="xs">
            <Text size="sm" style={{ color: 'var(--text-2)' }}>
              You have
            </Text>
            <Badge
              style={{
                backgroundColor: 'var(--badge-med-bg)',
                color: 'var(--badge-med-c)',
                fontSize: '0.875rem',
                fontWeight: 700,
                border: '1px solid var(--border)',
              }}
            >
              {pendingCount} tasks
            </Badge>
            <Text size="sm" style={{ color: 'var(--text-2)' }}>
              left for today.
            </Text>
          </Group>
        </Stack>

        {/* Start Focus Session — top, concise */}
        <Group
          justify="space-between"
          align="center"
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '0.75rem',
            padding: '0.75rem 1rem',
          }}
        >
          <Text fw={600} style={{ color: 'var(--text)' }} size="sm">💡 Need a Focus Boost?</Text>
          <button
            onClick={() => setFocusModalOpened(true)}
            style={{
              background: 'linear-gradient(135deg, #8d3a8b, #fd9df6)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '1.5rem',
              padding: '0.5rem 1.25rem',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: '0.8rem',
              whiteSpace: 'nowrap',
            }}
          >
            Start Focus
          </button>
        </Group>

        {/* Filter Tabs */}
        <Group justify="space-between" align="center">
          <SegmentedControl
            value={filter}
            onChange={(value) => setFilter(value as FilterType)}
            data={[
              { label: 'Pending', value: 'pending' },
              { label: 'Completed', value: 'completed' },
              { label: 'All', value: 'all' },
            ]}
            style={{
              backgroundColor: 'var(--surface-low)',
              padding: '0.25rem',
              borderRadius: '9999px',
            }}
            styles={{
              control: { borderRadius: '9999px', border: 'none' },
              label: {
                fontSize: '0.875rem',
                fontWeight: 500,
                color: 'var(--text-2)',
                padding: '0.5rem 1rem',
              },
              indicator: { backgroundColor: 'var(--surface)', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
              root: { '--sc-color': 'var(--accent)' } as any,
            }}
          />
          {filteredTasks.length > 0 && (
            <ActionIcon
              onClick={() => setClearConfirmOpened(true)}
              variant="subtle"
              color="red"
              size="lg"
              title={`Clear all ${filter} tasks`}
            >
              <IconTrash size={18} />
            </ActionIcon>
          )}
        </Group>

        {/* Task List */}
        {filteredTasks.length === 0 ? (
          <Box
            style={{
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '0.75rem',
              padding: '3rem 2rem',
              textAlign: 'center',
            }}
          >
            <Text size="lg" fw={600} style={{ color: 'var(--text)' }} mb="sm">
              {filter === 'completed' ? 'No completed tasks yet' : 'All caught up!'}
            </Text>
            <Text size="sm" style={{ color: 'var(--text-2)' }}>
              {filter === 'completed'
                ? 'Complete some tasks to see them here.'
                : 'Create a new task to get started.'}
            </Text>
          </Box>
        ) : (
          <Stack gap="0.75rem">
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={handleToggleComplete}
                onClick={() => router.push(`/tasks/${task.id}`)}
              />
            ))}
          </Stack>
        )}
      </Stack>

      {/* FAB Button */}
      <ActionIcon
        onClick={() => router.push('/tasks/new')}
        style={{
          position: 'fixed',
          bottom: 'calc(70px + 1rem + env(safe-area-inset-bottom))',
          right: '2rem',
          width: 56,
          height: 56,
          borderRadius: '50%',
          backgroundColor: '#0052cf',
          color: '#ffffff',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(0, 82, 207, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1.5rem',
          zIndex: 1000,
        }}
      >
        <IconPlus size={28} />
      </ActionIcon>

      {/* Overdue Tasks Warning */}
      <Modal
        opened={overdueWarningOpened}
        onClose={() => setOverdueWarningOpened(false)}
        title="⚠️ Overdue Tasks"
        centered
      >
        <Stack gap="md">
          <Text style={{ color: 'var(--text)' }}>
            You have <strong>{overdueTasks.length}</strong> uncompleted task{overdueTasks.length !== 1 ? 's' : ''} from previous days:
          </Text>
          <Stack gap="xs">
            {overdueTasks.map((t) => (
              <Group
                key={t.id}
                gap="sm"
                style={{
                  backgroundColor: '#fde8e8',
                  borderRadius: '0.5rem',
                  padding: '0.5rem 0.75rem',
                }}
              >
                <Text size="sm" fw={500} c="#ba1a1a" style={{ flex: 1 }}>
                  {t.title}
                </Text>
                {t.dueDate && (
                  <Text size="xs" c="#ba1a1a">
                    Due {t.dueDate}
                  </Text>
                )}
              </Group>
            ))}
          </Stack>
          <Text size="xs" style={{ color: 'var(--text-3)' }}>
            These tasks have not been removed. Please review and update them.
          </Text>
          <Button onClick={() => setOverdueWarningOpened(false)} fullWidth>
            Got it
          </Button>
        </Stack>
      </Modal>

      {/* Focus Session Modal */}
      <FocusSessionModal opened={focusModalOpened} onClose={() => setFocusModalOpened(false)} />

      {/* Clear All Confirmation Modal */}
      <Modal
        opened={clearConfirmOpened}
        onClose={() => setClearConfirmOpened(false)}
        title="Clear tasks"
        centered
      >
        <Stack gap="lg">
          <Text style={{ color: 'var(--text)' }}>
            Delete all <strong>{filteredTasks.length}</strong>{' '}
            <strong>{filter === 'all' ? '' : filter}</strong> task{filteredTasks.length !== 1 ? 's' : ''}? This cannot be undone.
          </Text>
          <Group justify="flex-end">
            <Button variant="light" onClick={() => setClearConfirmOpened(false)} disabled={clearing}>
              Cancel
            </Button>
            <Button color="red" onClick={handleClearAll} loading={clearing}>
              Delete all
            </Button>
          </Group>
        </Stack>
      </Modal>
    </AppLayout>
  )
}
