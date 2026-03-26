'use client'

import {
  AppShell,
  Group,
  Stack,
  Text,
  Box,
  ActionIcon,
  Avatar,
  Button,
  Center,
} from '@mantine/core'
import { useMediaQuery } from '@mantine/hooks'
import { useRouter, usePathname } from 'next/navigation'
import { ReactNode, useMemo } from 'react'
import { IconChecks, IconSettings, IconLogout } from '@tabler/icons-react'
import { getUser, clearAuth } from '@/lib/auth'

interface AppLayoutProps {
  children: ReactNode
}

const NAVBAR_WIDTH = 240

export const AppLayout = ({ children }: AppLayoutProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const isDesktop = useMediaQuery('(min-width: 768px)', true, { getInitialValueInEffect: false })
  const isMobile = !isDesktop
  const user = useMemo(() => getUser(), [])

  const handleLogout = () => {
    clearAuth()
    router.push('/login')
  }

  const navItems = [
    { label: 'Tasks', icon: IconChecks, href: '/tasks', active: pathname === '/tasks' || pathname?.startsWith('/tasks/') },
    { label: 'Settings', icon: IconSettings, href: '/settings', active: pathname === '/settings' },
  ]

  /* ── Mobile layout ────────────────────────────────────────── */
  if (isMobile) {
    return (
      <AppShell
        header={{ height: 60 }}
        footer={{ height: 70 }}
        styles={{
          root: { backgroundColor: 'transparent' },
          main: {
            backgroundColor: 'transparent',
            padding: '1rem',
            // Manually account for the fixed header height + notch + footer + bottom safe area
            paddingTop: 'calc(60px + env(safe-area-inset-top) + 0.75rem)',
            paddingBottom: 'calc(70px + env(safe-area-inset-bottom) + 1rem)',
          },
        }}
      >
        {/* Fixed header that covers the notch */}
        <AppShell.Header
          style={{
            backgroundColor: 'var(--nav-bg)',
            borderBottom: '1px solid var(--nav-border)',
            // Height grows to cover the status-bar/notch area
            height: 'calc(60px + env(safe-area-inset-top))',
            // Push text below the notch
            paddingTop: 'env(safe-area-inset-top)',
            paddingLeft: '1.25rem',
            paddingRight: '1.25rem',
            display: 'flex',
            alignItems: 'flex-end',
            transition: 'background-color 0.2s ease, border-color 0.2s ease',
          }}
        >
          <Group justify="space-between" w="100%" pb="0.75rem">
            <Text fw={700} size="lg" style={{ fontFamily: 'Manrope, sans-serif', color: 'var(--text)' }}>
              FocusOn
            </Text>
          </Group>
        </AppShell.Header>

        <AppShell.Main>{children}</AppShell.Main>

        {/* Bottom nav with home-indicator padding */}
        <AppShell.Footer
          style={{
            backgroundColor: 'var(--nav-bg)',
            borderTop: '1px solid var(--nav-border)',
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'center',
            paddingTop: '0.5rem',
            paddingLeft: '1rem',
            paddingRight: '1rem',
            paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))',
            transition: 'background-color 0.2s ease',
          }}
        >
          {navItems.map((item) => (
            <Stack
              key={item.href}
              align="center"
              gap={2}
              onClick={() => router.push(item.href)}
              style={{ cursor: 'pointer' }}
            >
              <ActionIcon
                variant="subtle"
                size="lg"
                style={{ color: item.active ? 'var(--nav-act)' : 'var(--nav-inact)' }}
                aria-label={item.label}
              >
                <item.icon size={24} />
              </ActionIcon>
              <Text size="xs" fw={item.active ? 600 : 400} style={{ color: item.active ? 'var(--nav-act)' : 'var(--nav-inact)' }}>
                {item.label}
              </Text>
            </Stack>
          ))}
        </AppShell.Footer>
      </AppShell>
    )
  }

  /* ── Desktop layout ───────────────────────────────────────── */
  return (
    <AppShell
      navbar={{
        width: NAVBAR_WIDTH,
        breakpoint: 'md',
        collapsed: { mobile: true, desktop: false },
      }}
      styles={{
        root: { backgroundColor: 'transparent' },
        main: {
          backgroundColor: 'transparent',
          // Manually compute left padding so we DON'T override Mantine's navbar offset.
          // Mantine sets padding-left = navbar-width + default spacing; we replicate that.
          paddingTop: '2rem',
          paddingRight: '2rem',
          paddingBottom: '2rem',
          paddingLeft: `calc(${NAVBAR_WIDTH}px + 2rem)`,
        },
      }}
    >
      {/* ── Sidebar ── */}
      <AppShell.Navbar
        style={{
          backgroundColor: 'var(--surface-low)',
          borderRight: '1px solid var(--border)',
          padding: '2rem 1.25rem',
          transition: 'background-color 0.2s ease, border-color 0.2s ease',
        }}
      >
        <Stack justify="space-between" h="100%">
          <Stack gap="2rem">
            {/* Branding */}
            <Group gap="sm" px="0.25rem">
              <Box
                style={{
                  width: 36, height: 36,
                  backgroundColor: 'var(--accent)',
                  borderRadius: '0.625rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#ffffff', fontWeight: 700, fontSize: '1.1rem',
                  flexShrink: 0,
                }}
              >
                F
              </Box>
              <Text fw={700} size="md" style={{ fontFamily: 'Manrope, sans-serif', color: 'var(--text)' }}>
                FocusOn
              </Text>
            </Group>

            {/* Navigation */}
            <Stack gap="xs">
              {navItems.map((item) => (
                <Group
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  gap="sm"
                  style={{
                    padding: '0.625rem 0.875rem',
                    borderRadius: '0.75rem',
                    cursor: 'pointer',
                    backgroundColor: item.active ? 'var(--nav-act-bg)' : 'transparent',
                    transition: 'background-color 150ms ease',
                  }}
                >
                  <item.icon size={18} style={{ color: item.active ? 'var(--nav-act)' : 'var(--nav-inact)' }} />
                  <Text
                    size="sm"
                    fw={item.active ? 600 : 500}
                    style={{ color: item.active ? 'var(--nav-act)' : 'var(--nav-inact)' }}
                  >
                    {item.label}
                  </Text>
                </Group>
              ))}
            </Stack>
          </Stack>

          {/* User & Logout */}
          <Stack gap="sm">
            <Group gap="sm" px="0.25rem">
              <Avatar name={user?.name || 'User'} color="blue" size="sm" radius="xl" />
              <Stack gap={0} style={{ flex: 1, minWidth: 0 }}>
                <Text size="xs" fw={600} style={{ color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.name || 'User'}
                </Text>
                <Text size="xs" style={{ color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.email || ''}
                </Text>
              </Stack>
            </Group>
            <Button
              onClick={handleLogout}
              variant="light"
              color="red"
              leftSection={<IconLogout size={14} />}
              fullWidth
              size="xs"
              styles={{ root: { borderRadius: '0.75rem' } }}
            >
              Sign Out
            </Button>
          </Stack>
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main>
        <Center style={{ width: '100%' }}>
          <Box style={{ width: '100%', maxWidth: 860 }}>{children}</Box>
        </Center>
      </AppShell.Main>
    </AppShell>
  )
}
