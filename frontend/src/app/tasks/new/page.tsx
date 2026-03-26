'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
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
import { createTask, getCategories, Category } from '@/lib/api'
import { AppLayout } from '@/components/AppLayout'
import { FocusSessionModal } from '@/components/FocusSessionModal'
import dayjs from 'dayjs'

export default function NewTaskPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium')
  const [dueDate, setDueDate] = useState<Date | null>(null)
  const [reminderTime, setReminderTime] = useState('')
  const [description, setDescription] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(false)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [focusModalOpened, setFocusModalOpened] = useState(false)

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await getCategories()
        setCategories(data)
      } catch (error) {
        console.error('Failed to load categories:', error)
      } finally {
        setCategoriesLoading(false)
      }
    }
    loadCategories()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setLoading(true)
    try {
      await createTask({
        title,
        priority,
        dueDate: dueDate ? dayjs(dueDate).format('YYYY-MM-DD') : undefined,
        reminderTime: reminderTime || undefined,
        description: description || undefined,
        categoryIds: selectedCategory ? [parseInt(selectedCategory)] : [],
      })
      router.push('/tasks')
    } catch (error) {
      console.error('Failed to create task:', error)
    } finally {
      setLoading(false)
    }
  }

  if (categoriesLoading) {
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
            New Task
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
                      type="button"
                      onClick={() => setPriority(p)}
                      style={{
                        backgroundColor: priority === p ? '#0052cf' : '#f1efff',
                        color: priority === p ? '#ffffff' : '#70749e',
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
                  type="button"
                  onClick={() => setFocusModalOpened(true)}
                  style={{
                    background: 'linear-gradient(135deg, #8d3a8b, #fd9df6)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '1.5rem',
                    fontWeight: 600,
                    height: '2.75rem',
                  }}
                  disabled={loading}
                >
                  Start Focus
                </Button>
                <Button
                  type="submit"
                  disabled={loading || !title.trim()}
                  style={{
                    background: 'linear-gradient(135deg, #0052cf, #799dff)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '1.5rem',
                    fontWeight: 600,
                    height: '2.75rem',
                  }}
                >
                  {loading ? 'Saving...' : 'Save Task'}
                </Button>
              </Group>

              {/* Discard Button */}
              <Center>
                <button
                  type="button"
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

      <FocusSessionModal
        opened={focusModalOpened}
        onClose={() => setFocusModalOpened(false)}
      />
    </AppLayout>
  )
}
