import { Badge, BadgeProps } from '@mantine/core'

interface PriorityBadgeProps extends Omit<BadgeProps, 'children'> {
  priority: 'low' | 'medium' | 'high'
}

export const PriorityBadge = ({ priority, ...props }: PriorityBadgeProps) => {
  const config = {
    low:    { bg: 'var(--badge-low-bg)',  color: 'var(--badge-low-c)',  label: 'Low' },
    medium: { bg: 'var(--badge-med-bg)',  color: 'var(--badge-med-c)',  label: 'Medium' },
    high:   { bg: 'var(--badge-hi-bg)',   color: 'var(--badge-hi-c)',   label: 'High' },
  }

  const { bg, color, label } = config[priority]

  return (
    <Badge
      {...props}
      style={{
        backgroundColor: bg,
        color: color,
        fontSize: '0.625rem',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
      }}
    >
      {label}
    </Badge>
  )
}
