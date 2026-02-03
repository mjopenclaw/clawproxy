import { http, createConfig } from 'wagmi'
import { worldchain } from 'wagmi/chains'

export const config = createConfig({
  chains: [worldchain],
  transports: {
    [worldchain.id]: http(),
  },
})

export const CLAWPROXY_ADDRESS = process.env.NEXT_PUBLIC_CLAWPROXY_ADDRESS as `0x${string}` || '0x0000000000000000000000000000000000000000'
export const WORLD_APP_ID = process.env.NEXT_PUBLIC_WORLD_APP_ID || 'app_staging_clawproxy'
export const WORLD_ACTION_ID = process.env.NEXT_PUBLIC_WORLD_ACTION_ID || 'verify-human'
