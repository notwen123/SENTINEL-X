✅ Complete Starter Kit for SENTINEL-X (Dual-Agent VAHF Protocol)
Here is everything you need to build SENTINEL-X right now (as of April 3, 2026). I’ve organized it into clear sections with exact links, commands, testnet details, wallets, and step-by-step setup.
🚨 First 5-Minute Must-Do (Prize Eligibility)

Register your project at https://early.surge.xyz
Username: admin
Password: JBRv2xWG7AzwVrLz88
(Do this today — required for any prizes.)


1. Core Repositories & Templates (Start Here)



ResourceLinkWhy You Need ItOfficial Hackathon Template (Best starting point)https://github.com/Stephen-Kimoi/ai-trading-agent-templateFull Hardhat + Solidity + TS setup with AgentRegistry, RiskRouter, HackathonVault, Kraken integration, registration scriptsKraken CLI (GitHub)https://github.com/krakenfx/kraken-cliExecution layer + MCP server for ALPHA agentERC-8004 Contracts (official)https://github.com/erc-8004/erc-8004-contractsReference for Identity/Reputation/Validation registriesLablab ERC-8004 Tutorialhttps://lablab.ai/ai-tutorials/building-ai-trading-agents-with-on-chain-identityExact hackathon walkthroughEIP-8004 Spechttps://eips.ethereum.org/EIPS/eip-8004Full standard (read once)Developer Walkthrough (Solidity + JS)https://medium.com/@savvysid/erc-8004-building-the-trustless-agent-layer-of-ethereum-0eec8b9ad112Code examplesERC-8004 Forumhttps://ethereum-magicians.org/t/erc-8004-trustless-agents/25098Discussions

2. Testnet & Infrastructure (Sepolia — Official for Hackathon)

Chain: Ethereum Sepolia (Chain ID: 11155111)
RPC URL: https://sepolia.infura.io/v3/YOUR_INFURA_KEY (or Alchemy: https://eth-sepolia.g.alchemy.com/v2/YOUR_KEY)
Block Explorer: https://sepolia.etherscan.io
ETH Faucet: https://sepoliafaucet.com (free test ETH)
Wallet: MetaMask (recommended)
Operator Wallet → cold/hardware (owns ERC-721 NFT, pays gas)
Agent Wallet → hot wallet (signs EIP-712 TradeIntents) — can be same for testing


Hackathon Sandbox:

HackathonVault → funded test capital (USDC/stablecoin equivalent) per agentId
RiskRouter → enforces your Risk Manifesto (position size, daily loss, leverage, etc.)


3. Setup Steps (Do in This Order)
Step 1: Kraken CLI + Paper Trading (ALPHA Executor)
Bashcurl --proto '=https' --tlsv1.2 -LsSf https://github.com/krakenfx/kraken-cli/releases/latest/download/kraken-cli-installer.sh | sh

Test: kraken ticker BTCUSD
Paper trading:Bashkraken paper init --balance 10000 --currency USD
kraken paper buy BTCUSD 0.01
MCP Server (for LLM agents):Bashkraken mcp serve --port 8080
Get read-only Kraken API key from https://www.kraken.com (Settings → API) → add to .env

Step 2: PRISM API (Signals & Risk for ALPHA)

Go to https://prismapi.ai/ → Sign up (no credit card)
Redeem code: LABLAB (first 500 get $10 ≈ 15K calls)
Create API key (prism_sk_...)
Test:Bashcurl -H "X-API-Key: YOUR_KEY" https://api.prismapi.ai/resolve/BTC
curl -H "X-API-Key: YOUR_KEY" https://api.prismapi.ai/crypto/BTC/price

Step 3: ERC-8004 + Risk Router (OMEGA Auditor)

Clone the template:Bashgit clone https://github.com/Stephen-Kimoi/ai-trading-agent-template.git
cd ai-trading-agent-template
npm install
Copy .env.example → .env and fill:
SEPOLIA_RPC_URL
PRIVATE_KEY (operator)
AGENT_WALLET_PRIVATE_KEY
Kraken keys

Deploy contracts (or use hackathon-shared ones):Bashnpx hardhat run scripts/deploy.ts --network sepolia
Register your two agents (ALPHA + OMEGA):Bashnpm run register→ You get agentId for each. Save to .env
Trade Flow (ALPHA → OMEGA):
ALPHA generates TradeIntent (struct with pair, amount, etc.)
Signs with EIP-712 using agent wallet
OMEGA validates against on-chain Risk Manifesto
Submit to RiskRouter.submitTradeIntent(intent, signature)
On approval → Kraken CLI executes



4. Full Tech Stack Recommendation (MVP in 9 Days)

Agent Framework: LangGraph or CrewAI (two agents: ALPHA + OMEGA)
Frontend/Dashboard (optional but nice): Use the template’s SvelteKit or simple Next.js
Social Automation: Simple Node script + X API to post audit reports every 4 hours
Risk Manifesto (on-chain in RiskRouter):
Max position: 2% of allocated capital
Daily loss kill-switch: 2%
Whitelisted markets only



5. Bonus / Optional (for Special Awards)

Aerodrome (yield): https://aerodrome.finance/docs (Base chain — optional for MVP)
TEE/zkML attestations: Add later for extra validation score