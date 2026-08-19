import {
  InteropMessenger,
  optimismSepolia,
  zoraSepolia,
  supersimL2A,
  supersimL2B,
} from 'op-interop-sdk'

export { zoraSepolia }

const privateKey = process.env.PRIVATE_KEY as `0x${string}` | undefined
if (!privateKey) throw new Error('PRIVATE_KEY not set — copy .env.example to .env and fill it in')

/** Shared messenger instance used by all examples */
export const messenger = new InteropMessenger({ privateKey })

/** Chain references available to all examples */
export const chains = {
  /** OP Sepolia — testnet source chain */
  source: optimismSepolia,
  /** Zora Sepolia — testnet destination chain */
  dest: zoraSepolia,
  /** Supersim L2A — local source chain (chainId 901) */
  localSource: supersimL2A,
  /** Supersim L2B — local destination chain (chainId 902) */
  localDest: supersimL2B,
} as const

/** Print a summary of the active configuration */
export function logConfig(mode: 'testnet' | 'local'): void {
  const source = mode === 'local' ? chains.localSource : chains.source
  const dest   = mode === 'local' ? chains.localDest   : chains.dest
  console.log()
  console.log('Config:')
  console.log(`  source  -> ${source.name} (chainId: ${source.id})`)
  console.log(`  dest    -> ${dest.name} (chainId: ${dest.id})`)
  console.log(`  wallet  -> ${privateKey.slice(0, 6)}...${privateKey.slice(-4)}`)
  console.log()
}
