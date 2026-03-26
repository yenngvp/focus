'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { isAuthenticated } from '@/lib/auth'
import { Center, Loader } from '@mantine/core'

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated()) {
      router.push('/tasks')
    } else {
      router.push('/login')
    }
  }, [router])

  return (
    <Center h="100vh">
      <Loader size="lg" color="blue" />
    </Center>
  )
}
