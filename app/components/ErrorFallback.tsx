'use client'

import { FallbackProps } from 'react-error-boundary'

export function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div className="card text-center py-12 animate-fade-in-up" role="alert">
      <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[var(--color-error-soft)] flex items-center justify-center">
        <svg
          className="w-8 h-8 text-[var(--color-error)]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>
      <p className="text-lg text-[var(--color-text)] mb-2">Something went wrong</p>
      <p className="text-[var(--color-text-secondary)] mb-6">
        {error.message || 'An unexpected error occurred'}
      </p>
      <button onClick={resetErrorBoundary} className="btn btn-primary">
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
        Try Again
      </button>
    </div>
  )
}
