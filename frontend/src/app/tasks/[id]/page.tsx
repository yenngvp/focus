'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  Stack,
  Text,
  Group,
  Box,
  Button,
  Card,
  Badge,
  Avatar,
  Input,
  Checkbox,
  Center,
  Loader,
  ActionIcon,
  Modal,
} from '@mantine/core'
import {
  IconArrowLeft,
  IconEdit,
  IconTrash,
  IconCalendar,
  IconPlus,
} from '@tabler/icons-react'
import {
  Task,
  getTask,
  deleteTask,
  createSubtask,
  updateSubtask,
  deleteSubtask,
  toggleTaskComplete,
} from '@/lib/api'
import { AppLayout } from '@/components/AppLayout'
import { getUser } from '@/lib/auth'
import { FocusSessionModal } from '@/components/FocusSessionModal'
import { PriorityBadge } from '@/components/PriorityBadge'
import dayjs from 'dayjs'

export default function TaskDetailPage() {
  const params = useParams()
  const router = useRouter()
  const taskId = parseInt(params.id as string)
  const user = getUser()

  const [task, setTask] = useState<Task | null>(null)
  const [loading, setLoading] = useState(true)
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('')
  const [addingSubtask, setAddingSubtask] = useState(false)
  const [focusModalOpened, setFocusModalOpened] = useState(false)
  const [deleteConfirmOpened, setDeleteConfirmOpened] = useState(false)

  useEffect(() => {
    loadTask()
  }, [taskId])

  const loadTask = async () => {
    try {
      setLoading(true)
      const data = await getTask(taskId)
      setTask(data)
    } catch (error) {
      console.error('Failed to load task:', error)
      router.push('/tasks')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleComplete = async () => {
    if (!task) return
    try {
      const updated = await toggleTaskComplete(task.id)
      setTask(updated)
    } catch (error) {
      console.error('Failed to toggle task:', error)
    }
  }

  const handleAddSubtask = async () => {
    if (!task || !newSubtaskTitle.trim()) return
    try {
      await createSubtask(task.id, newSubtaskTitle)
      setNewSubtaskTitle('')
      setAddingSubtask(false)
      await loadTask()
    } catch (error) {
      console.error('Failed to add subtask:', error)
    }
  }

  const handleToggleSubtask = async (subtaskId: number, isCompleted: boolean) => {
    try {
      await updateSubtask(subtaskId, { isCompleted: !isCompleted })
      await loadTask()
    } catch (error) {
      console.error('Failed to update subtask:', error)
    }
  }

  const handleDeleteSubtask = async (subtaskId: number) => {
    try {
      await deleteSubtask(subtaskId)
      await loadTask()
    } catch (error) {
      console.error('Failed to delete subtask:', error)
    }
  }

  const handleDeleteTask = async () => {
    try {
      await deleteTask(taskId)
      router.push('/tasks')
    } catch (error) {
      console.error('Failed to delete task:', error)
    }
  }

  if (loading) {
    return (
      <AppLayout>
        <Center h="60vh">
          <Loader size="lg" color="blue" />
        </Center>
      </AppLayout>
    )
  }

  if (!task) {
    return (
      <AppLayout>
        <Center h="60vh">
          <Text c="red">Task not found</Text>
        </Center>
      </AppLayout>
    )
  }

  return (
    <AppLayout>
      <Stack gap="2rem">
        {/* Header */}
        <Group justify="space-between">
          <ActionIcon
            onClick={() => router.back()}
            variant="subtle"
            color="blue"
            size="lg"
          >
            <IconArrowLeft size={24} />
          </ActionIcon>
          <Text
            style={{
              fontSize: '1.25rem',
              fontWeight: 700,
              fontFamily: 'Manrope, sans-serif',
              color: 'var(--text)',
            }}
          >
            FocusOn
          </Text>
          <ActionIcon
            onClick={() => router.push(`/tasks/${task.id}/edit`)}
            variant="subtle"
            color="blue"
            size="lg"
          >
            <IconEdit size={24} />
          </ActionIcon>
        </Group>

        {/* Hero Card */}
        <Card
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '0.75rem',
            padding: '1.5rem',
          }}
        >
          <Stack gap="lg">
            <Group justify="space-between" align="flex-start">
              <PriorityBadge priority={task.priority} />
            </Group>

            <Text
              style={{
                fontSize: '1.75rem',
                fontWeight: 700,
                fontFamily: 'Manrope, sans-serif',
                color: 'var(--text)',
              }}
            >
              {task.title}
            </Text>

            {task.description && (
              <Stack gap="xs">
                <Text
                  size="xs"
                  fw={700}
                  style={{ color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}
                >
                  Description
                </Text>
                <Text size="sm" style={{ color: 'var(--text)', lineHeight: 1.6 }}>
                  {task.description}
                </Text>
              </Stack>
            )}
          </Stack>
        </Card>

        {/* Key Deliverables */}
        <Stack gap="sm">
          <Group justify="space-between">
            <Text
              fw={700}
              style={{ color: 'var(--text)', fontSize: '1.125rem',
                textTransform: 'uppercase',
                letterSpacing: '0.5px', }}
            >
              Key Deliverables
            </Text>
            <button
              onClick={() => setAddingSubtask(true)}
              style={{
                background: 'none',
                border: 'none',
                color: '#0052cf',
                cursor: 'pointer',
                fontSize: '0.875rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <IconPlus size={16} /> Add Subtask
            </button>
          </Group>

          {addingSubtask && (
            <Group gap="xs" mb="md">
              <Input
                placeholder="New subtask..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddSubtask()
                }}
                styles={{
                  input: {
                    backgroundColor: 'var(--surface-low)',
                    border: 'none',
                    flex: 1,
                  },
                }}
              />
              <Button
                onClick={handleAddSubtask}
                size="sm"
                style={{
                  backgroundColor: '#0052cf',
                  color: '#ffffff',
                }}
              >
                Save
              </Button>
              <Button
                onClick={() => setAddingSubtask(false)}
                size="sm"
                variant="light"
              >
                Cancel
              </Button>
            </Group>
          )}

          {task.subtasks.length === 0 ? (
            <Text size="sm" style={{ color: 'var(--text-3)', fontStyle: 'italic' }}>
              No subtasks yet. Add one to break down your task!
            </Text>
          ) : (
            <Stack gap="xs">
              {task.subtasks.map((subtask) => (
                <Group
                  key={subtask.id}
                  gap="sm"
                  style={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.5rem',
                    padding: '0.75rem 1rem',
                  }}
                >
                  <Checkbox
                    checked={subtask.isCompleted}
                    onChange={() => handleToggleSubtask(subtask.id, subtask.isCompleted)}
                  />
                  <Text
                    size="sm"
                    style={{
                      flex: 1,
                      textDecoration: subtask.isCompleted ? 'line-through' : 'none',
                      color: subtask.isCompleted ? '#a6aad7' : '#272b51',
                    }}
                  >
                    {subtask.title}
                  </Text>
                  <ActionIcon
                    onClick={() => handleDeleteSubtask(subtask.id)}
                    variant="subtle"
                    color="red"
                    size="sm"
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              ))}
            </Stack>
          )}
        </Stack>

        {/* Action Buttons */}
        <Group grow>
          <Button
            onClick={handleToggleComplete}
            style={{
              background: 'linear-gradient(135deg, #0052cf, #799dff)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '1.5rem',
              fontWeight: 600,
              height: '2.75rem',
            }}
          >
            {task.isCompleted ? 'Mark as Incomplete' : 'Mark as Complete'}
          </Button>
          <Button
            onClick={() => setFocusModalOpened(true)}
            style={{
              backgroundColor: '#dfe0ff',
              color: 'var(--text)',
              border: 'none',
              borderRadius: '1.5rem',
              fontWeight: 600,
              height: '2.75rem',
            }}
          >
            Start Focus
          </Button>
        </Group>

        {/* Metadata Section */}
        <Card
          style={{
            backgroundColor: 'var(--surface-low)',
            border: 'none',
            borderRadius: '0.75rem',
            padding: '1.5rem',
          }}
        >
          <Stack gap="lg">
            {task.dueDate && (
              <Stack gap="xs">
                <Group gap="xs">
                  <IconCalendar size={18} color="#70749e" />
                  <Text size="xs" fw={700} style={{ color: 'var(--text-2)', letterSpacing: "0.05em" }} tt="uppercase">
                    Due Date
                  </Text>
                </Group>
                <Text size="sm" fw={600} style={{ color: 'var(--text)' }}>
                  {dayjs(task.dueDate).format('MMMM D, YYYY')}
                </Text>
              </Stack>
            )}

            {task.categories.length > 0 && (
              <Stack gap="xs">
                <Text size="xs" fw={700} style={{ color: 'var(--text-2)', letterSpacing: "0.05em" }} tt="uppercase">
                  Categories
                </Text>
                <Group gap="xs">
                  {task.categories.map((cat) => (
                    <Badge
                      key={cat.id}
                      style={{
                        backgroundColor: cat.color || '#e8eeff',
                        color: 'var(--text)',
                      }}
                    >
                      {cat.name}
                    </Badge>
                  ))}
                </Group>
              </Stack>
            )}

            <Stack gap="xs">
              <Text size="xs" fw={700} style={{ color: 'var(--text-2)', letterSpacing: "0.05em" }} tt="uppercase">
                Owner
              </Text>
              <Group gap="sm">
                <Avatar name={user?.name || 'U'} color="blue" size="md" radius="xl" />
                <Stack gap={0}>
                  <Text size="sm" fw={600} style={{ color: 'var(--text)' }}>
                    {user?.name || 'User'}
                  </Text>
                </Stack>
              </Group>
            </Stack>
          </Stack>
        </Card>

        {/* Delete Task */}
        <Card
          style={{
            backgroundColor: '#fde8e8',
            border: 'none',
            borderRadius: '0.75rem',
            padding: '1.5rem',
          }}
        >
          <Group justify="space-between" align="center">
            <Stack gap="xs">
              <Group gap="sm">
                <IconTrash size={20} color="#ba1a1a" />
                <Stack gap={0}>
                  <Text fw={600} c="#ba1a1a">
                    Delete Task
                  </Text>
                  <Text size="xs" c="#ba1a1a">
                    Cannot be undone
                  </Text>
                </Stack>
              </Group>
            </Stack>
            <Button
              onClick={() => setDeleteConfirmOpened(true)}
              color="red"
              variant="light"
            >
              Delete
            </Button>
          </Group>
        </Card>
      </Stack>

      {/* Focus Session Modal */}
      <FocusSessionModal opened={focusModalOpened} onClose={() => setFocusModalOpened(false)} task={task} />

      {/* Delete Confirmation Modal */}
      <Modal
        opened={deleteConfirmOpened}
        onClose={() => setDeleteConfirmOpened(false)}
        title="Delete Task"
        centered
      >
        <Stack gap="lg">
          <Text style={{ color: 'var(--text)' }}>
            Are you sure you want to delete this task? This action cannot be undone.
          </Text>
          <Group justify="flex-end">
            <Button variant="light" onClick={() => setDeleteConfirmOpened(false)}>
              Cancel
            </Button>
            <Button color="red" onClick={handleDeleteTask}>
              Delete Task
            </Button>
          </Group>
        </Stack>
      </Modal>
    </AppLayout>
  )
}
