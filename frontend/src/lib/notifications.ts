import { Task } from './api'

export const requestNotificationPermission = async () => {
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }
}

export const checkReminders = (tasks: Task[]) => {
  if (typeof window === 'undefined') return

  const now = new Date()
  const today = now.toISOString().split('T')[0]

  tasks.forEach((task) => {
    if (!task.isCompleted && task.reminderTime && task.dueDate) {
      const firedKey = `reminder_fired_${task.id}`

      if (sessionStorage.getItem(firedKey)) return

      const [hours, minutes] = task.reminderTime.split(':').map(Number)
      const reminderDate = new Date()
      reminderDate.setHours(hours, minutes, 0, 0)

      if (now >= reminderDate && task.dueDate >= today) {
        sessionStorage.setItem(firedKey, 'true')

        if (Notification.permission === 'granted') {
          new Notification(`⏰ ${task.title}`, {
            body: "It's time to work on this task!",
            icon: '/favicon.ico',
          })
        }
      }
    }
  })
}
