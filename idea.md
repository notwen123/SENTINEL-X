The Product: SENTINEL-X
The World’s First Verifiable Autonomous Hedge Fund (VAHF) Protocol
SENTINEL-X is not one agent; it is a Dual-Agent Governance System that solves the "Trust Gap" by separating Execution from Validation.

The Core Architecture (The "Secret Sauce")
Most competitors will build one agent that talks to Kraken. You will build a Self-Auditing Pair:


Agent ALPHA (The Executor): Uses Strykr (PRISM) for high-alpha signals and Kraken CLI for high-liquidity execution.
Agent OMEGA (The Auditor): An independent agent that monitors ALPHA. It uses ERC-8004 to validate every trade intent against a "Risk Manifesto" (on-chain rules) before the trade is final.


Why This Wins Both Tracks (The Strategy)
Track 1: Kraken Challenge (PnL & Social)


The Execution: Use Kraken CLI’s MCP Server. This allows your AI to "see" the exchange as a native part of its brain, reducing latency and errors. By using PRISM's /signals/ and /risk/ endpoints, you aren't just guessing; you are using institutional-grade data.
Social Dominance: Automate Sentinel-X to post its "Audit Reports" to X/Twitter every 4 hours.

  * Example Post: "Sentinel-X Alpha just executed a $5k BTC long on @KrakenFX. Sentinel-X Omega verified the risk as 'Low' via ERC-8004. Transparency is the new Alpha. #KrakenHackathon #AgenticFinance"
  * Why: This satisfies the Social Engagement metric quantitatively while making your project look like a professional firm.
Track 2: ERC-8004 Challenge (Trust & Risk)

The Identity: Your agents aren't just "wallets." They are ERC-8004 Identities (NFTs). Their "Reputation" is earned by the Auditor agent posting "Validation Artifacts" for every successful risk check.
Risk-Adjusted Glory: While other bots will have "Drawdowns" (huge losses), Sentinel-X uses its Auditor agent to "kill" any trade that exceeds a 2% loss limit on-chain via the Risk Router. Judges will value a 10% profit with 0% major drawdown over a 50% profit with 40% risk.


The Business Model: "Reputation as a Service" (RaaS)
To get the Surge Grant, you must show how this makes money beyond the hackathon:


Institutional Licensing: Traditional funds want to use AI but are scared of "rogue agents." You license the Sentinel-X Auditor framework to them so they can monitor their own bots.
Reputation Mining: As your agent builds a 100/100 reputation on the ERC-8004 Registry, it becomes an "Oracle of Trust." Other agents can "pay" your Auditor agent to validate their trades.
Vesting Strategy: By building a protocol, you justify the 12-month linear vesting of the $SURGE tokens. You aren't "cashing out"; you are building the foundation of a 2026 financial giant.


How to Beat Competitors "Brutally"
The "Never Think" Factor: The Kill-Switch.
In your demo, do not just show the bot winning. Show the bot trying to make a "bad" trade (a fake hack/poisoned prompt) and show the Auditor agent blocking it on-chain. > The Pitch to Judges: "Everyone else built a trader. We built the Exchange, the Auditor, and the Fund in one system. Sentinel-X doesn't ask for trust; it proves it on every block."
Implementation Checklist for 1st Place:
Registry: Mint two Agent IDs on the ERC-8004 Identity Registry immediately.
MCP Integration: Run the Kraken CLI as an MCP server to let your LLM interact via natural language "Intents."
Risk Router: Hard-code your "Stop-Loss" logic into the Risk Router contract so it’s physically impossible for your agent to lose the sandbox capital.
PRISM Credits: Use the LABLAB code on prismapi.ai to get the 15k calls needed for high-frequency sentiment analysis.