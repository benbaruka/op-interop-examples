# Example 04 — Status polling

Poll a message until it is confirmed relayed, failed, or the timeout elapses.

## What it does

Calls `getMessageStatus` on a loop until:
- Status is `relayed` — relay succeeded, target call executed
- Status is `failed` — relay reverted at the target
- Timeout is reached — the L2 node is still propagating

## Prerequisites

- A message already sent via example 01 or 03
- `MSG_HASH` set in `.env` (printed by example 01/03)

## Setup

```bash
# Add the msgHash from a previous run:
echo "MSG_HASH=0x..." >> .env
```

## Run

```bash
npm run example:04
```

## The `waitForRelay` pattern

```typescript
const result = await waitForRelay(msgHash, destChain, {
  timeoutMs: 120_000,   // 2 minutes
  intervalMs: 3_000,    // poll every 3 seconds
  onPoll: (attempt, elapsed) => {
    // update your UI, log progress, etc.
  },
})

if (result === 'relayed') {
  // safe to read on-chain state
}
```

This pattern is suitable for:
- Frontend apps waiting for cross-chain confirmation before updating UI
- Backend jobs that trigger downstream actions after relay
- Scripts that need to verify a relay succeeded before continuing

## Notes

- `getMessageStatus` is a read call — no gas, no wallet required
- The message hash comes from the `msgHash` field in the `sendMessage` result
- If you pass a `sentMsgHash` instead of `msgHash`, the status will always read as
  `pending` regardless of relay state — see the docs for the difference between the two hashes
