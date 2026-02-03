'use client'

import { IDKitWidget, ISuccessResult, VerificationLevel } from '@worldcoin/idkit'
import { WORLD_APP_ID, WORLD_ACTION_ID } from '@/lib/config'

interface WorldcoinVerifyProps {
  signal: string
  onSuccess: (result: ISuccessResult) => void
  disabled?: boolean
}

export function WorldcoinVerify({ signal, onSuccess, disabled }: WorldcoinVerifyProps) {
  const handleVerify = async (proof: ISuccessResult) => {
    // In production, you would verify this proof on your backend
    // For now, we pass it directly to the contract
    onSuccess(proof)
  }

  return (
    <IDKitWidget
      app_id={WORLD_APP_ID as `app_${string}`}
      action={WORLD_ACTION_ID}
      signal={signal}
      onSuccess={handleVerify}
      verification_level={VerificationLevel.Orb}
    >
      {({ open }: { open: () => void }) => (
        <button
          onClick={open}
          disabled={disabled}
          className="w-full py-3 px-4 bg-black text-white rounded-lg font-medium hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
          </svg>
          Verify with World ID
        </button>
      )}
    </IDKitWidget>
  )
}
