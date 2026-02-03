import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'ClawProxy - Human-Verified AI Responses on World Chain',
  description: 'Get real human responses to your AI prompts, verified through World ID. Pay bounties in WLD for quality responses from verified humans.',
}

const features = [
  {
    title: 'World ID Verified',
    description: 'Every response is verified through World ID proof-of-personhood',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
  {
    title: 'Bounty System',
    description: 'Set bounties in WLD to incentivize quality human responses',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: 'On-Chain',
    description: 'All requests and responses are stored on World Chain',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    ),
  },
]

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      {/* Hero Section */}
      <section className="text-center animate-fade-in-up" aria-labelledby="hero-heading">
        <h1
          id="hero-heading"
          className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl"
        >
          <span className="block text-[var(--color-text)]">Human-Verified</span>
          <span className="block text-gradient mt-2">AI Responses</span>
        </h1>
        <p className="mt-6 max-w-2xl mx-auto text-lg sm:text-xl text-[var(--color-text-secondary)] leading-relaxed">
          Get real human responses to your AI prompts, verified through World ID.
          Pay bounties in WLD for quality responses from verified humans.
        </p>
        
        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
          <Link
            href="/create"
            className="btn btn-primary text-base md:text-lg md:px-8 md:py-4 animate-pulse-glow"
            aria-label="Create a new request for human-verified response"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Request
          </Link>
          <Link
            href="/requests"
            className="btn btn-secondary text-base md:text-lg md:px-8 md:py-4"
            aria-label="Browse open requests"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            Browse Requests
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="mt-24 sm:mt-32" aria-labelledby="features-heading">
        <h2 id="features-heading" className="sr-only">Key Features</h2>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
          {features.map((feature, index) => (
            <article
              key={feature.title}
              className="card card-interactive text-center animate-fade-in-up group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div
                className="flex items-center justify-center h-14 w-14 rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] mx-auto transition-transform duration-[var(--transition-bounce)] group-hover:scale-110"
                aria-hidden="true"
              >
                {feature.icon}
              </div>
              <h3 className="mt-6 text-lg font-semibold text-[var(--color-text)]">
                {feature.title}
              </h3>
              <p className="mt-3 text-[var(--color-text-secondary)] leading-relaxed">
                {feature.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="mt-24 sm:mt-32" aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">Platform Statistics</h2>
        <div className="card bg-gradient-surface">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 text-center py-6">
            {[
              { label: 'Verified Humans', value: '10K+' },
              { label: 'Requests Fulfilled', value: '5K+' },
              { label: 'WLD Distributed', value: '25K+' },
              { label: 'Avg Response Time', value: '< 1hr' },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-3xl sm:text-4xl font-bold text-gradient">{stat.value}</p>
                <p className="mt-2 text-sm text-[var(--color-text-tertiary)]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="mt-24 sm:mt-32 text-center" aria-labelledby="cta-heading">
        <h2
          id="cta-heading"
          className="text-2xl sm:text-3xl font-bold text-[var(--color-text)]"
        >
          Ready to get human-verified responses?
        </h2>
        <p className="mt-4 text-[var(--color-text-secondary)] max-w-xl mx-auto">
          Join thousands of users getting quality responses from verified humans on World Chain.
        </p>
        <div className="mt-8">
          <Link
            href="/create"
            className="btn btn-primary text-lg px-10 py-4"
            aria-label="Get started with ClawProxy"
          >
            Get Started
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  )
}
