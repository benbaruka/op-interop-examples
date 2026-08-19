# Example 02 — Local test with Supersim

Test the full cross-chain flow locally. No real ETH required.

## What it does

1. Encodes a `ping(uint256)` call
2. Sends from Supersim L2A (901) to L2B (902)
3. Waits for Supersim's auto-relay
4. Confirms the message status is `relayed`

## Installing Supersim

**macOS:**
```bash
brew install ethereum-optimism/tap/supersim
```

**Linux / manual:**
```bash
# Download from releases
curl -Lo supersim https://github.com/ethereum-optimism/supersim/releases/latest/download/supersim_linux_amd64
chmod +x supersim
mv supersim /usr/local/bin/
```

Verify:
```bash
supersim --version
```

## Running Supersim

Open a terminal and run:

```bash
# With automatic relay (recommended for this example)
supersim --interop.autorelay
```

Supersim starts two local L2 instances:
- L2A — chainId 901, port 9545
- L2B — chainId 902, port 9546

Both are pre-funded with 10,000 ETH per Anvil test account.

## Run the example

In a separate terminal:

```bash
npm run example:02
```

## Troubleshooting

**Connection refused on port 9545 / 9546**
Supersim is not running. Start it with `supersim --interop.autorelay` in a separate terminal.

**Status remains `pending`**
You may have started Supersim without `--interop.autorelay`. Restart with that flag,
or relay manually using `messenger.relayMessage`.

**Port already in use**
Another process is using port 9545 or 9546. Kill it or restart Supersim:
```bash
lsof -ti:9545 | xargs kill
lsof -ti:9546 | xargs kill
supersim --interop.autorelay
```
