'use client'

import { useState, useCallback, memo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAccount } from 'wagmi'
import { submitResponseSchema, type SubmitResponseInput } from '@/lib/schemas'
import { useSubmitResponse } from '@/hooks'
import { WorldcoinVerify } from './WorldcoinVerify'
import { ISuccessResult } from '@worldcoin/idkit'

interface ResponseFormProps {
  requestId: string
  onSuccess?: () => void
}

function ResponseFormComponent({ requestId, onSuccess }: ResponseFormProps) {
  const { address, isConnected } = useAccount()
  const [worldcoinProof, setWorldcoinProof] = useState<ISuccessResult | null>(null)
  const submitMutation = useSubmitResponse(requestId)

  const form = useForm<SubmitResponseInput>({
    resolver: zodResolver(submitResponseSchema),
    defaultValues: {
      content: '',
    },
  })

  const handleWorldcoinSuccess = useCallback((result: ISuccessResult) => {
    setWorldcoinProof(result)
  }, [])

  const onSubmit = useCallback(
    async (data: SubmitResponseInput) => {
      if (!worldcoinProof || !address) return

      try {
        await submitMutation.mutateAsync({
          content: data.content,
          responder: address,
          worldcoinProof: {
            merkle_root: worldcoinProof.merkle_root,
            nullifier_hash: worldcoinProof.nullifier_hash,
            proof: worldcoinProof.proof as string,
          },
        })
        form.reset()
        setWorldcoinProof(null)
        onSuccess?.()
      } catch (err) {
        console.error('Failed to submit response:', err)
      }
    },
    [worldcoinProof, address, submitMutation, form, onSuccess]
  )

  if (!isConnected) {
    return (
      <div className="card text-center py-8">
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[var(--color-warning-soft)] flex items-center justify-center">
          <svg
            className="w-6 h-6 text-[var(--color-warning)]"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
            />
          </svg>
        </div>
        <p className="text-[var(--color-text-secondary)]">
          Please connect your wallet to submit a response
        </p>
      </div>
    )
  }

  if (submitMutation.isSuccess) {
    return (
      <div
        className="card text-center py-8 bg-[var(--color-success-soft)] border-[var(--color-success)]"
        role="status"
        aria-live="polite"
      >
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-[var(--color-success)] flex items-center justify-center">
          <svg
            className="w-6 h-6 text-white"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <p className="text-[var(--color-success)] font-medium">Response submitted successfully!</p>
      </div>
    )
  }

  const content = form.watch('content')

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="card bg-[var(--color-bg-subtle)] space-y-5"
      aria-label="Submit response form"
    >
      <div>
        <label
          htmlFor="response"
          className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2"
        >
          Your Response <span className="text-[var(--color-error)]" aria-hidden="true">*</span>
        </label>
        <textarea
          id="response"
          rows={4}
          {...form.register('content')}
          placeholder="Enter your response to the prompt..."
          className="input resize-none"
          aria-required="true"
          aria-invalid={!!form.formState.errors.content}
        />
        {form.formState.errors.content && (
          <p className="mt-1 text-sm text-[var(--color-error)]">
            {form.formState.errors.content.message}
          </p>
        )}
      </div>

      {!worldcoinProof ? (
        <div>
          <p className="text-sm text-[var(--color-text-tertiary)] mb-4">
            Verify your humanity with World ID to submit a response
          </p>
          <WorldcoinVerify
            signal={address || ''}
            onSuccess={handleWorldcoinSuccess}
            disabled={!content}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <div
            className="flex items-center gap-2 p-3 rounded-lg bg-[var(--color-success-soft)]"
            role="status"
          >
            <svg
              className="w-5 h-5 text-[var(--color-success)]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
            <span className="text-sm font-medium text-[var(--color-success)]">
              World ID verified
            </span>
          </div>
          <button
            type="submit"
            disabled={submitMutation.isPending || !content}
            className="btn btn-primary w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-busy={submitMutation.isPending}
          >
            {submitMutation.isPending ? (
              <>
                <svg
                  className="animate-spin w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Submitting...
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                  />
                </svg>
                Submit Response
              </>
            )}
          </button>
        </div>
      )}

      {submitMutation.isError && (
        <div
          className="flex items-center gap-3 p-4 rounded-lg bg-[var(--color-error-soft)] text-[var(--color-error)]"
          role="alert"
          aria-live="polite"
        >
          <svg
            className="w-5 h-5 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span className="text-sm">
            {submitMutation.error instanceof Error
              ? submitMutation.error.message
              : 'Failed to submit response'}
          </span>
        </div>
      )}
    </form>
  )
}

export const ResponseForm = memo(ResponseFormComponent)
