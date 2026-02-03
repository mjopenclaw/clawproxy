'use client'

import { useReadContract } from 'wagmi'
import { CLAWPROXY_ABI } from '@/lib/contracts'
import { CLAWPROXY_ADDRESS } from '@/lib/config'
import { RequestCard } from '@/components/RequestCard'
import Link from 'next/link'

export default function RequestsPage() {
  const { data: requestCount, isLoading } = useReadContract({
    address: CLAWPROXY_ADDRESS,
    abi: CLAWPROXY_ABI,
    functionName: 'requestCount',
  })

  const count = Number(requestCount || 0)
  const requestIds = Array.from({ length: count }, (_, i) => i + 1).reverse()

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-8"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Open Requests
        </h1>
        <Link
          href="/create"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
        >
          Create Request
        </Link>
      </div>

      {count === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 text-lg">
            No requests yet. Be the first to create one!
          </p>
          <Link
            href="/create"
            className="mt-4 inline-block px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Create Request
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {requestIds.map((id) => (
            <RequestCard key={id} requestId={id} />
          ))}
        </div>
      )}
    </div>
  )
}
