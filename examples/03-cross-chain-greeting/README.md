# Example 03 — Cross-chain greeting

Deploy a `Greeter` contract on Zora Sepolia and update its state from OP Sepolia via a cross-chain message.

## Flow

```
OP Sepolia                          Zora Sepolia
    |                                    |
    |-- sendMessage(setGreeting) ------> |
    |                                    |-- (slot populated by L2 node)
    |-- relayMessage -----------------> |
    |                                    |-- Greeter.setGreeting() called
    |-- getMessageStatus --------------> "relayed"
    |                                    |
    |                                    |-- getGreeting() -> "Hello from OP Sepolia"
```

## Prerequisites

- ETH on OP Sepolia and Zora Sepolia
- Forge (for compiling Greeter.sol): https://book.getfoundry.sh/getting-started/installation
- PRIVATE_KEY set in .env

## Compile the contract

```bash
cd examples/03-cross-chain-greeting
forge init --no-git --no-commit .
forge build
```

Then add the bytecode to `.env`:

```bash
export GREETER_BYTECODE=$(cat out/Greeter.sol/Greeter.json | jq -r .bytecode.object)
echo "GREETER_BYTECODE=$GREETER_BYTECODE" >> ../../.env
```

## Run

```bash
npm run example:03
```

On first run, the script deploys the Greeter contract and prints its address.
Add it to `.env` as `GREETER_ADDRESS` to skip deployment on subsequent runs.

## Verify on-chain

After the relay completes, read the greeting directly with cast:

```bash
cast call <GREETER_ADDRESS> "getGreeting()(string)" \
  --rpc-url https://sepolia.rpc.zora.energy
```

Expected output: `"Hello from OP Sepolia"`

## Notes

- The relay step polls every 10 seconds for up to 3 minutes, waiting for the
  CrossL2Inbox slot to be populated by the Zora Sepolia L2 node.
- `Greeter.setGreeting` validates `msg.sender == MESSENGER` — only the
  `L2ToL2CrossDomainMessenger` at `0x4200...0023` can call it.
