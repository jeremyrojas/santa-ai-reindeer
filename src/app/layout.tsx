import './globals.css'
import type { Metadata, Viewport } from 'next'
import '../styles/quiz.css'
import '../styles/share-modal.css'
import '../styles/mascot.css'
import { Bricolage_Grotesque } from 'next/font/google'
import { Analytics } from '@vercel/analytics/react'
import { VisitTracker } from '@/components/VisitTracker'
import { INTRO_TEXT, QUIZ_CONFIG } from '@/lib/quiz-content'
import { shareImageUrl } from '@/lib/share-image'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
})

const SITE_NAME = "Santa's AI Reindeer Quiz"

export const metadata: Metadata = {
  metadataBase: new URL(QUIZ_CONFIG.shareBaseUrl),
  title: SITE_NAME,
  description: 'Find out which of Santa\'s Reindeer matches your AI Coding style!',
  openGraph: {
    type: 'website',
    title: INTRO_TEXT.title,
    description: INTRO_TEXT.description,
    url: '/',
    siteName: SITE_NAME,
    images: [
      {
        url: shareImageUrl('home'),
        width: 1200,
        height: 630,
        alt: 'Santa with a laptop, surrounded by his nine AI reindeer',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: INTRO_TEXT.title,
    description: INTRO_TEXT.description,
    images: [shareImageUrl('home')],
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=2026' },
      { url: '/favicon-16x16.png?v=2026', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png?v=2026', sizes: '32x32', type: 'image/png' }
    ],
    shortcut: '/favicon.ico?v=2026',
    apple: '/apple-touch-icon.png?v=2026',
    other: [
      { rel: 'apple-touch-icon', url: '/apple-touch-icon.png?v=2026' },
      { rel: 'manifest', url: '/site.webmanifest' }
    ]
  }
}

export const viewport: Viewport = {
  themeColor: '#0C2B26',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={bricolage.className} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <div className="snow-overlay" />
        {children}
        <VisitTracker />
        <Analytics />
      </body>
    </html>
  )
}
