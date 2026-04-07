# SENTINEL-X

AI trading agents with on-chain identity, audit artifacts, and risk controls for the lablab.ai AI Trading Agents hackathon.

## What it does

- Runs an ALPHA executor that generates trade decisions from market data.
- Runs an OMEGA auditor that validates intents before execution.
- Uses ERC-8004-style identity, validation, reputation, and vault contracts on Sepolia.
- Integrates Kraken CLI for exchange connectivity.
- Uses a live dashboard to show config, audits, vault state, and execution stats.

## Verified repo state

The following checks pass in this workspace:

- `npm run compile`
- `npm --prefix src/ui/dashboard run build`
- `npx hardhat test`

## Main entry points

- `scripts/register-agent.ts` registers ALPHA and OMEGA identities.
- `scripts/run-agent.ts` runs the live agent loop.
- `scripts/demo-killswitch.ts` demonstrates the rejected-intent flow.
- `scripts/dashboard.ts` prints a terminal summary of agent state.
- `src/ui/dashboard` contains the web dashboard.

## Core architecture

- `src/agent/index.ts` orchestrates signal generation, OMEGA review, vault checks, and execution.
- `src/agent/omega.ts` performs independent audit decisions.
- `src/onchain/riskRouter.ts` validates and submits trade intents.
- `src/onchain/vault.ts` reads capital allocation and vault state.
- `src/ui/dashboard/app/api/*` exposes live data for the UI.

## Strategies

The agent currently supports two real strategies:

- `PrismStrategy` for PRISM API-backed signals.
- `MomentumStrategy` as the local fallback.

There is no LLM strategy stub in the verified submission branch.

## Environment

Use `.env.example` as the reference for required variables. The most important ones are:

```bash
SEPOLIA_RPC_URL=
HACKATHON_VAULT_ADDRESS=
AGENT_ID=
OMEGA_AGENT_ID=
OMEGA_WALLET_PRIVATE_KEY=
KRAKEN_API_KEY=
KRAKEN_API_SECRET=
KRAKEN_SANDBOX=true
KRAKEN_CLI_PATH=kraken
PRISM_API_KEY=
REDIS_URL=
DATABASE_URL=
NEXT_PUBLIC_SEPOLIA_RPC_URL=
```

## Local runbook

1. Install dependencies.
2. Copy `.env.example` to `.env` and fill in the required values.
3. Register the agents:
   - `npm run register`
4. Run the agent:
   - `npm run run-agent`
5. Run the kill-switch demo:
   - `npm run demo`
6. Start the dashboard:
   - `npm run dashboard`

## Submission checklist

Before submitting to the hackathon, include:

- Public GitHub repository URL
- Live demo URL
- Cover image
- Video presentation
- Slide deck
- Short project description
- Long project description

If you have already registered the project on early.surge.xyz, include that submission reference as part of your final hackathon entry.

## Notes

- The dashboard reads live contract and DB-backed state where available.
- The demo and tests are designed to show the execution, validation, and rejection paths clearly.
- This repository keeps the hackathon flow explicit rather than hiding it behind an LLM-only wrapper.
