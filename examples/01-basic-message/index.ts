/**
 * Example 01 — Basic cross-chain message
 *
 * The minimal end-to-end flow: send a message from OP Sepolia to Zora Sepolia,
 * relay it, and confirm the status.
 *
 * Prerequisites:
 *   - ETH on OP Sepolia (faucet: faucet.quicknode.com/optimism/sepolia)
 *   - PRIVATE_KEY set in .env
 *   - TARGET_ADDRESS set in .env (contract that has receiveMessage(string))
 *
 * Run: npm run example:01
 */

import 'dotenv/config'
import { encodeFunctionData } from 'viem'
import { messenger, chains, logConfig } from '../../shared/config.js'
import { logStep, logSendResult, logStatus } from '../../shared/utils.js'

const targetAbi = [
  {
    name: 'receiveMessage',
    type: 'function',
    inputs: [{ name: 'data', type: 'string' }],
    outputs: [],
  },
] as const

async function main(): Promise<void> {
  logConfig('testnet')

  const target = (process.env.TARGET_ADDRESS ?? '0x0000000000000000000000000000000000000001') as `0x${string}`

  // Step 1 — Encode the calldata for the destination call
  logStep('Encoding message')
  const message = encodeFunctionData({
    abi: targetAbi,
    functionName: 'receiveMessage',
    args: ['Hello from OP Sepolia'],
  })
  console.log(`  encoded -> ${message}`)

  // Step 2 — Send from OP Sepolia to Zora Sepolia
  logStep('Sending message (OP Sepolia -> Zora Sepolia)')
  const result = await messenger.sendMessage({
    sourceChain: chains.source,
    destChain: chains.dest,
    target,
    message,
  })
  logSendResult(result)
  console.log()
  console.log('  Save this msgHash — you will need it for example 04:')
  console.log(`  MSG_HASH=${result.msgHash}`)

  // Step 3 — Relay the message on Zora Sepolia
  logStep('Relaying message (Zora Sepolia)')
  await messenger.relayMessage({
    identifier: result.identifier,
    sourceChain: chains.source,
    destChain: chains.dest,
  })
  console.log('  Relay transaction submitted.')

  // Step 4 — Confirm final status
  logStep('Checking status')
  const status = await messenger.getMessageStatus({
    msgHash: result.msgHash,
    destChain: chains.dest,
  })
  logStatus(status)
}

main().catch(console.error)
