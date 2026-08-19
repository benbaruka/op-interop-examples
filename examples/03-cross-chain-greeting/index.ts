/**
 * Example 03 — Cross-chain greeting
 *
 * Full end-to-end example:
 *   1. Deploy the Greeter contract on Zora Sepolia (or reuse an existing one)
 *   2. Send a cross-chain message from OP Sepolia to call setGreeting()
 *   3. Relay the message on Zora Sepolia
 *   4. Read the greeting back to confirm execution
 *
 * Prerequisites:
 *   - ETH on both OP Sepolia and Zora Sepolia
 *   - PRIVATE_KEY set in .env
 *   - Optionally: GREETER_ADDRESS set in .env to skip deployment
 *
 * Run: npm run example:03
 */

import 'dotenv/config'
import { createPublicClient, createWalletClient, encodeFunctionData, http, parseAbi } from 'viem'
import { privateKeyToAccount } from 'viem/accounts'
import { messenger, chains, zoraSepolia, logConfig } from '../../shared/config.js'
import { logStep, logSendResult, logStatus, sleep } from '../../shared/utils.js'

// Full ABI — matches Greeter.sol
const greeterAbi = parseAbi([
  'function setGreeting(string calldata newGreeting) external',
  'function getGreeting() external view returns (string)',
  'event GreetingUpdated(string newGreeting, address sender, uint256 sourceChainId)',
])

// Minimal bytecode — compile Greeter.sol to get the real bytecode.
// Replace with: forge build && cat out/Greeter.sol/Greeter.json | jq -r .bytecode.object
const GREETER_BYTECODE = process.env.GREETER_BYTECODE as `0x${string}` | undefined

async function deployGreeter(privateKey: `0x${string}`): Promise<`0x${string}`> {
  if (!GREETER_BYTECODE) {
    throw new Error(
      'GREETER_BYTECODE not set.\n' +
      'Compile Greeter.sol with Forge and set GREETER_BYTECODE in .env:\n' +
      '  cd examples/03-cross-chain-greeting\n' +
      '  forge build\n' +
      '  cat out/Greeter.sol/Greeter.json | jq -r .bytecode.object'
    )
  }

  const account  = privateKeyToAccount(privateKey)
  const wallet   = createWalletClient({ account, chain: zoraSepolia, transport: http() })
  const pubClient = createPublicClient({ chain: zoraSepolia, transport: http() })

  console.log('  Deploying Greeter on Zora Sepolia...')
  const deployHash = await wallet.deployContract({ abi: greeterAbi, bytecode: GREETER_BYTECODE })

  const receipt = await pubClient.waitForTransactionReceipt({ hash: deployHash })
  if (!receipt.contractAddress) throw new Error('Deployment failed — no contract address in receipt')

  console.log(`  Greeter deployed -> ${receipt.contractAddress}`)
  return receipt.contractAddress
}

async function readGreeting(address: `0x${string}`): Promise<string> {
  const client = createPublicClient({ chain: zoraSepolia, transport: http() })
  return client.readContract({
    address,
    abi: greeterAbi,
    functionName: 'getGreeting',
  })
}

async function main(): Promise<void> {
  logConfig('testnet')

  const privateKey = process.env.PRIVATE_KEY as `0x${string}`
  if (!privateKey) throw new Error('PRIVATE_KEY not set in .env')

  // Step 1 — Resolve or deploy the Greeter contract on Zora Sepolia
  logStep('Resolving Greeter contract (Zora Sepolia)')
  let greeterAddress: `0x${string}`

  if (process.env.GREETER_ADDRESS && process.env.GREETER_ADDRESS !== '0x0000000000000000000000000000000000000000') {
    greeterAddress = process.env.GREETER_ADDRESS as `0x${string}`
    console.log(`  Using existing Greeter at ${greeterAddress}`)
  } else {
    greeterAddress = await deployGreeter(privateKey)
    console.log()
    console.log(`  Add to .env to skip future deployment:`)
    console.log(`  GREETER_ADDRESS=${greeterAddress}`)
  }

  // Step 2 — Read the current greeting before sending
  logStep('Current greeting (before)')
  const before = await readGreeting(greeterAddress)
  console.log(`  greeting -> "${before || '(empty)'}"`)

  // Step 3 — Encode the setGreeting call
  logStep('Encoding message')
  const message = encodeFunctionData({
    abi: greeterAbi,
    functionName: 'setGreeting',
    args: ['Hello from OP Sepolia'],
  })
  console.log(`  encoded -> ${message}`)

  // Step 4 — Send from OP Sepolia to Zora Sepolia
  logStep('Sending message (OP Sepolia -> Zora Sepolia)')
  const result = await messenger.sendMessage({
    sourceChain: chains.source,
    destChain: chains.dest,
    target: greeterAddress,
    message,
  })
  logSendResult(result)

  // Step 5 — Wait for the CrossL2Inbox slot to be populated, then relay
  logStep('Waiting for slot propagation (testnet: ~2 min)')
  console.log('  Checking every 10 seconds...')

  let slotReady = false
  for (let i = 0; i < 18; i++) {
    await sleep(10_000)
    process.stdout.write(`\r  attempt ${i + 1}/18...`)

    try {
      await messenger.relayMessage({
        identifier: result.identifier,
        sourceChain: chains.source,
        destChain: chains.dest,
      })
      slotReady = true
      break
    } catch {
      // Slot not ready yet — keep waiting
    }
  }

  console.log()

  if (!slotReady) {
    console.log('  Relay timed out. The L2 node may need more time.')
    console.log('  Re-run the script with GREETER_ADDRESS set and skip to step 5.')
    process.exit(1)
  }

  console.log('  Relay submitted.')

  // Step 6 — Confirm the greeting was updated
  logStep('Reading greeting (after)')
  const after = await readGreeting(greeterAddress)
  console.log(`  greeting -> "${after}"`)

  logStep('Status')
  const status = await messenger.getMessageStatus({ msgHash: result.msgHash, destChain: chains.dest })
  logStatus(status)
}

main().catch(console.error)
