'use client'

import { memo } from 'react'
import { Request } from '@/lib/api'
import Link from 'next/link'

interface RequestCardProps {
  request: Request
}

function RequestCardComponent({ request }: RequestCardProps) {
  const isExpired = new Date(request.deadline) < new Date()
  const status = request.status === 'resolved' ? 'resolved' : isExpired ? 'expired' : 'open'

  const statusConfig = {
    resolved: {
      badge: 'badge badge-resolved',
      label: 'Resolved',
    },
    expired: {
      badge: 'badge badge-expired',
      label: 'Expired',
    },
    open: {
      badge: 'badge badge-open',
      label: 'Open',
    },
  }

  const currentStatus = statusConfig[status]

  return (
    <Link
      href={`/requests/${request.id}`}
      className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-bg)] rounded-2xl"
      aria-label={`View request #${request.id}: ${request.prompt.slice(0, 50)}... Bounty: ${request.bounty} WLD. Status: ${currentStatus.label}`}
    >
      <article className="card card-interactive group">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-semibold text-[var(--color-text)] group-hover:text-gradient transition-colors">
            Request #{request.id}
          </h3>
          <span className={currentStatus.badge} role="status">
            {currentStatus.label}
          </span>
        </div>
        
        <p className="text-[var(--color-text-secondary)] text-sm mb-4 line-clamp-2 leading-relaxed">
          {request.prompt}
        </p>
        
        <div className="flex justify-between items-center text-sm">
          <span className="font-medium text-gradient flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {request.bounty} WLD
          </span>
          <time
            className="text-[var(--color-text-tertiary)] flex items-center gap-1.5"
            dateTime={request.deadline}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {new Date(request.deadline).toLocaleDateString()}
          </time>
        </div>
      </article>
    </Link>
  )
}

// Memoize to prevent unnecessary re-renders
export const RequestCard = memo(RequestCardComponent)
