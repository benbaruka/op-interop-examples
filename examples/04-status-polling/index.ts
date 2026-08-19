/**
 * Example 04 — Status polling
 *
 * Poll until a previously sent message is confirmed relayed, failed, or timed out.
 * Use this pattern in applications that need to react after a cross-chain action completes.
 *
 * Prerequisites:
 *   - A message already sent via example 01 or 03
 *   - MSG_HASH set in .env (printed at the end of example 01/03)
 *
 * Run: npm run example:04
 */

import 'dotenv/config'
import type { Chain } from 'viem'
import type { MessageStatus } from 'op-interop-sdk'
import { messenger, chains } from '../../shared/config.js'
import { logStep, logStatus, sleep } from '../../shared/utils.js'

type PollResult = MessageStatus | 'timeout'

interface PollOptions {
  /** Total wait limit in milliseconds. Default: 120 seconds. */
  timeoutMs?: number
  /** How often to query status. Default: 3 seconds. */
  intervalMs?: number
  /** Called after each poll with the attempt number. */
  onPoll?: (attempt: number, elapsed: number) => void
}

/**
 * Poll `getMessageStatus` until the message is relayed, failed, or the timeout elapses.
 *
 * @param msgHash - Tracking hash returned by sendMessage
 * @param destChain - Destination chain to query
 * @param options - Polling configuration
 * @returns Final status or 'timeout'
 */
async function waitForRelay(
  msgHash: `0x${string}`,
  destChain: Chain,
  options: PollOptions = {},
): Promise<PollResult> {
  const {
    timeoutMs  = 120_000,
    intervalMs = 3_000,
    onPoll,
  } = options

  const start = Date.now()
  let attempt = 0

  while (Date.now() - start < timeoutMs) {
    attempt++
    const elapsed = Date.now() - start
    onPoll?.(attempt, elapsed)

    const status = await messenger.getMessageStatus({ msgHash, destChain })

    if (status === 'relayed' || status === 'failed') {
      return status
    }

    await sleep(intervalMs)
  }

  return 'timeout'
}

async function main(): Promise<void> {
  const msgHash = process.env.MSG_HASH as `0x${string}` | undefined

  if (!msgHash) {
    console.error('MSG_HASH not set in .env')
    console.error('Run example:01 first and copy the msgHash it prints.')
    process.exit(1)
  }

  console.log()
  console.log(`Polling status for msgHash:`)
  console.log(`  ${msgHash}`)
  console.log(`  dest -> ${chains.dest.name} (chainId: ${chains.dest.id})`)

  logStep('Polling (120s timeout, 3s interval)')

  const result = await waitForRelay(msgHash, chains.dest, {
    timeoutMs: 120_000,
    intervalMs: 3_000,
    onPoll: (attempt, elapsed) => {
      const seconds = Math.floor(elapsed / 1000)
      process.stdout.write(`\r  attempt ${attempt} — ${seconds}s elapsed...`)
    },
  })

  process.stdout.write('\n')
  console.log()
  logStatus(result)

  if (result === 'relayed') {
    console.log()
    console.log('  The message was relayed and the target call executed successfully.')
  } else if (result === 'failed') {
    console.log()
    console.log('  The relay transaction was submitted but the target call reverted.')
    console.log('  Check the target contract on Zora Sepolia for the revert reason.')
  } else {
    console.log()
    console.log('  Timeout reached. The L2 node may still be propagating the slot.')
    console.log('  Re-run this example to keep polling.')
  }
}

main().catch(console.error)
