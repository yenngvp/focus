import type { Metadata, Viewport } from 'next'
import { Manrope, Inter } from 'next/font/google'
import { MantineProvider, ColorSchemeScript } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { curatorTheme } from '@/theme/curator-theme'
import { ServiceWorkerRegistrar } from '@/components/ServiceWorkerRegistrar'
import { ThemeProvider } from '@/components/ThemeProvider'
// Mantine v7 requires these CSS imports — order matters
import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import '@mantine/dates/styles.css'
import './globals.css'

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700'],
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'FocusOn - Task Management',
  description: 'Your curated workspace for task management',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'FocusOn',
  },
  icons: {
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#3b1278',
  viewportFit: 'cover',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <head>
        <ColorSchemeScript />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="FocusOn" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {/* Apply dark class before paint to prevent flash */}
        <script dangerouslySetInnerHTML={{ __html: `try{var d=localStorage.getItem('focuson_dark_theme')==='true';if(d)document.documentElement.classList.add('dark');var a=localStorage.getItem('focuson_accent')||'blue';var m={'blue':{l:'#0052cf',d:'#58a6ff'},'purple':{l:'#7c3aed',d:'#a78bfa'},'teal':{l:'#0891b2',d:'#38bdf8'},'emerald':{l:'#059669',d:'#34d399'},'rose':{l:'#e11d48',d:'#fb7185'},'amber':{l:'#d97706',d:'#fbbf24'}};var c=(m[a]||m['blue'])[d?'d':'l'];document.documentElement.style.setProperty('--accent',c);document.documentElement.style.setProperty('--nav-act',c);}catch(e){}` }} />
      </head>
      <body>
        <MantineProvider theme={curatorTheme}>
          <Notifications />
          <ServiceWorkerRegistrar />
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </MantineProvider>
      </body>
    </html>
  )
}
