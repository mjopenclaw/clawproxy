'use client'

export function RequestSkeleton() {
  return (
    <div className="card" aria-hidden="true">
      <div className="flex justify-between items-start mb-3">
        <div className="skeleton h-5 w-24" />
        <div className="skeleton h-6 w-16 rounded-full" />
      </div>
      <div className="skeleton h-4 w-full mb-2" />
      <div className="skeleton h-4 w-3/4 mb-4" />
      <div className="flex justify-between">
        <div className="skeleton h-4 w-20" />
        <div className="skeleton h-4 w-28" />
      </div>
    </div>
  )
}

export function RequestListSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div className="skeleton h-9 w-48" />
        <div className="skeleton h-10 w-32 rounded-lg" />
      </div>
      <div className="space-y-4" role="status" aria-label="Loading requests">
        {[1, 2, 3].map((i) => (
          <RequestSkeleton key={i} />
        ))}
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  )
}

export function RequestDetailSkeleton() {
  return (
    <div
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      role="status"
      aria-label="Loading request details"
    >
      <div className="card mb-8">
        <div className="flex justify-between items-start mb-4">
          <div className="skeleton h-8 w-40" />
          <div className="skeleton h-7 w-20 rounded-full" />
        </div>
        <div className="skeleton h-4 w-20 mb-3" />
        <div className="skeleton h-24 w-full rounded-lg mb-6" />
        <div className="grid grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-5 w-32" />
          ))}
        </div>
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  )
}
