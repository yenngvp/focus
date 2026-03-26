'use client'

import { Task } from '@/lib/api'
import {
  Modal,
  Button,
  Stack,
  Group,
  Text,
  Center,
  Box,
  ActionIcon,
} from '@mantine/core'
import { useEffect, useRef, useState } from 'react'
import { notifications } from '@mantine/notifications'
import { IconPlayerPlay, IconPlayerPause, IconRotateClockwise, IconPlus, IconMinus } from '@tabler/icons-react'

interface FocusSessionModalProps {
  opened: boolean
  onClose: () => void
  task?: Task
  soundEnabled?: boolean
}

interface SoundProfile {
  id: string
  name: string
  play: (ctx: AudioContext) => void
}

const SOUNDS: SoundProfile[] = [
  {
    id: 'classic',
    name: 'Classic',
    play: (ctx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'sine'; osc.frequency.value = 800
      gain.gain.setValueAtTime(0.04, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05)
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.05)
    },
  },
  {
    id: 'soft',
    name: 'Soft',
    play: (ctx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'sine'; osc.frequency.value = 440
      gain.gain.setValueAtTime(0.02, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1)
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.1)
    },
  },
  {
    id: 'digital',
    name: 'Digital',
    play: (ctx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'square'; osc.frequency.value = 1000
      gain.gain.setValueAtTime(0.03, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.04)
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.04)
    },
  },
  {
    id: 'wood',
    name: 'Wood',
    play: (ctx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'triangle'; osc.frequency.value = 180
      gain.gain.setValueAtTime(0.08, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06)
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.06)
    },
  },
  {
    id: 'bell',
    name: 'Bell',
    play: (ctx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'sine'; osc.frequency.value = 880
      gain.gain.setValueAtTime(0.05, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.4)
    },
  },
  {
    id: 'deep',
    name: 'Deep',
    play: (ctx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'sine'; osc.frequency.value = 100
      gain.gain.setValueAtTime(0.1, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08)
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.08)
    },
  },
  {
    id: 'crystal',
    name: 'Crystal',
    play: (ctx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'sine'; osc.frequency.value = 1400
      gain.gain.setValueAtTime(0.03, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25)
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.25)
    },
  },
  {
    id: 'typewriter',
    name: 'Typewriter',
    play: (ctx) => {
      const bufferSize = ctx.sampleRate * 0.02
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1
      const source = ctx.createBufferSource()
      const gain = ctx.createGain()
      source.buffer = buffer
      source.connect(gain); gain.connect(ctx.destination)
      gain.gain.setValueAtTime(0.08, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02)
      source.start(ctx.currentTime)
    },
  },
  {
    id: 'metronome',
    name: 'Metronome',
    play: (ctx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'triangle'; osc.frequency.value = 600
      gain.gain.setValueAtTime(0.06, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03)
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.03)
    },
  },
  {
    id: 'bubble',
    name: 'Bubble',
    play: (ctx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain); gain.connect(ctx.destination)
      osc.type = 'sine'
      osc.frequency.setValueAtTime(400, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.12)
      gain.gain.setValueAtTime(0.04, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12)
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.12)
    },
  },
]

export const FocusSessionModal = ({
  opened,
  onClose,
  task,
  soundEnabled = true,
}: FocusSessionModalProps) => {
  const audioContextRef = useRef<AudioContext | null>(null)
  const selectedSoundRef = useRef<string>('classic')

  const [selectedSoundId, setSelectedSoundId] = useState('classic')
  const [focusMinutes, setFocusMinutes] = useState(25)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [isBreak, setIsBreak] = useState(false)

  // Stop timer and suspend audio when modal is closed
  useEffect(() => {
    if (!opened) {
      setIsRunning(false)
      audioContextRef.current?.suspend()
    }
  }, [opened])

  const canEditTime = !isRunning && !isBreak && secondsLeft === focusMinutes * 60

  const getAudioContext = (): AudioContext => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    return audioContextRef.current
  }

  const adjustTime = (delta: number) => {
    const newMinutes = Math.max(1, Math.min(90, focusMinutes + delta))
    setFocusMinutes(newMinutes)
    setSecondsLeft(newMinutes * 60)
  }

  const selectSound = (id: string) => {
    setSelectedSoundId(id)
    selectedSoundRef.current = id
    // Preview the sound on selection
    const ctx = getAudioContext()
    if (ctx.state === 'suspended') ctx.resume()
    const sound = SOUNDS.find((s) => s.id === id)
    if (sound) sound.play(ctx)
  }

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1)
        if (soundEnabled && !isBreak) {
          playTick()
        }
      }, 1000)
    } else if (secondsLeft === 0 && isRunning) {
      setIsRunning(false)
      playComplete()
      if (!isBreak) {
        notifications.show({
          title: '🎉 Focus session complete!',
          message: 'Time for a well-deserved break.',
          color: 'green',
          autoClose: 3000,
        })
        setIsBreak(true)
        setSecondsLeft(5 * 60)
        setTimeout(() => { onClose() }, 3000)
      }
    }

    return () => { if (interval) clearInterval(interval) }
  }, [isRunning, secondsLeft, isBreak, soundEnabled, onClose])

  const playTick = () => {
    try {
      const ctx = getAudioContext()
      const sound = SOUNDS.find((s) => s.id === selectedSoundRef.current) ?? SOUNDS[0]
      sound.play(ctx)
    } catch {
      // Audio context not available
    }
  }

  const playComplete = () => {
    try {
      const ctx = getAudioContext()
      const notes = [440, 554, 659, 880]
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain); gain.connect(ctx.destination)
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.2, ctx.currentTime + i * 0.2)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.2 + 0.2)
        osc.start(ctx.currentTime + i * 0.2)
        osc.stop(ctx.currentTime + i * 0.2 + 0.2)
      })
    } catch {
      // Audio context not available
    }
  }

  const toggleTimer = () => {
    if (!isRunning) {
      const ctx = getAudioContext()
      if (ctx.state === 'suspended') ctx.resume()
    }
    setIsRunning(!isRunning)
  }

  const resetTimer = () => {
    setIsRunning(false)
    setSecondsLeft(isBreak ? 5 * 60 : focusMinutes * 60)
  }

  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60
  const timeDisplay = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  const progress = isBreak ? 1 - secondsLeft / (5 * 60) : 1 - secondsLeft / (focusMinutes * 60)
  const gradientColor = isBreak ? '#fd9df6' : '#0052cf'

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      centered
      size="md"
      withCloseButton={false}
      closeOnClickOutside={false}
      styles={{ content: { backgroundColor: 'var(--bg)' } }}
    >
      <Stack gap="lg" ta="center" py="xl">
        <Text size="sm" fw={600} c='var(--text-2)' tt="uppercase" style={{ letterSpacing: '0.05em' }}>
          {isBreak ? '5-Minute Break' : 'Focus Session'}
        </Text>

        {/* Time adjustment */}
        {canEditTime && (
          <Group justify="center" gap="md">
            <ActionIcon onClick={() => adjustTime(-5)} disabled={focusMinutes <= 5} variant="light" color="blue" size="lg" radius="xl">
              <IconMinus size={16} />
            </ActionIcon>
            <Text size="xs" style={{ color: 'var(--text-3)' }} w={80} ta="center">{focusMinutes} min focus</Text>
            <ActionIcon onClick={() => adjustTime(5)} disabled={focusMinutes >= 90} variant="light" color="blue" size="lg" radius="xl">
              <IconPlus size={16} />
            </ActionIcon>
          </Group>
        )}

        {/* Sound selector */}
        {canEditTime && (
          <Stack gap="xs">
            <Text size="xs" fw={600} c='var(--text-2)' tt="uppercase" style={{ letterSpacing: '0.05em' }}>
              Tick Sound
            </Text>
            <Group justify="center" gap="xs" style={{ flexWrap: 'wrap' }}>
              {SOUNDS.map((sound) => (
                <button
                  key={sound.id}
                  type="button"
                  onClick={() => selectSound(sound.id)}
                  style={{
                    backgroundColor: selectedSoundId === sound.id ? '#0052cf' : '#e8eeff',
                    color: selectedSoundId === sound.id ? '#ffffff' : '#70749e',
                    border: 'none',
                    borderRadius: '1rem',
                    padding: '0.3rem 0.75rem',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 150ms ease',
                  }}
                >
                  {sound.name}
                </button>
              ))}
            </Group>
          </Stack>
        )}

        {/* Progress Ring */}
        <Center>
          <Box style={{ position: 'relative', width: 200, height: 200 }}>
            <svg width="200" height="200" style={{ position: 'absolute', top: 0, left: 0 }}>
              <circle cx="100" cy="100" r="90" fill="none" stroke="#e8eeff" strokeWidth="3" />
              <circle
                cx="100" cy="100" r="90" fill="none"
                stroke={gradientColor} strokeWidth="3"
                strokeDasharray={`${2 * Math.PI * 90}`}
                strokeDashoffset={`${2 * Math.PI * 90 * (1 - progress)}`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1s linear' }}
              />
            </svg>
            <Center style={{ position: 'absolute', inset: 0 }}>
              <Text fw={700} style={{ fontFamily: 'Manrope, sans-serif', color: 'var(--text)', fontSize: '3.5rem', lineHeight: 1 }}>
                {timeDisplay}
              </Text>
            </Center>
          </Box>
        </Center>

        {task && (
          <Text size="md" style={{ color: 'var(--text-2)' }} ta="center">{task.title}</Text>
        )}

        <Group grow w="100%">
          <Button
            onClick={toggleTimer}
            style={{
              background: `linear-gradient(135deg, ${isBreak ? '#8d3a8b' : '#0052cf'}, ${isBreak ? '#fd9df6' : '#799dff'})`,
              color: '#ffffff',
            }}
            leftSection={isRunning ? <IconPlayerPause size={18} /> : <IconPlayerPlay size={18} />}
          >
            {isRunning ? 'Pause' : 'Start'}
          </Button>
          <Button
            onClick={resetTimer}
            variant="default"
            style={{ backgroundColor: 'var(--surface-low)', color: 'var(--text)', border: '1px solid var(--border)' }}
            leftSection={<IconRotateClockwise size={18} />}
          >
            Reset
          </Button>
        </Group>

        <Text size="xs" style={{ color: 'var(--text-3)' }} ta="center">
          {isBreak ? 'Take a moment to refresh yourself.' : "Focus on what matters. You've got this."}
        </Text>

        <Button onClick={onClose} variant="subtle" color="gray" size="xs">
          Close
        </Button>
      </Stack>
    </Modal>
  )
}
