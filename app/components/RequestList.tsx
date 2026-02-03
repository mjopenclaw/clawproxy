'use client'

import { useRequests } from '@/hooks'
import { RequestCard } from './RequestCard'
import Link from 'next/link'

/**
 * 요청 목록 컴포넌트 (Suspense 내부에서 사용)
 * useSuspenseQuery로 데이터를 가져오므로 data는 항상 존재
 */
export function RequestList() {
  const { data: requests } = useRequests()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-[var(--color-text)]">Open Requests</h1>
          <p className="mt-1 text-[var(--color-text-secondary)]">
            {requests.length} {requests.length === 1 ? 'request' : 'requests'} available
          </p>
        </div>
        <Link href="/create" className="btn btn-primary">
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
              d="M12 4v16m8-8H4"
            />
          </svg>
          <span className="hidden sm:inline">Create Request</span>
          <span className="sm:hidden">Create</span>
        </Link>
      </div>

      {requests.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {requests.map((request, index) => (
            <div
              key={request.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <RequestCard request={request} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="card text-center py-16 animate-fade-in-up">
      <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-[var(--color-surface-hover)] flex items-center justify-center">
        <svg
          className="w-10 h-10 text-[var(--color-text-tertiary)]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-[var(--color-text)] mb-2">No requests yet</h2>
      <p className="text-[var(--color-text-secondary)] mb-8 max-w-md mx-auto">
        Be the first to create a request and get human-verified responses from the community.
      </p>
      <Link href="/create" className="btn btn-primary">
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
            d="M12 4v16m8-8H4"
          />
        </svg>
        Create First Request
      </Link>
    </div>
  )
}
