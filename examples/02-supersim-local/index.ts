/**
 * Example 02 — Local test with Supersim
 *
 * Test the full send/relay/status flow locally using Supersim.
 * No real tokens required — Supersim pre-funds Anvil test accounts.
 *
 * Prerequisites:
 *   - Supersim installed (see README.md)
 *   - Supersim running: supersim --interop.autorelay
 *
 * Run: npm run example:02
 */

import 'dotenv/config'
import { encodeFunctionData } from 'viem'
import { messenger, chains, logConfig } from '../../shared/config.js'
import { logStep, logSendResult, logStatus, sleep } from '../../shared/utils.js'

const testAbi = [
  {
    name: 'ping',
    type: 'function',
    inputs: [{ name: 'value', type: 'uint256' }],
    outputs: [],
  },
] as const

async function main(): Promise<void> {
  console.log('Mode: Supersim local')
  console.log('  L2A (source) -> http://localhost:9545 (chainId: 901)')
  console.log('  L2B (dest)   -> http://localhost:9546 (chainId: 902)')

  logConfig('local')

  // Step 1 — Encode a simple uint256 payload
  logStep('Encoding message')
  const message = encodeFunctionData({
    abi: testAbi,
    functionName: 'ping',
    args: [42n],
  })
  console.log(`  encoded -> ${message}`)

  // Step 2 — Send from L2A (901) to L2B (902)
  logStep('Sending (L2A 901 -> L2B 902)')
  const result = await messenger.sendMessage({
    sourceChain: chains.localSource,
    destChain: chains.localDest,
    target: '0x0000000000000000000000000000000000000001',
    message,
  })
  logSendResult(result)

  // With --interop.autorelay, Supersim relays automatically.
  // Wait briefly for propagation before checking status.
  console.log()
  console.log('  Waiting 2s for Supersim auto-relay...')
  await sleep(2000)

  // Step 3 — Check status (should be relayed if autorelay is active)
  logStep('Checking status')
  const status = await messenger.getMessageStatus({
    msgHash: result.msgHash,
    destChain: chains.localDest,
  })
  logStatus(status)

  if (status === 'relayed') {
    console.log()
    console.log('  Local test passed. Run example:01 to test on testnet.')
  } else {
    console.log()
    console.log('  Status is not relayed yet. Possible causes:')
    console.log('  - Supersim is not running')
    console.log('  - --interop.autorelay flag was not passed')
    console.log('  - Relay is still propagating (try waiting a few more seconds)')
  }
}

main().catch(console.error)
