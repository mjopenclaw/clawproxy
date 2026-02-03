'use client'

import { useState } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { CLAWPROXY_ABI } from '@/lib/contracts'
import { CLAWPROXY_ADDRESS } from '@/lib/config'
import { WorldcoinVerify } from './WorldcoinVerify'
import { ISuccessResult } from '@worldcoin/idkit'
import { decodeAbiParameters } from 'viem'

interface ResponseFormProps {
  requestId: number
}

export function ResponseForm({ requestId }: ResponseFormProps) {
  const { address, isConnected } = useAccount()
  const [response, setResponse] = useState('')
  const [worldcoinProof, setWorldcoinProof] = useState<ISuccessResult | null>(null)

  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const handleWorldcoinSuccess = (result: ISuccessResult) => {
    setWorldcoinProof(result)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!response || !worldcoinProof || !address) return

    // Decode the proof from the World ID response
    const unpackedProof = decodeAbiParameters(
      [{ type: 'uint256[8]' }],
      worldcoinProof.proof as `0x${string}`
    )[0]

    writeContract({
      address: CLAWPROXY_ADDRESS,
      abi: CLAWPROXY_ABI,
      functionName: 'submitResponse',
      args: [
        BigInt(requestId),
        response,
        address,
        BigInt(worldcoinProof.merkle_root),
        BigInt(worldcoinProof.nullifier_hash),
        unpackedProof,
      ],
    })
  }

  if (!isConnected) {
    return (
      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 text-center">
        <p className="text-gray-500 dark:text-gray-400">
          Please connect your wallet to submit a response
        </p>
      </div>
    )
  }

  if (isSuccess) {
    return (
      <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-6 text-center">
        <p className="text-green-600 dark:text-green-400">
          Response submitted successfully!
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 space-y-4">
      <div>
        <label htmlFor="response" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Your Response
        </label>
        <textarea
          id="response"
          rows={4}
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          placeholder="Enter your response to the prompt..."
          className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          required
        />
      </div>

      {!worldcoinProof ? (
        <div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
            Verify your humanity with World ID to submit a response
          </p>
          <WorldcoinVerify
            signal={address || ''}
            onSuccess={handleWorldcoinSuccess}
            disabled={!response}
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <span className="text-sm font-medium">World ID verified</span>
          </div>
          <button
            type="submit"
            disabled={isPending || isConfirming || !response}
            className="w-full py-3 px-4 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Confirming...' : isConfirming ? 'Processing...' : 'Submit Response'}
          </button>
        </div>
      )}

      {error && (
        <p className="text-red-500 text-sm">
          Error: {error.message}
        </p>
      )}
    </form>
  )
}
