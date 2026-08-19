# Example 01 — Basic cross-chain message

Send a message from OP Sepolia to Zora Sepolia in four steps: encode, send, relay, confirm.

## What it does

1. Encodes a `receiveMessage(string)` call as ABI calldata
2. Calls `sendMessage` on OP Sepolia — emits a `SentMessage` log
3. Calls `relayMessage` on Zora Sepolia — executes the call on the target contract
4. Calls `getMessageStatus` to confirm the relay

## Prerequisites

- Node.js 18+
- ETH on OP Sepolia
  - Faucet: https://faucet.quicknode.com/optimism/sepolia
- A contract deployed on Zora Sepolia with a `receiveMessage(string)` function
  - Use example 03 to deploy the `Greeter` contract, which has a compatible `setGreeting(string)` function

## Setup

```bash
cp ../../.env.example ../../.env
# Set PRIVATE_KEY and TARGET_ADDRESS in .env
```

## Run

```bash
npm run example:01
```

## Expected output

```
Config:
  source  -> OP Sepolia (chainId: 11155420)
  dest    -> Zora Sepolia (chainId: 999999999)
  wallet  -> 0xf39F...2266

--------------------------------------------------
  Encoding message
--------------------------------------------------
  encoded -> 0x...

--------------------------------------------------
  Sending message (OP Sepolia -> Zora Sepolia)
--------------------------------------------------
  Message sent.
  txHash  -> 0x...
  msgHash -> 0x...

--------------------------------------------------
  Relaying message (Zora Sepolia)
--------------------------------------------------
  Relay transaction submitted.

--------------------------------------------------
  Checking status
--------------------------------------------------
  status  -> relayed
```

## Notes

- The relay must wait for the CrossL2Inbox slot to be populated by the L2 node.
  On testnet this takes 2–10 minutes after the send transaction. If the relay reverts with
  `NotInAccessList`, wait and retry.
- Copy the `msgHash` from the output to use with example 04 (status polling).
