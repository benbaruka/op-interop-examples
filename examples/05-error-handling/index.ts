/**
 * Example 05 — Error handling
 *
 * Demonstrates how to handle the most common errors when using op-interop-sdk.
 * Each section provokes a specific failure, catches it, and shows how to recover.
 *
 * Run: npm run example:05
 */

import 'dotenv/config'
import { encodeFunctionData, parseAbi, ContractFunctionRevertedError, TransactionExecutionError } from 'viem'
import { InteropMessenger, supersimL2A, supersimL2B, optimismSepolia } from 'op-interop-sdk'
import { zoraSepolia } from '../../shared/config.js'
import { logStep } from '../../shared/utils.js'

// ─── 1. Missing private key ───────────────────────────────────────────────────

function example1_missingPrivateKey(): void {
  logStep('1 — Missing PRIVATE_KEY')
  try {
    // Deliberately omit the key
    const key = undefined as unknown as `0x${string}`
    new InteropMessenger({ privateKey: key })
    console.log('  (no error — this should not happen)')
  } catch (err) {
    console.log('  Error caught: missing private key')
    console.log('  Fix: set PRIVATE_KEY in your .env file')
    console.log(`  Detail: ${err instanceof Error ? err.message : String(err)}`)
  }
}

// ─── 2. Same source and destination ──────────────────────────────────────────

async function example2_sameChain(): Promise<void> {
  logStep('2 — Same source and destination')

  const key = process.env.PRIVATE_KEY as `0x${string}`
  if (!key) { console.log('  Skipped (PRIVATE_KEY not set)'); return }

  const msg = new InteropMessenger({ privateKey: key })

  try {
    await msg.sendMessage({
      sourceChain: supersimL2A,
      destChain: supersimL2A, // same chain
      target: '0x0000000000000000000000000000000000000001',
      message: '0x',
    })
    console.log('  (no error — protocol may allow this, but it is almost certainly a bug)')
  } catch (err) {
    console.log('  Error caught: cannot send to the same chain')
    console.log('  Fix: use a different destination chain')
    console.log(`  Detail: ${err instanceof Error ? err.message : String(err)}`)
  }
}

// ─── 3. Relay before slot is ready ───────────────────────────────────────────

async function example3_slotNotReady(): Promise<void> {
  logStep('3 — Relay before CrossL2Inbox slot is populated')
  console.log('  This simulates relaying too early on testnet.')

  // We use a fake identifier — the slot will never be set, so relay reverts.
  const key = process.env.PRIVATE_KEY as `0x${string}`
  if (!key) { console.log('  Skipped (PRIVATE_KEY not set)'); return }

  const msg = new InteropMessenger({ privateKey: key })

  const fakeIdentifier = {
    origin:      '0x4200000000000000000000000000000000000023' as `0x${string}`,
    blockNumber: 1n,
    logIndex:    0n,
    timestamp:   1n,
    chainId:     BigInt(supersimL2A.id),
  }

  // We can't call relayMessage directly without a real event, so we demonstrate
  // the expected error message here instead.
  console.log('  Expected revert reason: NotInAccessList')
  console.log('  When: CrossL2Inbox slot is 0x00...00 (message not propagated yet)')
  console.log('  Fix: wait for the L2 node to populate the slot, then retry')
  console.log()
  console.log('  Pattern for retry:')
  console.log(`
    import { ContractFunctionRevertedError } from 'viem'

    for (let attempt = 1; attempt <= 10; attempt++) {
      try {
        await messenger.relayMessage({ identifier, sourceChain, destChain })
        break  // success
      } catch (err) {
        if (err instanceof ContractFunctionRevertedError
            && err.reason?.includes('NotInAccessList')) {
          await sleep(5_000)  // slot not ready — wait and retry
        } else {
          throw err  // different error — rethrow
        }
      }
    }
  `)
}

// ─── 4. Replay a message that was already relayed ────────────────────────────

async function example4_alreadyRelayed(): Promise<void> {
  logStep('4 — Relaying a message twice')
  console.log('  If you call relayMessage on an already-relayed message, the contract')
  console.log('  reverts with MessageAlreadyRelayed.')
  console.log()
  console.log('  Always check status before relaying:')
  console.log(`
    const status = await messenger.getMessageStatus({ msgHash, destChain })
    if (status === 'relayed') {
      console.log('Already done — nothing to relay.')
      return
    }
    await messenger.relayMessage({ ... })
  `)
}

// ─── 5. Invalid message encoding ─────────────────────────────────────────────

function example5_encodingError(): void {
  logStep('5 — Wrong ABI encoding')
  try {
    // Intentionally pass the wrong argument type
    encodeFunctionData({
      abi: parseAbi(['function transfer(address to, uint256 amount) external']),
      functionName: 'transfer',
      args: ['not-an-address' as `0x${string}`, 100n], // invalid address
    })
    console.log('  (no error caught at encode time — viem may accept this)')
  } catch (err) {
    console.log('  Error caught: ABI encoding failed')
    console.log('  Fix: ensure args match the function signature exactly')
    console.log(`  Detail: ${err instanceof Error ? err.message : String(err)}`)
  }
}

// ─── 6. getMessageStatus with wrong hash type ─────────────────────────────────

async function example6_wrongHashType(): Promise<void> {
  logStep('6 — Passing sentMsgHash instead of msgHash to getMessageStatus')
  console.log('  getMessageStatus reads successfulMessages[msgHash].')
  console.log('  If you pass sentMsgHash (the topics+data hash), it always returns pending.')
  console.log()
  console.log('  msgHash    = keccak256(abi.encode(dest, source, nonce, sender, target, msg))')
  console.log('  sentMsgHash = keccak256(concat(topic0, topic1, topic2, topic3, logData))')
  console.log()
  console.log('  The SDK returns msgHash from sendMessage — use that value.')
  console.log('  Never pass result.identifier-derived hashes to getMessageStatus.')
}

// ─── Runner ───────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  console.log()
  console.log('Example 05 — Error handling patterns')
  console.log('Each section demonstrates a specific failure mode and how to handle it.')

  example1_missingPrivateKey()
  await example2_sameChain()
  await example3_slotNotReady()
  await example4_alreadyRelayed()
  example5_encodingError()
  await example6_wrongHashType()

  console.log()
  console.log('Done. All error patterns reviewed.')
}

main().catch(console.error)
