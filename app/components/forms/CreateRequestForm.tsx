'use client'

import { useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAccount } from 'wagmi'
import { useRouter } from 'next/navigation'
import { createRequestSchema, type CreateRequestInput } from '@/lib/schemas'
import { useCreateRequest } from '@/hooks'

export function CreateRequestForm() {
  const { address, isConnected } = useAccount()
  const router = useRouter()
  const createMutation = useCreateRequest()

  const form = useForm<CreateRequestInput>({
    resolver: zodResolver(createRequestSchema),
    defaultValues: {
      prompt: '',
      bounty: '',
      deadline: '',
    },
  })

  const onSubmit = useCallback(
    async (data: CreateRequestInput) => {
      if (!address) return

      try {
        await createMutation.mutateAsync({
          prompt: data.prompt,
          bounty: data.bounty,
          deadline: new Date(data.deadline).toISOString(),
          requester: address,
        })
        router.push('/requests')
      } catch (err) {
        // Error is handled by mutation state
        console.error('Failed to create request:', err)
      }
    },
    [address, createMutation, router]
  )

  if (!isConnected) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="card text-center py-12 animate-fade-in-up">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[var(--color-primary-soft)] flex items-center justify-center">
            <svg
              className="w-8 h-8 text-[var(--color-primary)]"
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
          <h1 className="text-2xl font-bold text-[var(--color-text)] mb-3">Create Request</h1>
          <p className="text-[var(--color-text-secondary)] mb-6">
            Please connect your wallet to create a request
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
      <div className="animate-fade-in-up">
        <h1 className="text-3xl font-bold text-[var(--color-text)] mb-2">Create Request</h1>
        <p className="text-[var(--color-text-secondary)] mb-8">
          Set your prompt and bounty to get verified human responses
        </p>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label
              htmlFor="prompt"
              className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2"
            >
              Prompt <span className="text-[var(--color-error)]" aria-hidden="true">*</span>
            </label>
            <textarea
              id="prompt"
              rows={4}
              {...form.register('prompt')}
              placeholder="Enter your prompt that needs a human response..."
              className="input resize-none"
              aria-required="true"
              aria-describedby="prompt-hint prompt-error"
              aria-invalid={!!form.formState.errors.prompt}
            />
            <p id="prompt-hint" className="mt-1.5 text-sm text-[var(--color-text-tertiary)]">
              Be specific about what kind of response you&apos;re looking for
            </p>
            {form.formState.errors.prompt && (
              <p id="prompt-error" className="mt-1 text-sm text-[var(--color-error)]">
                {form.formState.errors.prompt.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label
                htmlFor="bounty"
                className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2"
              >
                Bounty (WLD) <span className="text-[var(--color-error)]" aria-hidden="true">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  id="bounty"
                  {...form.register('bounty')}
                  placeholder="0.1"
                  className="input pr-14"
                  aria-required="true"
                  aria-describedby="bounty-hint bounty-error"
                  aria-invalid={!!form.formState.errors.bounty}
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)] text-sm font-medium">
                  WLD
                </span>
              </div>
              <p id="bounty-hint" className="mt-1.5 text-sm text-[var(--color-text-tertiary)]">
                Paid to the selected responder
              </p>
              {form.formState.errors.bounty && (
                <p id="bounty-error" className="mt-1 text-sm text-[var(--color-error)]">
                  {form.formState.errors.bounty.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="deadline"
                className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2"
              >
                Deadline <span className="text-[var(--color-error)]" aria-hidden="true">*</span>
              </label>
              <input
                type="datetime-local"
                id="deadline"
                {...form.register('deadline')}
                min={new Date().toISOString().slice(0, 16)}
                className="input"
                aria-required="true"
                aria-describedby="deadline-error"
                aria-invalid={!!form.formState.errors.deadline}
              />
              {form.formState.errors.deadline && (
                <p id="deadline-error" className="mt-1 text-sm text-[var(--color-error)]">
                  {form.formState.errors.deadline.message}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={createMutation.isPending || !form.formState.isValid}
            className="btn btn-primary w-full py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
            aria-busy={createMutation.isPending}
          >
            {createMutation.isPending ? (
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
                Creating Request...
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
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Create Request
              </>
            )}
          </button>

          {createMutation.isError && (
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
                {createMutation.error instanceof Error
                  ? createMutation.error.message
                  : 'Failed to create request'}
              </span>
            </div>
          )}

          {createMutation.isSuccess && (
            <div
              className="flex items-center gap-3 p-4 rounded-lg bg-[var(--color-success-soft)] text-[var(--color-success)]"
              role="status"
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span className="text-sm">Request created successfully! Redirecting...</span>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
