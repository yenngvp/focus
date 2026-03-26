'use client'

import { createContext, useContext, useEffect, useState } from 'react'

export const ACCENT_COLORS = [
  { key: 'blue',    label: 'Focus Blue', light: '#0052cf', dark: '#58a6ff' },
  { key: 'purple',  label: 'Violet',     light: '#7c3aed', dark: '#a78bfa' },
  { key: 'teal',    label: 'Teal',       light: '#0891b2', dark: '#38bdf8' },
  { key: 'emerald', label: 'Emerald',    light: '#059669', dark: '#34d399' },
  { key: 'rose',    label: 'Rose',       light: '#e11d48', dark: '#fb7185' },
  { key: 'amber',   label: 'Amber',      light: '#d97706', dark: '#fbbf24' },
] as const

export type AccentKey = typeof ACCENT_COLORS[number]['key']

function applyAccent(key: AccentKey, isDark: boolean) {
  const color = ACCENT_COLORS.find((c) => c.key === key) ?? ACCENT_COLORS[0]
  const hex = isDark ? color.dark : color.light
  document.documentElement.style.setProperty('--accent', hex)
  document.documentElement.style.setProperty('--nav-act', hex)
}

interface ThemeContextType {
  isDark: boolean
  setDark: (value: boolean) => void
  accentKey: AccentKey
  setAccent: (key: AccentKey) => void
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  setDark: () => {},
  accentKey: 'blue',
  setAccent: () => {},
})

export const useTheme = () => useContext(ThemeContext)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDarkState] = useState(false)
  const [accentKey, setAccentKeyState] = useState<AccentKey>('blue')

  useEffect(() => {
    const dark = localStorage.getItem('focuson_dark_theme') === 'true'
    const accent = (localStorage.getItem('focuson_accent') ?? 'blue') as AccentKey
    setIsDarkState(dark)
    setAccentKeyState(accent)
    if (dark) document.documentElement.classList.add('dark')
    applyAccent(accent, dark)
  }, [])

  const setDark = (value: boolean) => {
    setIsDarkState(value)
    localStorage.setItem('focuson_dark_theme', String(value))
    if (value) document.documentElement.classList.add('dark')
    else document.documentElement.classList.remove('dark')
    applyAccent(accentKey, value)
  }

  const setAccent = (key: AccentKey) => {
    setAccentKeyState(key)
    localStorage.setItem('focuson_accent', key)
    applyAccent(key, isDark)
  }

  return (
    <ThemeContext.Provider value={{ isDark, setDark, accentKey, setAccent }}>
      {children}
    </ThemeContext.Provider>
  )
}
