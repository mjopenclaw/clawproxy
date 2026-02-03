import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { ConnectButton } from '@/components/ConnectButton'
import Link from 'next/link'

const inter = Inter({ 
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const siteConfig = {
  name: 'ClawProxy',
  description: 'Get verified human responses for AI prompts on World Chain. Pay bounties in WLD for quality responses from verified humans through World ID.',
  url: 'https://clawproxy.world',
  ogImage: 'https://clawproxy.world/og-image.png',
  twitterHandle: '@clawproxy',
}

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} - Human-Verified AI Responses`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    'World ID',
    'AI responses',
    'human verification',
    'World Chain',
    'WLD bounty',
    'proof of personhood',
    'verified humans',
    'AI prompts',
    'decentralized',
    'Web3',
  ],
  authors: [{ name: 'ClawProxy Team' }],
  creator: 'ClawProxy',
  publisher: 'ClawProxy',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} - Human-Verified AI Responses`,
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: 'ClawProxy - Human-Verified AI Responses on World Chain',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${siteConfig.name} - Human-Verified AI Responses`,
    description: siteConfig.description,
    site: siteConfig.twitterHandle,
    creator: siteConfig.twitterHandle,
    images: [siteConfig.ogImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0f14' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className={`${inter.className} antialiased`}>
        <Providers>
          {/* Skip to main content link for accessibility */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-md focus:bg-[var(--color-primary)] focus:text-white"
          >
            Skip to main content
          </a>

          <header>
            <nav
              className="glass sticky top-0 z-50 border-b border-[var(--color-border-subtle)]"
              role="navigation"
              aria-label="Main navigation"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                  <div className="flex items-center gap-8">
                    <Link
                      href="/"
                      className="text-xl font-bold text-gradient transition-opacity hover:opacity-80 focus-visible:opacity-80"
                      aria-label="ClawProxy Home"
                    >
                      ClawProxy
                    </Link>
                    <div className="hidden sm:flex gap-1" role="menubar">
                      <Link
                        href="/requests"
                        className="px-4 py-2 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-hover)] transition-all duration-[var(--transition-fast)]"
                        role="menuitem"
                      >
                        Browse Requests
                      </Link>
                      <Link
                        href="/create"
                        className="px-4 py-2 rounded-lg text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-hover)] transition-all duration-[var(--transition-fast)]"
                        role="menuitem"
                      >
                        Create Request
                      </Link>
                    </div>
                  </div>
                  <ConnectButton />
                </div>
              </div>
            </nav>
          </header>

          <main id="main-content" className="min-h-screen bg-gradient-hero">
            {children}
          </main>

          <footer className="border-t border-[var(--color-border-subtle)] py-8 mt-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <p className="text-sm text-[var(--color-text-tertiary)]">
                  © {new Date().getFullYear()} ClawProxy. Built on World Chain.
                </p>
                <div className="flex gap-6">
                  <Link
                    href="/requests"
                    className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text)] transition-colors"
                  >
                    Requests
                  </Link>
                  <a
                    href="https://worldcoin.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-text)] transition-colors"
                  >
                    World ID
                  </a>
                </div>
              </div>
            </div>
          </footer>
        </Providers>
      </body>
    </html>
  )
}
