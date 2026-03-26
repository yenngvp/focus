'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  Stack,
  Text,
  TextInput,
  Button,
  Group,
  Select,
  Textarea,
  ActionIcon,
  Center,
  Loader,
  Card,
  Box,
} from '@mantine/core'
import { DateInput } from '@mantine/dates'
import { IconArrowLeft } from '@tabler/icons-react'
import { Task, getTask, updateTask, getCategories, Category, UpdateTaskPayload } from '@/lib/api'
import { AppLayout } from '@/components/AppLayout'
import dayjs from 'dayjs'

export default function EditTaskPage() {
  const params = useParams()
  const router = useRouter()
  const taskId = parseInt(params.id as string)

  const [task, setTask] = useState<Task | null>(null)
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [dueDate, setDueDate] = useState<Date | null>(null)
  const [reminderTime, setReminderTime] = useState('')
  const [description, setDescription] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [taskData, categoriesData] = await Promise.all([
          getTask(taskId),
          getCategories(),
        ])

        setTask(taskData)
        setTitle(taskData.title)
        setPriority(taskData.priority)
        setDueDate(taskData.dueDate ? new Date(taskData.dueDate) : null)
        setReminderTime(taskData.reminderTime || '')
        setDescription(taskData.description || '')
        if (taskData.categories.length > 0) {
          setSelectedCategory(taskData.categories[0].id.toString())
        }
        setCategories(categoriesData)
      } catch (error) {
        console.error('Failed to load data:', error)
        router.push('/tasks')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [taskId, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !task) return

    setSaving(true)
    try {
      const payload: UpdateTaskPayload = {
        title,
        priority,
        dueDate: dueDate ? dayjs(dueDate).format('YYYY-MM-DD') : undefined,
        reminderTime: reminderTime || undefined,
        description: description || undefined,
        categoryIds: selectedCategory ? [parseInt(selectedCategory)] : [],
      }
      await updateTask(task.id, payload)
      router.push(`/tasks/${task.id}`)
    } catch (error) {
      console.error('Failed to update task:', error)
    } finally {
      setSaving(false)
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
        <Group>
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
              fontSize: '1.5rem',
              fontWeight: 700,
              fontFamily: 'Manrope, sans-serif',
              color: 'var(--text)',
            }}
          >
            Edit Task
          </Text>
        </Group>

        {/* Form Card */}
        <Card
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '0.75rem',
            padding: '1.5rem',
          }}
        >
          <form onSubmit={handleSubmit}>
            <Stack gap="lg">
              {/* Task Title */}
              <TextInput
                label="TASK TITLE"
                placeholder="What do you need to do?"
                value={title}
                onChange={(e) => setTitle(e.currentTarget.value)}
                styles={{
                  input: {
                    backgroundColor: 'var(--surface-low)',
                    border: 'none',
                    color: 'var(--text)',
                    fontSize: '0.875rem',
                    '&::placeholder': {
                      color: 'var(--text-3)',
                    },
                  },
                  label: {
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--text-2)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '0.5rem',
                  },
                }}
              />

              {/* Priority Level */}
              <Stack gap="xs">
                <Text
                  size="xs"
                  fw={700}
                  style={{ color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}
                >
                  Priority Level
                </Text>
                <Group grow>
                  {(['low', 'medium', 'high'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPriority(p)}
                      style={{
                        backgroundColor: priority === p ? '#ffffff' : '#f1efff',
                        color: priority === p ? '#0052cf' : '#70749e',
                        border: 'none',
                        borderRadius: '0.75rem',
                        padding: '0.75rem',
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontSize: '0.875rem',
                        transition: 'all 150ms ease',
                        position: 'relative',
                      }}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                      {priority === p && (
                        <Box
                          style={{
                            position: 'absolute',
                            left: '0.75rem',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            width: 8,
                            height: 8,
                            borderRadius: '50%',
                            backgroundColor: '#0052cf',
                          }}
                        />
                      )}
                    </button>
                  ))}
                </Group>
              </Stack>

              {/* Due Date */}
              <DateInput
                label="DUE DATE"
                placeholder="Pick a date"
                value={dueDate}
                onChange={setDueDate}
                styles={{
                  input: {
                    backgroundColor: 'var(--surface-low)',
                    border: 'none',
                    color: 'var(--text)',
                    fontSize: '0.875rem',
                  },
                  label: {
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--text-2)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '0.5rem',
                  },
                }}
              />

              {/* Reminder Time */}
              <Stack gap="xs">
                <Text
                  size="xs"
                  fw={700}
                  style={{ color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}
                >
                  Reminder Time
                </Text>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.currentTarget.value)}
                  style={{
                    backgroundColor: 'var(--surface-low)',
                    border: 'none',
                    borderRadius: '0.5rem',
                    padding: '0.75rem',
                    color: 'var(--text)',
                    fontSize: '0.875rem',
                  }}
                />
              </Stack>

              {/* Description */}
              <Textarea
                label="DETAILED DESCRIPTION"
                placeholder="Add more details about this task..."
                value={description}
                onChange={(e) => setDescription(e.currentTarget.value)}
                minRows={4}
                styles={{
                  input: {
                    backgroundColor: 'var(--surface-low)',
                    border: 'none',
                    color: 'var(--text)',
                    fontSize: '0.875rem',
                    '&::placeholder': {
                      color: 'var(--text-3)',
                    },
                  },
                  label: {
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--text-2)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '0.5rem',
                  },
                }}
              />

              {/* Project Category */}
              <Select
                label="PROJECT"
                placeholder="Select a project"
                data={categories.map((c) => ({ value: c.id.toString(), label: c.name }))}
                value={selectedCategory}
                onChange={setSelectedCategory}
                clearable
                styles={{
                  input: {
                    backgroundColor: 'var(--surface-low)',
                    border: 'none',
                    color: 'var(--text)',
                    fontSize: '0.875rem',
                  },
                  label: {
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: 'var(--text-2)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    marginBottom: '0.5rem',
                  },
                  dropdown: {
                    backgroundColor: 'var(--surface)',
                  },
                }}
              />

              {/* Action Buttons */}
              <Group grow pt="lg">
                <Button
                  style={{
                    background: 'linear-gradient(135deg, #8d3a8b, #fd9df6)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '1.5rem',
                    fontWeight: 600,
                    height: '2.75rem',
                  }}
                  disabled={saving}
                >
                  Start Focus
                </Button>
                <Button
                  type="submit"
                  disabled={saving || !title.trim()}
                  style={{
                    background: 'linear-gradient(135deg, #0052cf, #799dff)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '1.5rem',
                    fontWeight: 600,
                    height: '2.75rem',
                  }}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </Group>

              {/* Discard Button */}
              <Center>
                <button
                  onClick={() => router.back()}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#0052cf',
                    cursor: 'pointer',
                    fontSize: '0.875rem',
                    fontWeight: 500,
                  }}
                >
                  Discard Changes
                </button>
              </Center>
            </Stack>
          </form>
        </Card>
      </Stack>
    </AppLayout>
  )
}
