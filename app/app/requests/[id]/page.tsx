import { Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { RequestDetail } from '@/components/RequestDetail'
import { RequestDetailSkeleton } from '@/components/RequestSkeleton'
import { ErrorFallback } from '@/components/ErrorFallback'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function RequestDetailPage({ params }: PageProps) {
  const { id } = await params

  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Suspense fallback={<RequestDetailSkeleton />}>
        <RequestDetail id={id} />
      </Suspense>
    </ErrorBoundary>
  )
}
