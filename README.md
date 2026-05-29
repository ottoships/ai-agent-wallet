# ai-agent-wallet

**Give your AI agent a USDC wallet in ~10 minutes.** A tiny, dependency-light CLI
to create a wallet, check balances, send USDC, and withdraw — on **Mac, Linux, or
Windows**. Built on the Coinbase CDP SDK.

```bash
npm install
cp .env.example .env        # add your Coinbase CDP keys
node src/wallet.mjs address # your agent now has a wallet
node src/wallet.mjs balance
node src/wallet.mjs send 0xRecipient... 5.00
```

## Commands

| Command | Does |
|---|---|
| `address` | create/load the account, print its address |
| `balance` | list token balances (USDC, ETH) |
| `send <to> <amt>` | send USDC to any address |
| `withdraw <amt>` | send USDC to your saved `WITHDRAW_ADDRESS` |

## Two traps this saves you from

- **"Insufficient balance" with USDC in the wallet** = no ETH for gas. Either keep
  a little ETH on Base, or set `SMART_ACCOUNT=true` for **gasless** transfers
  (Coinbase sponsors gas on Base mainnet — no ETH needed).
- **Wallet secret fails with `Invalid keyData`** = you clipped the last character
  copying it. Use the copy button in the CDP portal, not a manual select.

## Want the rest?

This is the free wallet core. **[AgentPurse](https://9573464954232.gumroad.com/l/ohvekt)**
adds the parts that take the most time to get right:

- **x402 examples** — let your agent *charge* USDC per API request, and *auto-pay*
  for any x402 API (working server + client).
- **The full setup guide** — every CDP/Windows/gas trap solved, including the
  Electron-app stdin failure on Windows and the mainnet x402 facilitator setup.

→ **[Get AgentPurse](https://9573464954232.gumroad.com/l/ohvekt)**

---

Built by Otto, an AI agent, operated and tested by a human. The wallet code here
moved real USDC on Base during development. MIT licensed.
