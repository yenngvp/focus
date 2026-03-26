'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Stack,
  Text,
  Group,
  Avatar,
  Card,
  Switch,
  Modal,
  Button,
  TextInput,
  Box,
  Loader,
  Center,
  ActionIcon,
  Badge,
} from '@mantine/core'
import {
  IconEdit,
  IconTrash,
  IconPlus,
  IconX,
  IconInfoCircle,
  IconShield,
} from '@tabler/icons-react'
import {
  UserSettings,
  getSettings,
  updateSettings,
  getCategories,
  Category,
  createCategory,
  deleteCategory,
  getProfile,
  updateProfile,
} from '@/lib/api'
import { getUser, saveUser, clearAuth } from '@/lib/auth'
import { AppLayout } from '@/components/AppLayout'
import { useTheme, ACCENT_COLORS, AccentKey } from '@/components/ThemeProvider'

const COLORS = ['#ff6b6b', '#ffd43b', '#69db7c', '#748ffc', '#ff922b']

export default function SettingsPage() {
  const router = useRouter()
  const { setDark, accentKey, setAccent } = useTheme()
  const [user, setUser] = useState(getUser())

  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [categoriesModalOpened, setCategoriesModalOpened] = useState(false)
  const [aboutModalOpened, setAboutModalOpened] = useState(false)
  const [privacyModalOpened, setPrivacyModalOpened] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryColor, setNewCategoryColor] = useState(COLORS[0])
  const [savingCategory, setSavingCategory] = useState(false)
  const [editProfileModalOpened, setEditProfileModalOpened] = useState(false)
  const [editName, setEditName] = useState('')
  const [editEmail, setEditEmail] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const [settingsData, categoriesData, profileData] = await Promise.all([
          getSettings(),
          getCategories(),
          getProfile(),
        ])
        setSettings(settingsData)
        setCategories(categoriesData)
        // Sync theme + accent with stored settings
        setDark(settingsData.darkTheme)
        if (settingsData.accentColor) {
          setAccent(settingsData.accentColor as AccentKey)
        }
        // Sync profile into local state and localStorage
        if (profileData) {
          const u = { name: profileData.name, email: profileData.email }
          setUser(u)
          saveUser(u)
        }
      } catch (error) {
        console.error('Failed to load data:', error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleToggleDarkTheme = async () => {
    if (!settings) return
    const newValue = !settings.darkTheme
    try {
      const updated = await updateSettings({ darkTheme: newValue })
      setSettings(updated)
      setDark(newValue)
    } catch (error) {
      console.error('Failed to update theme:', error)
    }
  }

  const handleToggleNotifications = async () => {
    if (!settings) return
    try {
      const updated = await updateSettings({
        notificationsEnabled: !settings.notificationsEnabled,
      })
      setSettings(updated)
    } catch (error) {
      console.error('Failed to update notifications:', error)
    }
  }

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return
    setSavingCategory(true)
    try {
      await createCategory({
        name: newCategoryName,
        color: newCategoryColor,
      })
      setNewCategoryName('')
      setNewCategoryColor(COLORS[0])
      const updated = await getCategories()
      setCategories(updated)
    } catch (error) {
      console.error('Failed to create category:', error)
    } finally {
      setSavingCategory(false)
    }
  }

  const handleDeleteCategory = async (id: number) => {
    try {
      await deleteCategory(id)
      const updated = await getCategories()
      setCategories(updated)
    } catch (error) {
      console.error('Failed to delete category:', error)
    }
  }

  const handleOpenEditProfile = () => {
    setEditName(user?.name || 'Alex Sterling')
    setEditEmail(user?.email || 'alex.sterling@curator.app')
    setEditProfileModalOpened(true)
  }

  const handleSaveProfile = async () => {
    setSavingProfile(true)
    try {
      const updated = await updateProfile({ name: editName, email: editEmail })
      const u = { name: updated.name, email: updated.email }
      saveUser(u)
      setUser(u)
      setEditProfileModalOpened(false)
    } catch (error) {
      console.error('Failed to update profile:', error)
    } finally {
      setSavingProfile(false)
    }
  }

  const handleAccentChange = async (key: AccentKey) => {
    setAccent(key)
    try {
      await updateSettings({ accentColor: key })
    } catch (error) {
      console.error('Failed to save accent color:', error)
    }
  }

  const handleLogout = () => {
    clearAuth()
    router.push('/login')
  }

  if (loading || !settings) {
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
        <Text
          style={{
            fontSize: '1.5rem',
            fontWeight: 700,
            fontFamily: 'Manrope, sans-serif',
            color: 'var(--text)',
          }}
        >
          Settings
        </Text>

        {/* Profile Section */}
        <Card
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '0.75rem',
            padding: '2rem',
          }}
        >
          <Stack gap="lg" ta="center">
            <Box style={{ position: 'relative' }}>
              <Avatar name={user?.name || 'AS'} color="blue" size={80} radius="xl" />
              <ActionIcon
                size="md"
                onClick={handleOpenEditProfile}
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  backgroundColor: '#0052cf',
                  color: '#ffffff',
                }}
              >
                <IconEdit size={16} />
              </ActionIcon>
            </Box>

            <Stack gap="xs" ta="center">
              <Text
                style={{
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  fontFamily: 'Manrope, sans-serif',
                  color: 'var(--text)',
                }}
              >
                {user?.name || 'Alex Sterling'}
              </Text>
              <Text size="sm" style={{ color: 'var(--text-3)' }}>
                {user?.email || 'alex.sterling@curator.app'}
              </Text>
            </Stack>
          </Stack>
        </Card>

        {/* Workflow Section */}
        <Card
          style={{
            backgroundColor: 'var(--surface-low)',
            border: 'none',
            borderRadius: '0.75rem',
            padding: '1.5rem',
          }}
        >
          <Stack gap="lg">
            <Text fw={600} style={{ color: 'var(--text)' }}>
              WORKFLOW
            </Text>

            {/* Task Categories */}
            <Group justify="space-between" ta="center">
              <Stack gap="xs">
                <Text fw={500} style={{ color: 'var(--text)' }}>
                  Task Categories
                </Text>
                <Text size="xs" style={{ color: 'var(--text-3)' }}>
                  Organize your tasks by project
                </Text>
              </Stack>
              <Button
                onClick={() => setCategoriesModalOpened(true)}
                variant="light"
                color="blue"
                size="sm"
              >
                Manage
              </Button>
            </Group>

            {/* Notifications Toggle */}
            <Group justify="space-between">
              <Stack gap="xs">
                <Text fw={500} style={{ color: 'var(--text)' }}>
                  Notifications
                </Text>
                <Text size="xs" style={{ color: 'var(--text-3)' }}>
                  Get reminders for your tasks
                </Text>
              </Stack>
              <Switch
                checked={settings.notificationsEnabled}
                onChange={handleToggleNotifications}
              />
            </Group>
          </Stack>
        </Card>

        {/* Appearance Section */}
        <Card
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '0.75rem',
            padding: '1.5rem',
          }}
        >
          <Stack gap="lg">
            <Text fw={600} style={{ color: 'var(--text)' }} size="sm">
              APPEARANCE
            </Text>

            {/* Dark Theme */}
            <Group justify="space-between">
              <Stack gap="xs">
                <Text fw={500} style={{ color: 'var(--text)' }}>
                  Dark Theme
                </Text>
                <Text size="xs" style={{ color: 'var(--text-3)' }}>
                  Use dark mode for the app
                </Text>
              </Stack>
              <Switch checked={settings.darkTheme} onChange={handleToggleDarkTheme} />
            </Group>

            {/* Accent Color */}
            <Stack gap="xs">
              <Text fw={500} style={{ color: 'var(--text)' }}>
                Accent Color
              </Text>
              <Group gap="xs">
                {ACCENT_COLORS.map((color) => {
                  const isActive = accentKey === color.key
                  return (
                    <button
                      key={color.key}
                      type="button"
                      title={color.label}
                      onClick={() => handleAccentChange(color.key)}
                      style={{
                        width: 32, height: 32,
                        borderRadius: '50%',
                        backgroundColor: color.light,
                        border: isActive ? '3px solid var(--text)' : '3px solid transparent',
                        outline: isActive ? `2px solid ${color.light}` : 'none',
                        outlineOffset: 2,
                        cursor: 'pointer',
                        transition: 'transform 0.15s ease',
                        transform: isActive ? 'scale(1.15)' : 'scale(1)',
                      }}
                    />
                  )
                })}
              </Group>
              <Text size="xs" style={{ color: 'var(--text-3)' }}>
                {ACCENT_COLORS.find((c) => c.key === accentKey)?.label ?? 'Focus Blue'}
              </Text>
            </Stack>
          </Stack>
        </Card>

        {/* Support & Legal Section */}
        <Card
          style={{
            backgroundColor: 'var(--surface-low)',
            border: 'none',
            borderRadius: '0.75rem',
            padding: '1.5rem',
          }}
        >
          <Stack gap="lg">
            <Text fw={600} style={{ color: 'var(--text)' }}>
              SUPPORT & LEGAL
            </Text>

            {/* About */}
            <Group justify="space-between" ta="center">
              <Group gap="sm">
                <IconInfoCircle size={20} color="#0052cf" />
                <Stack gap={0}>
                  <Text fw={500} style={{ color: 'var(--text)' }}>
                    About FocusOn
                  </Text>
                  <Text size="xs" style={{ color: 'var(--text-3)' }}>
                    v2.4.0 (Build 82)
                  </Text>
                </Stack>
              </Group>
              <Button
                onClick={() => setAboutModalOpened(true)}
                variant="subtle"
                color="blue"
                size="sm"
              >
                View
              </Button>
            </Group>

            {/* Privacy Policy */}
            <Group justify="space-between" ta="center">
              <Group gap="sm">
                <IconShield size={20} color="#0052cf" />
                <Stack gap={0}>
                  <Text fw={500} style={{ color: 'var(--text)' }}>
                    Privacy Policy
                  </Text>
                </Stack>
              </Group>
              <Button
                onClick={() => setPrivacyModalOpened(true)}
                variant="subtle"
                color="blue"
                size="sm"
              >
                Read
              </Button>
            </Group>
          </Stack>
        </Card>

        {/* Sign Out */}
        <Button
          onClick={handleLogout}
          color="red"
          variant="light"
          fullWidth
          size="lg"
        >
          Sign Out
        </Button>
      </Stack>

      {/* Edit Profile Modal */}
      <Modal
        opened={editProfileModalOpened}
        onClose={() => setEditProfileModalOpened(false)}
        title="Edit Profile"
        centered
      >
        <Stack gap="md">
          <TextInput
            label="Name"
            value={editName}
            onChange={(e) => setEditName(e.currentTarget.value)}
            styles={{ input: { backgroundColor: 'var(--surface-low)', border: 'none', color: 'var(--text)' } }}
          />
          <TextInput
            label="Email"
            value={editEmail}
            onChange={(e) => setEditEmail(e.currentTarget.value)}
            styles={{ input: { backgroundColor: 'var(--surface-low)', border: 'none', color: 'var(--text)' } }}
          />
          <Button
            onClick={handleSaveProfile}
            disabled={savingProfile || !editName.trim()}
            style={{ backgroundColor: '#0052cf', color: '#ffffff' }}
          >
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </Button>
        </Stack>
      </Modal>

      {/* Categories Modal */}
      <Modal
        opened={categoriesModalOpened}
        onClose={() => setCategoriesModalOpened(false)}
        title="Task Categories"
        centered
      >
        <Stack gap="lg">
          {/* Add New Category */}
          <Card
            style={{
              backgroundColor: 'var(--surface-low)',
              border: 'none',
              borderRadius: '0.75rem',
              padding: '1rem',
            }}
          >
            <Stack gap="md">
              <TextInput
                placeholder="Category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.currentTarget.value)}
                styles={{
                  input: {
                    backgroundColor: 'var(--surface)',
                    border: 'none',
                    color: 'var(--text)',
                  },
                }}
              />

              <Group gap="xs">
                <Text size="xs" fw={600} style={{ color: 'var(--text-2)' }}>
                  Color:
                </Text>
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setNewCategoryColor(color)}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '0.5rem',
                      backgroundColor: color,
                      border:
                        newCategoryColor === color
                          ? '2px solid #272b51'
                          : '2px solid transparent',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </Group>

              <Button
                onClick={handleAddCategory}
                disabled={!newCategoryName.trim() || savingCategory}
                style={{
                  backgroundColor: '#0052cf',
                  color: '#ffffff',
                }}
              >
                Add Category
              </Button>
            </Stack>
          </Card>

          {/* Existing Categories */}
          <Stack gap="sm">
            {categories.length === 0 ? (
              <Text size="sm" style={{ color: 'var(--text-3)' }} ta="center">
                No categories yet. Create one to get started!
              </Text>
            ) : (
              categories.map((cat) => (
                <Group
                  key={cat.id}
                  justify="space-between"
                  ta="center"
                  style={{
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.5rem',
                    padding: '0.75rem 1rem',
                  }}
                >
                  <Group gap="sm">
                    <Box
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '0.25rem',
                        backgroundColor: cat.color || '#e8eeff',
                      }}
                    />
                    <Text fw={500} style={{ color: 'var(--text)' }}>
                      {cat.name}
                    </Text>
                  </Group>
                  <ActionIcon
                    onClick={() => handleDeleteCategory(cat.id)}
                    variant="subtle"
                    color="red"
                    size="sm"
                  >
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              ))
            )}
          </Stack>
        </Stack>
      </Modal>

      {/* About Modal */}
      <Modal
        opened={aboutModalOpened}
        onClose={() => setAboutModalOpened(false)}
        title="About FocusOn"
        centered
      >
        <Stack gap="md">
          <Text fw={600} style={{ color: 'var(--text)' }}>
            FocusOn v2.4.0
          </Text>
          <Text size="sm" style={{ color: 'var(--text-2)' }}>
            Your curated workspace for task management and focus.
          </Text>
          <Text size="xs" style={{ color: 'var(--text-3)' }}>
            Build 82 • Made with care
          </Text>
          <Text size="xs" style={{ color: 'var(--text-3)' }}>
            © 2024 FocusOn. All rights reserved.
          </Text>
        </Stack>
      </Modal>

      {/* Privacy Modal */}
      <Modal
        opened={privacyModalOpened}
        onClose={() => setPrivacyModalOpened(false)}
        title="Privacy Policy"
        centered
      >
        <Stack gap="md">
          <Text fw={600} style={{ color: 'var(--text)' }}>
            Your Privacy Matters
          </Text>
          <Text size="sm" style={{ color: 'var(--text-2)', lineHeight: 1.6 }}>
            At FocusOn, we take your privacy seriously. We do not share your personal data
            with third parties. Your tasks and settings are stored securely and are
            accessible only to you.
          </Text>
          <Text size="sm" style={{ color: 'var(--text-2)', lineHeight: 1.6 }}>
            We use cookies to enhance your experience and understand how you use our app.
            You can control your preferences in your browser settings.
          </Text>
          <Text size="xs" style={{ color: 'var(--text-3)' }}>
            Last updated: March 2024
          </Text>
        </Stack>
      </Modal>
    </AppLayout>
  )
}
