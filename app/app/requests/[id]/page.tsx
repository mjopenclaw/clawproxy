'use client'

import { useReadContract, useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { CLAWPROXY_ABI } from '@/lib/contracts'
import { CLAWPROXY_ADDRESS } from '@/lib/config'
import { ResponseForm } from '@/components/ResponseForm'
import { formatEther } from 'viem'
import { use } from 'react'

interface Response {
  responder: `0x${string}`
  content: string
  timestamp: bigint
  verified: boolean
}

interface Request {
  requester: `0x${string}`
  prompt: string
  bounty: bigint
  deadline: bigint
  resolved: boolean
  selectedResponse: bigint
}

export default function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const requestId = parseInt(id)
  const { address } = useAccount()
  
  const { data: request, isLoading: requestLoading } = useReadContract({
    address: CLAWPROXY_ADDRESS,
    abi: CLAWPROXY_ABI,
    functionName: 'getRequest',
    args: [BigInt(requestId)],
  })

  const { data: responses, isLoading: responsesLoading } = useReadContract({
    address: CLAWPROXY_ADDRESS,
    abi: CLAWPROXY_ABI,
    functionName: 'getResponses',
    args: [BigInt(requestId)],
  })

  const { writeContract, data: hash, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const handleSelectResponse = (responseIndex: number) => {
    writeContract({
      address: CLAWPROXY_ADDRESS,
      abi: CLAWPROXY_ABI,
      functionName: 'selectResponse',
      args: [BigInt(requestId), BigInt(responseIndex)],
    })
  }

  if (requestLoading || responsesLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
        </div>
      </div>
    )
  }

  if (!request) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-center text-gray-500 dark:text-gray-400">Request not found</p>
      </div>
    )
  }

  const typedRequest = request as unknown as Request
  const typedResponses = (responses || []) as unknown as Response[]
  const isRequester = address?.toLowerCase() === typedRequest.requester.toLowerCase()
  const isExpired = BigInt(Date.now()) / 1000n > typedRequest.deadline
  const canRespond = !typedRequest.resolved && !isExpired && !isRequester

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-8">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Request #{requestId}
          </h1>
          <div className="flex items-center gap-2">
            {typedRequest.resolved ? (
              <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded-full text-sm">
                Resolved
              </span>
            ) : isExpired ? (
              <span className="px-3 py-1 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-full text-sm">
                Expired
              </span>
            ) : (
              <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                Open
              </span>
            )}
          </div>
        </div>

        <div className="mb-4">
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Prompt</h2>
          <p className="text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            {typedRequest.prompt}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500 dark:text-gray-400">Bounty:</span>
            <span className="ml-2 text-gray-900 dark:text-white font-medium">
              {formatEther(typedRequest.bounty)} WLD
            </span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Deadline:</span>
            <span className="ml-2 text-gray-900 dark:text-white">
              {new Date(Number(typedRequest.deadline) * 1000).toLocaleString()}
            </span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Requester:</span>
            <span className="ml-2 text-gray-900 dark:text-white font-mono text-xs">
              {typedRequest.requester.slice(0, 6)}...{typedRequest.requester.slice(-4)}
            </span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">Responses:</span>
            <span className="ml-2 text-gray-900 dark:text-white">
              {typedResponses.length}
            </span>
          </div>
        </div>
      </div>

      {canRespond && (
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Submit Response</h2>
          <ResponseForm requestId={requestId} />
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Responses ({typedResponses.length})
        </h2>
        
        {typedResponses.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            No responses yet
          </p>
        ) : (
          <div className="space-y-4">
            {typedResponses.map((response, index) => (
              <div
                key={index}
                className={`bg-white dark:bg-gray-800 rounded-lg shadow p-4 ${
                  typedRequest.resolved && Number(typedRequest.selectedResponse) === index
                    ? 'ring-2 ring-green-500'
                    : ''
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm text-gray-500 dark:text-gray-400">
                      {response.responder.slice(0, 6)}...{response.responder.slice(-4)}
                    </span>
                    {response.verified && (
                      <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded text-xs">
                        Verified Human
                      </span>
                    )}
                    {typedRequest.resolved && Number(typedRequest.selectedResponse) === index && (
                      <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded text-xs">
                        Selected
                      </span>
                    )}
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {new Date(Number(response.timestamp) * 1000).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-900 dark:text-white whitespace-pre-wrap">
                  {response.content}
                </p>
                {isRequester && !typedRequest.resolved && (
                  <button
                    onClick={() => handleSelectResponse(index)}
                    disabled={isPending || isConfirming}
                    className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 text-sm"
                  >
                    {isPending || isConfirming ? 'Processing...' : 'Select This Response'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        {isSuccess && (
          <p className="mt-4 text-green-600 dark:text-green-400 text-center">
            Response selected successfully!
          </p>
        )}
      </div>
    </div>
  )
}
