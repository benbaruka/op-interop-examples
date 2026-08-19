# Example 05 — Error handling

A reference for the most common errors when using op-interop-sdk, with catch patterns for each.

## Errors covered

| # | Error | Cause | Fix |
|---|-------|-------|-----|
| 1 | Missing private key | `PRIVATE_KEY` not set in `.env` | Set it before constructing `InteropMessenger` |
| 2 | Same source and destination | `sourceChain === destChain` | Use different chains |
| 3 | `NotInAccessList` | CrossL2Inbox slot not yet populated | Wait and retry |
| 4 | `MessageAlreadyRelayed` | `successfulMessages[msgHash]` is already true | Check status first |
| 5 | ABI encoding error | Wrong arg types for `encodeFunctionData` | Match args to the function ABI exactly |
| 6 | Wrong hash type to `getMessageStatus` | Passing `sentMsgHash` instead of `msgHash` | Use the `msgHash` from `sendMessage` result |

## Run

```bash
npm run example:05
```

No transactions are submitted — this example is read-only and demonstrates error patterns
through caught exceptions and inline explanations.

## The most important error: NotInAccessList

This is the most frequently encountered error in production. It means the CrossL2Inbox
slot for the message has not been populated by the L2 node yet.

Recovery pattern:

```typescript
import { ContractFunctionRevertedError } from 'viem'
import { sleep } from '../shared/utils.js'

async function relayWithRetry(
  messenger: InteropMessenger,
  params: RelayMessageParams,
  maxAttempts = 10,
  delayMs = 5_000,
): Promise<void> {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      await messenger.relayMessage(params)
      return  // success
    } catch (err) {
      const notReady =
        err instanceof ContractFunctionRevertedError &&
        err.reason?.includes('NotInAccessList')

      if (notReady && i < maxAttempts - 1) {
        console.log(`Slot not ready (attempt ${i + 1}/${maxAttempts}), retrying in ${delayMs}ms`)
        await sleep(delayMs)
      } else {
        throw err
      }
    }
  }
}
```

## The two hash types

`sendMessage` returns both:

```typescript
const result = await messenger.sendMessage({ ... })

result.msgHash     // ABI-encoded tracking hash — pass to getMessageStatus
result.identifier  // Log pointer — pass to relayMessage
```

Never pass `result.msgHash` to `relayMessage`, and never pass an identifier-derived hash
to `getMessageStatus`. See the [message hashes deep dive](https://op-interop-sdk.vercel.app/docs/concepts/message-hashes-deep-dive)
for the full explanation.
