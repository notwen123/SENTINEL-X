
# SENTINEL-X

**The World’s First Verifiable Autonomous Hedge Fund (VAHF) Protocol**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Hackathon](https://img.shields.io/badge/Hackathon-lablab.ai%20AI%20Trading%20Agents-00A3FF)](https://lablab.ai/ai-hackathons/ai-trading-agents)
![Built with](https://img.shields.io/badge/Built%20with-Kraken%20CLI%20%2B%20ERC--8004%20%2B%20PRISM-brightgreen)

**A dual-agent self-auditing system that separates execution from validation** — giving AI agents **real financial power with cryptographic trust**.

**Project registered on early.surge.xyz** — Eligible for the full $55,000 prize pool.

---

## The Problem: The Trust Gap in Agentic Finance

AI agents are getting incredibly powerful at analyzing markets and generating alpha.

But institutions, hedge funds, and retail capital **still refuse to give them real money**.

**Why?**

- **No verifiable identity** — Anyone can claim to be an “AI trader”.
- **No independent validation** — The same agent that proposes a trade also executes it (single point of failure).
- **No on-chain reputation** — Past performance can be faked or hidden.
- **No enforceable risk guardrails** — A poisoned prompt or rogue update can wipe out capital in seconds.
- **Blind trust** — Traditional funds fear “black box” agents that could lose millions without accountability.

Result:  
AI agents manage only ~$100M+ in real capital today, while the potential market is in the **trillions**. The **Trust Gap** is the biggest blocker to the agentic economy.

---

## The Solution: SENTINEL-X — Dual-Agent Verifiable Hedge Fund Protocol

**SENTINEL-X** is not just another trading bot.

It is a **self-auditing governance system** consisting of two specialized agents that work together:

- **Agent ALPHA (Executor)**: Generates high-alpha signals using institutional-grade data and executes trades via Kraken CLI.
- **Agent OMEGA (Auditor)**: Independently validates every trade intent against an on-chain **Risk Manifesto** before execution.

Every decision produces **cryptographic proof** (EIP-712 signed validation artifacts) that is recorded on-chain via **ERC-8004** registries. This creates **immutable reputation** that grows with every verified successful (and safe) action.

**Core Flow**:
1. ALPHA detects signal (via PRISM API) → creates signed TradeIntent.
2. OMEGA audits intent against on-chain rules (position size, drawdown limits, etc.).
3. If approved → Risk Router executes via Kraken CLI.
4. Full audit report is automatically posted on X/Twitter for transparency.

**Demo Highlight**: Watch a poisoned prompt attempt to trigger a reckless trade — OMEGA instantly kills it on-chain.

---

## Why SENTINEL-X is Uniquely Positioned to Win

| Aspect                        | Typical Submissions                  | SENTINEL-X                                      |
|-------------------------------|--------------------------------------|-------------------------------------------------|
| Architecture                  | Single agent                         | **True dual-agent governance** (ALPHA + OMEGA) |
| Trust Model                   | Self-reported                        | **Independent on-chain validation**            |
| Risk Control                  | Code-level (easy to bypass)          | **Hard on-chain Risk Router + kill-switch**    |
| Reputation                    | Off-chain or none                    | **ERC-8004 Identity + Reputation Registry**    |
| Transparency                  | Demo only                            | **Automated public audit reports every 4h**    |
| Demo Power                    | “It made profit”                     | **“Bad trade blocked live on-chain”**          |

**SENTINEL-X** directly targets:
- **Best Validation & Trust Model** award
- **Best Compliance & Risk Guardrails** award
- Combined Kraken + ERC-8004 track

While most teams build “a trader”, we built **the verifiable hedge fund protocol**.

---

## Market Opportunity

- **AI Agent Economy**: Projected to reach **$30 trillion** by 2030.
- **Autonomous Financial Agents**: Expected to manage at least **5% of DeFi** by end of 2026 (billions in AUM).
- **Current Reality**: AI agents already manage over $100M in crypto with strong yields, but growth is blocked by trust issues.
- **Institutional Demand**: Traditional hedge funds and asset managers desperately need **compliance-grade verification** for AI execution by 2027.

**Business Model (Reputation as a Service — RaaS)**:
- Institutional licensing of the OMEGA Auditor framework
- Reputation mining — other agents pay for validation by SENTINEL-X
- Future VAHF vault with management + performance fees
- White-label trust layer for any AI trading system

This is not a hackathon demo — it is the foundation of a fundable protocol in the exploding agentic finance space.

---

## Tech Stack

- **Execution Layer**: Kraken CLI (Rust binary + built-in MCP server) + read-only API key
- **Market Intelligence**: Strykr PRISM API (signals, risk, universal asset resolution)
- **Trust Layer**: ERC-8004 Identity, Reputation & Validation Registries (on Sepolia testnet)
- **Risk Enforcement**: Hackathon-provided Risk Router + on-chain Risk Manifesto
- **Agent Framework**: LangGraph / CrewAI (ALPHA + OMEGA dual agents)
- **Signing**: EIP-712 typed data + EIP-1271 support
- **Social Layer**: Automated X audit report posting
- **Testnet**: Ethereum Sepolia (Chain ID: 11155111)

**Testnet Details**:
- RPC: `https://rpc.sepolia.org` or Infura/Alchemy
- Faucet: https://sepoliafaucet.com
- Explorer: https://sepolia.etherscan.io

---

## Submitted Workflow (MVP)

```mermaid
graph TD
    A[PRISM API Signals] --> B[ALPHA Agent]
    B --> C[Generate EIP-712 TradeIntent]
    C --> D[OMEGA Auditor]
    D --> E{Validate vs Risk Manifesto?}
    E -->|Yes| F[Risk Router Approval]
    E -->|No| G[Kill Trade + Log Artifact]
    F --> H[Kraken CLI Execution]
    H --> I[On-chain Reputation Update]
    I --> J[Automated X Audit Report]
