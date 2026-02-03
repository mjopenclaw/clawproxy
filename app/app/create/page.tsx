'use client'

import { useState } from 'react'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther } from 'viem'
import { CLAWPROXY_ABI } from '@/lib/contracts'
import { CLAWPROXY_ADDRESS } from '@/lib/config'
import { useRouter } from 'next/navigation'

export default function CreateRequestPage() {
  const { address, isConnected } = useAccount()
  const router = useRouter()
  const [prompt, setPrompt] = useState('')
  const [bounty, setBounty] = useState('')
  const [deadline, setDeadline] = useState('')

  const { writeContract, data: hash, isPending, error } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!prompt || !bounty || !deadline) return

    const deadlineTimestamp = Math.floor(new Date(deadline).getTime() / 1000)
    const bountyWei = parseEther(bounty)

    writeContract({
      address: CLAWPROXY_ADDRESS,
      abi: CLAWPROXY_ABI,
      functionName: 'createRequest',
      args: [prompt, bountyWei, BigInt(deadlineTimestamp)],
      value: bountyWei,
    })
  }

  if (isSuccess) {
    setTimeout(() => router.push('/requests'), 2000)
  }

  if (!isConnected) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Create Request
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Please connect your wallet to create a request
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        Create Request
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Prompt
          </label>
          <textarea
            id="prompt"
            rows={4}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Enter your prompt that needs a human response..."
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label htmlFor="bounty" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Bounty (WLD)
          </label>
          <input
            type="number"
            id="bounty"
            step="0.001"
            min="0"
            value={bounty}
            onChange={(e) => setBounty(e.target.value)}
            placeholder="0.1"
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            This amount will be paid to the selected responder
          </p>
        </div>

        <div>
          <label htmlFor="deadline" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Deadline
          </label>
          <input
            type="datetime-local"
            id="deadline"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            min={new Date().toISOString().slice(0, 16)}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isPending || isConfirming || !prompt || !bounty || !deadline}
          className="w-full py-3 px-4 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? 'Confirming...' : isConfirming ? 'Processing...' : 'Create Request'}
        </button>

        {error && (
          <p className="text-red-500 text-sm">
            Error: {error.message}
          </p>
        )}

        {isSuccess && (
          <p className="text-green-500 text-center">
            Request created successfully! Redirecting...
          </p>
        )}
      </form>
    </div>
  )
}
