'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Center,
  Stack,
  Card,
  TextInput,
  PasswordInput,
  Button,
  Text,
  Box,
  Alert,
  Group,
} from '@mantine/core'
import { login } from '@/lib/api'
import { saveAuth } from '@/lib/auth'
import { IconAlertCircle, IconLock } from '@tabler/icons-react'

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await login(username, password)
      saveAuth(response.access_token, response.user)
      router.push('/tasks')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Center h="100vh" style={{ backgroundColor: 'transparent' }}>
      <Card
        style={{
          width: '100%',
          maxWidth: 400,
          backgroundColor: 'var(--surface)',
          borderRadius: '1.5rem',
          padding: '2.5rem 2rem',
          boxShadow: '0 4px 16px rgba(39, 43, 81, 0.06)',
        }}
      >
        <Stack gap="lg">
          {/* Header */}
          <Stack gap="sm" align="center">
            <Text
              style={{
                fontSize: '2.5rem',
                fontWeight: 700,
                color: '#0052cf',
                fontFamily: 'Manrope, sans-serif',
              }}
            >
              FocusOn
            </Text>
            <Text size="sm" style={{ color: 'var(--text-2)' }}>
              Stay focused, get things done
            </Text>
          </Stack>

          {/* Error Alert */}
          {error && (
            <Alert
              color="red"
              icon={<IconAlertCircle size={16} />}
              title="Login Error"
              style={{ backgroundColor: '#fde8e8', borderColor: '#ba1a1a' }}
            >
              {error}
            </Alert>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <TextInput
                label="Username"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.currentTarget.value)}
                style={{
                  '--input-bg': '#f1efff',
                } as any}
                styles={{
                  input: {
                    backgroundColor: 'var(--surface-low)',
                    border: 'none',
                    color: 'var(--text)',
                    '&::placeholder': {
                      color: 'var(--text-3)',
                    },
                  },
                  label: {
                    fontWeight: 600,
                    color: 'var(--text)',
                    fontSize: '0.875rem',
                    marginBottom: '0.5rem',
                  },
                }}
              />

              <PasswordInput
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
                styles={{
                  input: {
                    backgroundColor: 'var(--surface-low)',
                    border: 'none',
                    color: 'var(--text)',
                    '&::placeholder': {
                      color: 'var(--text-3)',
                    },
                  },
                  label: {
                    fontWeight: 600,
                    color: 'var(--text)',
                    fontSize: '0.875rem',
                    marginBottom: '0.5rem',
                  },
                }}
              />

              <Button
                type="submit"
                fullWidth
                disabled={loading}
                style={{
                  background: 'linear-gradient(135deg, #0052cf, #799dff)',
                  color: '#ffffff',
                  fontWeight: 600,
                  height: '2.75rem',
                  borderRadius: '1.5rem',
                  border: 'none',
                }}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </Stack>
          </form>

        </Stack>
      </Card>
    </Center>
  )
}
