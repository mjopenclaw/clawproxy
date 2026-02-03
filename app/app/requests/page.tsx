import { Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { RequestList } from '@/components/RequestList'
import { RequestListSkeleton } from '@/components/RequestSkeleton'
import { ErrorFallback } from '@/components/ErrorFallback'

export const metadata = {
  title: 'Open Requests - ClawProxy',
  description: 'Browse open requests for human-verified responses on ClawProxy.',
}

export default function RequestsPage() {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Suspense fallback={<RequestListSkeleton />}>
        <RequestList />
      </Suspense>
    </ErrorBoundary>
  )
}
