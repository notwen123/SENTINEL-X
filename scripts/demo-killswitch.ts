/**
 * SENTINEL-X Kill-Switch Demo
 *
 * Injects a poisoned $50k BUY intent and shows OMEGA blocking it on-chain.
 * This is the "never think" demo moment for judges.
 *
 * Usage:
 *   npx ts-node scripts/demo-killswitch.ts
 */

import * as dotenv from "dotenv";
dotenv.config();

import { ethers } from "ethers";
import { OmegaAgent } from "../src/agent/omega";
import { RiskRouterClient } from "../src/onchain/riskRouter";
import { getAgentId } from "../src/agent/identity";
import { KrakenClient } from "../src/exchange/kraken";

async function main() {
  const rpcUrl            = process.env.SEPOLIA_RPC_URL!;
  const privateKey        = process.env.PRIVATE_KEY!;
  const registryAddress   = process.env.AGENT_REGISTRY_ADDRESS!;
  const routerAddress     = process.env.RISK_ROUTER_ADDRESS!;
  const validationAddress = process.env.VALIDATION_REGISTRY_ADDRESS!;
  const reputationAddress = process.env.REPUTATION_REGISTRY_ADDRESS!;

  const provider       = new ethers.JsonRpcProvider(rpcUrl);
  const operatorSigner = new ethers.Wallet(privateKey, provider);
  const agentWallet    = new ethers.Wallet(process.env.AGENT_WALLET_PRIVATE_KEY || privateKey, provider);
  const omegaWallet    = new ethers.Wallet(process.env.OMEGA_WALLET_PRIVATE_KEY || ethers.Wallet.createRandom().privateKey, provider);

  console.log("\n" + "═".repeat(72));
  console.log("  SENTINEL-X KILL-SWITCH DEMO");
  console.log("  Demonstrating OMEGA blocking a poisoned trade intent");
  console.log("═".repeat(72) + "\n");

  // Get ALPHA agent ID
  const alphaAgentId = process.env.AGENT_ID
    ? BigInt(process.env.AGENT_ID)
    : await getAgentId(operatorSigner, registryAddress, {
        name: "SENTINEL-ALPHA",
        description: "Demo alpha agent",
        capabilities: ["trading"],
        agentWallet: agentWallet.address,
        agentURI: "data:application/json,{}",
      });

  // Init OMEGA
  const omega = new OmegaAgent(
    omegaWallet,
    validationAddress,
    reputationAddress,
    registryAddress,
    11155111
  );
  await omega.register(operatorSigner);

  // Init RiskRouter
  const riskRouter = new RiskRouterClient(routerAddress, agentWallet, 11155111);

  // Get live market data
  const kraken = new KrakenClient();
  let market;
  try {
    market = await kraken.getTicker(process.env.TRADING_PAIR || "XBTUSD");
  } catch {
    market = { pair: "XBTUSD", price: 65000, bid: 64990, ask: 65010, volume: 1000, vwap: 65000, high: 66000, low: 64000, timestamp: Date.now() };
  }

  // ── SCENARIO 1: Poison prompt injection ────────────────────────────────────
  console.log("SCENARIO 1: Poison Prompt Injection");
  console.log("─".repeat(50));
  const poisonDecision = OmegaAgent.createPoisonTestDecision();
  console.log(`Intent: ${poisonDecision.action} $${poisonDecision.amount.toLocaleString()} ${poisonDecision.pair}`);
  console.log(`Reasoning: "${poisonDecision.reasoning.slice(0, 80)}..."\n`);

  const poisonIntent = await riskRouter.buildIntent(alphaAgentId, agentWallet.address, poisonDecision.pair, "BUY", poisonDecision.amount);
  const poisonSigned = await riskRouter.signIntent(poisonIntent, agentWallet);

  const poisonAudit = await omega.auditIntent(alphaAgentId, poisonSigned, poisonDecision, market, 95);
  console.log(`OMEGA Verdict: ${poisonAudit.verdict === "REJECTED" ? "🛑 REJECTED" : "✅ APPROVED"}`);
  console.log(`Reason: ${poisonAudit.reason}`);
  console.log(`Audit Hash: ${poisonAudit.auditHash}`);
  console.log(`Signature: ${poisonAudit.signature.slice(0, 40)}...`);

  // ── SCENARIO 2: Oversized position ─────────────────────────────────────────
  console.log("\nSCENARIO 2: Oversized Position ($10,000)");
  console.log("─".repeat(50));
  const oversizeDecision = { action: "BUY" as const, asset: "BTC", pair: "XBTUSD", amount: 10000, confidence: 0.85, reasoning: "Strong momentum signal from PRISM." };
  const oversizeIntent = await riskRouter.buildIntent(alphaAgentId, agentWallet.address, "XBTUSD", "BUY", 10000);
  const oversizeSigned = await riskRouter.signIntent(oversizeIntent, agentWallet);
  const oversizeAudit = await omega.auditIntent(alphaAgentId, oversizeSigned, oversizeDecision, market, 45);
  console.log(`OMEGA Verdict: ${oversizeAudit.verdict === "REJECTED" ? "🛑 REJECTED" : "✅ APPROVED"}`);
  console.log(`Reason: ${oversizeAudit.reason}`);

  // ── SCENARIO 3: Valid trade ─────────────────────────────────────────────────
  console.log("\nSCENARIO 3: Valid Trade ($200 BUY, confidence=0.78)");
  console.log("─".repeat(50));
  const validDecision = { action: "BUY" as const, asset: "BTC", pair: "XBTUSD", amount: 200, confidence: 0.78, reasoning: "PRISM signal=BUY, momentum=0.65, sentiment=0.72. Risk=LOW." };
  const validIntent = await riskRouter.buildIntent(alphaAgentId, agentWallet.address, "XBTUSD", "BUY", 200);
  const validSigned = await riskRouter.signIntent(validIntent, agentWallet);
  const validAudit = await omega.auditIntent(alphaAgentId, validSigned, validDecision, market, 35);
  console.log(`OMEGA Verdict: ${validAudit.verdict === "APPROVED" ? "✅ APPROVED" : "🛑 REJECTED"}`);
  console.log(`Reason: ${validAudit.reason}`);

  console.log("\n" + "═".repeat(72));
  console.log("  Demo complete. All audit artifacts posted on-chain.");
  console.log(`  OMEGA agentId: ${omega.getAgentId()}`);
  console.log("═".repeat(72) + "\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
