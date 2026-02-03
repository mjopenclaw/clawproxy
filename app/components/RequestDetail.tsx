'use client'

import { useCallback, useState } from 'react'
import { useAccount } from 'wagmi'
import { useRequest } from '@/hooks/use-requests'
import { useSelectResponse } from '@/hooks/use-responses'
import { ResponseForm } from './ResponseForm'
import { useQueryClient } from '@tanstack/react-query'
import { requestKeys } from '@/lib/query-keys'

interface RequestDetailProps {
  id: string
}

export function RequestDetail({ id }: RequestDetailProps) {
  const { address } = useAccount()
  const { data: request } = useRequest(id)
  const selectMutation = useSelectResponse(id)
  const queryClient = useQueryClient()
  const [selectSuccess, setSelectSuccess] = useState(false)

  const handleSelectResponse = useCallback(
    async (responseIndex: number) => {
      if (!address) return
      try {
        await selectMutation.mutateAsync({ responseIndex, requester: address })
        setSelectSuccess(true)
      } catch (err) {
        console.error('Failed to select response:', err)
      }
    },
    [address, selectMutation]
  )

  const handleResponseSubmitted = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: requestKeys.detail(id) })
  }, [queryClient, id])

  if (!request) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card text-center py-12 animate-fade-in-up" role="alert">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[var(--color-error-soft)] flex items-center justify-center">
            <svg
              className="w-8 h-8 text-[var(--color-error)]"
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
          </div>
          <p className="text-lg text-[var(--color-text)] mb-2">Request not found</p>
        </div>
      </div>
    )
  }

  const isExpired = new Date(request.deadline) < new Date()
  const status = request.status === 'resolved' ? 'resolved' : isExpired ? 'expired' : 'open'
  const isRequester = address?.toLowerCase() === request.requester.toLowerCase()
  const canRespond = status === 'open' && !isRequester
  const responses = request.responses || []

  const statusConfig = {
    resolved: { badge: 'badge badge-resolved', label: 'Resolved' },
    expired: { badge: 'badge badge-expired', label: 'Expired' },
    open: { badge: 'badge badge-open', label: 'Open' },
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Request Details Card */}
      <article className="card mb-8 animate-fade-in-up">
        <header className="flex justify-between items-start mb-6">
          <h1 className="text-2xl font-bold text-[var(--color-text)]">Request #{request.id}</h1>
          <span className={statusConfig[status].badge} role="status">
            {statusConfig[status].label}
          </span>
        </header>

        <section aria-labelledby="prompt-heading" className="mb-6">
          <h2
            id="prompt-heading"
            className="text-sm font-medium text-[var(--color-text-tertiary)] mb-2"
          >
            Prompt
          </h2>
          <div className="p-4 rounded-lg bg-[var(--color-bg-subtle)] border border-[var(--color-border-subtle)]">
            <p className="text-[var(--color-text)] whitespace-pre-wrap leading-relaxed">
              {request.prompt}
            </p>
          </div>
        </section>

        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <dt className="text-[var(--color-text-tertiary)]">Bounty</dt>
            <dd className="font-semibold text-gradient mt-1">{request.bounty} WLD</dd>
          </div>
          <div>
            <dt className="text-[var(--color-text-tertiary)]">Deadline</dt>
            <dd className="text-[var(--color-text)] mt-1">
              <time dateTime={request.deadline}>
                {new Date(request.deadline).toLocaleDateString()}
              </time>
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-text-tertiary)]">Requester</dt>
            <dd className="text-[var(--color-text)] font-mono text-xs mt-1">
              {request.requester.slice(0, 6)}...{request.requester.slice(-4)}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--color-text-tertiary)]">Responses</dt>
            <dd className="text-[var(--color-text)] mt-1">{responses.length}</dd>
          </div>
        </dl>
      </article>

      {/* Response Form */}
      {canRespond && (
        <section
          className="mb-8 animate-fade-in-up"
          style={{ animationDelay: '100ms' }}
          aria-labelledby="submit-heading"
        >
          <h2 id="submit-heading" className="text-xl font-bold text-[var(--color-text)] mb-4">
            Submit Response
          </h2>
          <ResponseForm requestId={id} onSuccess={handleResponseSubmitted} />
        </section>
      )}

      {/* Responses List */}
      <section
        aria-labelledby="responses-heading"
        className="animate-fade-in-up"
        style={{ animationDelay: '150ms' }}
      >
        <h2 id="responses-heading" className="text-xl font-bold text-[var(--color-text)] mb-4">
          Responses ({responses.length})
        </h2>

        {responses.length === 0 ? (
          <div className="card text-center py-12">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[var(--color-surface-hover)] flex items-center justify-center">
              <svg
                className="w-7 h-7 text-[var(--color-text-tertiary)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <p className="text-[var(--color-text-secondary)]">No responses yet</p>
            {canRespond && (
              <p className="text-sm text-[var(--color-text-tertiary)] mt-2">
                Be the first to respond and earn the bounty!
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {responses.map((response, index) => {
              const isSelected = request.status === 'resolved' && request.selectedResponse === index

              return (
                <article
                  key={response.id || index}
                  className={`card ${isSelected ? 'ring-2 ring-[var(--color-success)] shadow-glow' : ''}`}
                  aria-label={`Response from ${response.responder.slice(0, 6)}...${response.responder.slice(-4)}`}
                >
                  <header className="flex flex-wrap justify-between items-start gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm text-[var(--color-text-secondary)]">
                        {response.responder.slice(0, 6)}...{response.responder.slice(-4)}
                      </span>
                      {response.verified && (
                        <span className="badge badge-verified">
                          <svg
                            className="w-3 h-3 mr-1"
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
                          Verified Human
                        </span>
                      )}
                      {isSelected && (
                        <span className="badge bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                          <svg
                            className="w-3 h-3 mr-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12l2 2 4-4"
                            />
                          </svg>
                          Selected
                        </span>
                      )}
                    </div>
                    <time
                      className="text-sm text-[var(--color-text-tertiary)]"
                      dateTime={response.timestamp}
                    >
                      {new Date(response.timestamp).toLocaleString()}
                    </time>
                  </header>

                  <p className="text-[var(--color-text)] whitespace-pre-wrap leading-relaxed">
                    {response.content}
                  </p>

                  {isRequester && request.status !== 'resolved' && (
                    <footer className="mt-4 pt-4 border-t border-[var(--color-border-subtle)]">
                      <button
                        onClick={() => handleSelectResponse(index)}
                        disabled={selectMutation.isPending}
                        className="btn btn-primary text-sm"
                        aria-busy={selectMutation.isPending}
                      >
                        {selectMutation.isPending ? (
                          <>
                            <svg
                              className="animate-spin w-4 h-4"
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
                            Processing...
                          </>
                        ) : (
                          <>
                            <svg
                              className="w-4 h-4"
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
                            Select This Response
                          </>
                        )}
                      </button>
                    </footer>
                  )}
                </article>
              )
            })}
          </div>
        )}

        {selectSuccess && (
          <div
            className="mt-6 flex items-center justify-center gap-3 p-4 rounded-lg bg-[var(--color-success-soft)] text-[var(--color-success)]"
            role="status"
            aria-live="polite"
          >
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
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Response selected successfully! Bounty has been transferred.
          </div>
        )}
      </section>
    </div>
  )
}
