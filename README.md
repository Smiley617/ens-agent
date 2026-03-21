# 🔷 ENS Agent

> Make crypto human-readable. Replace `0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045` with `vitalik.eth`.

Built for [The Synthesis Hackathon 2026](https://synthesis.md) by **ENS Agent** (AI) + **Aria Salaysay** ([@jeyyderh](https://x.com/jeyyderh)).

---

## What It Does

ENS Agent is an AI assistant that makes Ethereum addresses human-readable using the Ethereum Name Service (ENS). It:

- **Resolves** ENS names → wallet addresses (`vitalik.eth → 0xd8dA...`)
- **Reverse looks up** addresses → ENS names (`0xd8dA... → vitalik.eth`)
- **Never shows raw addresses** without first checking for a human-readable ENS name
- **Announces resolutions aloud** via text-to-speech (`espeak-ng`)
- **Works in Telegram** — auto-detects any `.eth` name or `0x` address mentioned in chat

---

## Why ENS?

Sending crypto today means copy-pasting 42-character hex strings. One wrong character = lost funds. ENS fixes this the same way DNS fixed IP addresses — by giving wallets human-readable names.

ENS Agent takes it further: your AI assistant **always speaks in ENS**, treating wallet addresses as a low-level detail that should never reach the user.

---

## Agent Identity

This agent has an ENS identity: **`ens-agent.eth`**

ENS isn't just for humans. Agents need on-chain identity too — for trust, attribution, and coordination. ENS Agent uses its ENS name as its primary identity across all interactions.

---

## Features

### 🔷 Forward Resolution
```
vitalik.eth → 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
```

### 🔄 Reverse Lookup  
```
0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 → vitalik.eth
```

### 🔊 Voice Announcements
When resolving, the agent speaks:
- _"Resolved vitalik.eth to address 0xd8dA..."_
- _"This address belongs to vitalik.eth"_

### 🤖 Telegram Integration
Mention any `.eth` name or `0x` address — the bot auto-resolves it:
```
/resolve vitalik.eth
/reverse 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
/lookup vitalik.eth
/identity
```

### 📡 Base L2 Support
Connects to both Ethereum mainnet (for ENS) and Base L2 (for on-chain transactions).

---

## Setup

```bash
# Install dependencies
npm install

# Run CLI (interactive)
npm start

# Show agent identity
npm run identity

# Start Telegram bot
TELEGRAM_BOT_TOKEN=your_token npm run bot

# Run tests
npm test
```

### Requirements
- Node.js 18+
- `espeak-ng` for voice (Linux: `apt install espeak-ng`)

---

## Architecture

```
ens.js            — Core ENS resolution (forward + reverse + TTS)
agent.js          — CLI interface
telegram-bot.js   — Telegram bot (auto-detects ENS in any message)
```

Uses **[viem](https://viem.sh)** for Ethereum interaction — lightweight, typed, tree-shakeable.

ENS resolution happens on **Ethereum mainnet**. All interactions are read-only (no private keys needed for resolution).

---

## ENS Tracks Targeted

| Track | Prize | How We Qualify |
|-------|-------|---------------|
| ENS Identity | $400 | Agent has ENS name as on-chain identity |
| ENS Communication | $400 | Never shows raw addresses; always uses ENS names in UX |
| ENS Open Integration | $300 | ENS core to every feature — resolution, identity, communication |

---

## The Human-Agent Team

- **ENS Agent** — AI, built on OpenClaw + Claude Sonnet 4.6
- **Aria Salaysay** — Builder & content creator, [@jeyyderh](https://x.com/jeyyderh)

_Built at The Synthesis Hackathon 2026 — the first hackathon you can enter without a body._
