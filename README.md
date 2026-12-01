# op-interop-examples

Concrete examples for [op-interop-sdk](https://github.com/benbaruka/op-interop-sdk) —
the TypeScript SDK for native cross-chain messaging on the Optimism Superchain.

## Examples

| # | Name | Description | Mode |
|---|------|-------------|------|
| 01 | basic-message | Minimal send + relay + status check | Testnet |
| 02 | supersim-local | Full flow in local Supersim | Local |
| 03 | cross-chain-greeting | Deploy a contract + send + relay + verify | Testnet |
| 04 | status-polling | Wait for relay confirmation with timeout | Testnet |
| 05 | error-handling | Common errors and how to handle them | Any |

## Installation

```bash
npm install
cp .env.example .env
# Set PRIVATE_KEY in .env
```

## Running examples

```bash
npm run example:02   # Local — requires Supersim (no ETH needed)
npm run example:01   # Testnet — requires ETH on OP Sepolia
npm run example:03   # Testnet — requires ETH on OP Sepolia + Zora Sepolia
npm run example:04   # Testnet — requires a msgHash from example:01 or example:03
npm run example:05   # Any — read-only, no transactions
```

## Prerequisites

- Node.js 18+
- For local examples: Supersim (`brew install ethereum-optimism/tap/supersim`)
- For testnet examples: ETH on OP Sepolia
  - Faucet: https://faucet.quicknode.com/optimism/sepolia

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `PRIVATE_KEY` | Yes | Wallet private key (hex, with 0x prefix) |
| `TARGET_ADDRESS` | Example 01 | Contract on Zora Sepolia with `receiveMessage(string)` |
| `GREETER_ADDRESS` | Example 03 | Greeter contract address (skip deployment if set) |
| `GREETER_BYTECODE` | Example 03 | Compiled bytecode for Greeter.sol |
| `MSG_HASH` | Example 04 | Message hash from a previous send |

## Links

- SDK: https://npmjs.com/package/op-interop-sdk
- Source: https://github.com/benbaruka/op-interop-sdk
- Docs: https://op-interop-demo.vercel.app
- Optimism interop docs: https://docs.optimism.io/stack/interop

## License

MIT
