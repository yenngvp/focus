'use client'

import { Task } from '@/lib/api'
import { PriorityBadge } from './PriorityBadge'
import { Checkbox, Group, Stack, Text } from '@mantine/core'
import { IconCalendar } from '@tabler/icons-react'
import dayjs from 'dayjs'

interface TaskCardProps {
  task: Task
  onToggleComplete: (id: number) => void
  onClick: () => void
}

export const TaskCard = ({ task, onToggleComplete, onClick }: TaskCardProps) => {
  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation()
    onToggleComplete(task.id)
  }

  const isCompleted = task.isCompleted
  const dueDateFormatted = task.dueDate ? dayjs(task.dueDate).format('MMM D, YYYY') : null

  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: isCompleted ? 'var(--card-done)' : 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '0.75rem',
        padding: '1rem 1.25rem',
        cursor: 'pointer',
        transition: 'background-color 0.2s ease',
        opacity: isCompleted ? 0.75 : 1,
      }}
    >
      <Group justify="space-between" mb="0.75rem">
        <Group gap="xs">
          <PriorityBadge priority={task.priority} />
          {dueDateFormatted && (
            <Group gap={4} style={{ color: '#70749e', fontSize: '0.875rem' }}>
              <IconCalendar size={16} />
              <Text size="xs" style={{ color: 'var(--text-2)' }}>
                {dueDateFormatted}
              </Text>
            </Group>
          )}
        </Group>
      </Group>

      <Group>
        <Checkbox
          checked={isCompleted}
          onChange={handleCheckboxChange}
          onClick={(e) => e.stopPropagation()}
          style={{
            cursor: 'pointer',
          }}
        />
        <Text
          size="lg"
          fw={600}
          style={{
            color: 'var(--text)',
            flex: 1,
            textDecoration: isCompleted ? 'line-through' : 'none',
          }}
        >
          {task.title}
        </Text>
      </Group>
    </div>
  )
}
