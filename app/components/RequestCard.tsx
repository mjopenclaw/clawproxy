'use client'

import { useReadContract } from 'wagmi'
import { CLAWPROXY_ABI } from '@/lib/contracts'
import { CLAWPROXY_ADDRESS } from '@/lib/config'
import { formatEther } from 'viem'
import Link from 'next/link'

interface Request {
  requester: `0x${string}`
  prompt: string
  bounty: bigint
  deadline: bigint
  resolved: boolean
  selectedResponse: bigint
}

export function RequestCard({ requestId }: { requestId: number }) {
  const { data: request, isLoading } = useReadContract({
    address: CLAWPROXY_ADDRESS,
    abi: CLAWPROXY_ABI,
    functionName: 'getRequest',
    args: [BigInt(requestId)],
  })

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 animate-pulse">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
      </div>
    )
  }

  if (!request) return null

  const typedRequest = request as unknown as Request
  const isExpired = BigInt(Date.now()) / 1000n > typedRequest.deadline

  return (
    <Link href={`/requests/${requestId}`}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 hover:shadow-lg transition-shadow cursor-pointer">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-medium text-gray-900 dark:text-white">
            Request #{requestId}
          </h3>
          <div className="flex items-center gap-2">
            {typedRequest.resolved ? (
              <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded text-xs">
                Resolved
              </span>
            ) : isExpired ? (
              <span className="px-2 py-1 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded text-xs">
                Expired
              </span>
            ) : (
              <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs">
                Open
              </span>
            )}
          </div>
        </div>
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-3 line-clamp-2">
          {typedRequest.prompt}
        </p>
        <div className="flex justify-between items-center text-sm">
          <span className="text-indigo-600 dark:text-indigo-400 font-medium">
            {formatEther(typedRequest.bounty)} WLD
          </span>
          <span className="text-gray-500 dark:text-gray-400">
            Due: {new Date(Number(typedRequest.deadline) * 1000).toLocaleDateString()}
          </span>
        </div>
      </div>
    </Link>
  )
}
