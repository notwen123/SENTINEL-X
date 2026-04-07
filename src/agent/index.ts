/**
 * SENTINEL-X — Main Agent Loop
 *
 * Dual-agent governance: ALPHA (executor) + OMEGA (auditor)
 *
 * Each tick:
 *   1. Fetch market data via Kraken CLI
 *   2. ALPHA: Strategy.analyze(market) → TradeDecision
 *   3. ALPHA: Format human-readable explanation
 *   4. If BUY/SELL:
 *      a. Build + sign TradeIntent (EIP-712, agentWallet)
 *      b. OMEGA: auditIntent() — independent on-chain validation
 *      c. If OMEGA APPROVED → submit to RiskRouter → execute via Kraken CLI
 *      d. If OMEGA REJECTED → log artifact, skip trade, optionally post alert
 *   5. Generate EIP-712 signed checkpoint (ALPHA)
 *   6. Post checkpoint hash to ValidationRegistry
 *   7. Append checkpoint to checkpoints.jsonl
 *   8. OMEGA posts AuditArtifact to ValidationRegistry
 *   9. Post 4-hour summary to X (if interval elapsed)
 *
 * POISON_TEST=true → injects a rogue $50k intent to demo the kill-switch
 */

import * as dotenv from "dotenv";
dotenv.config();

import { ethers } from "ethers";
import * as fs from "fs";
import * as path from "path";

import { TradingStrategy } from "../types/index";
import { getAgentId, getAgentRegistration } from "./identity";
import { PrismStrategy, MomentumStrategy } from "./strategy";
import { OmegaAgent } from "./omega";
import { KrakenClient } from "../exchange/kraken";
import { VaultClient } from "../onchain/vault";
import { RiskRouterClient } from "../onchain/riskRouter";
import { ValidationRegistryClient } from "../onchain/validationRegistry";
import { ReputationRegistryClient, FeedbackType } from "../onchain/reputationRegistry";
import { formatExplanation, formatCheckpointLog } from "../explainability/reasoner";
import { generateCheckpoint } from "../explainability/checkpoint";
import { AuditReporter } from "../social/reporter";
import { DbClient } from "../db/client";
import { tradeQueue } from "../queue/engine";

// ─────────────────────────────────────────────────────────────────────────────
// Config
// ─────────────────────────────────────────────────────────────────────────────

const SEPOLIA_CHAIN_ID  = 11155111;
const TRADING_PAIR      = process.env.TRADING_PAIR || "XBTUSD";
const POLL_INTERVAL     = parseInt(process.env.POLL_INTERVAL_MS || "30000");
const CHECKPOINTS_FILE  = path.join(process.cwd(), "checkpoints.jsonl");
const HOLD_INTENT_HASH  = ethers.ZeroHash;
const POISON_TEST       = process.env.POISON_TEST === "true";

function requireEnv(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required env var: ${key}`);
  return val;
}

// ─────────────────────────────────────────────────────────────────────────────
// Agent runner
// ─────────────────────────────────────────────────────────────────────────────

export async function runAgent(strategy: TradingStrategy) {
  const rpcUrl              = requireEnv("SEPOLIA_RPC_URL");
  const privateKey          = requireEnv("PRIVATE_KEY");
  const registryAddress     = requireEnv("AGENT_REGISTRY_ADDRESS");
  const vaultAddress        = requireEnv("HACKATHON_VAULT_ADDRESS");
  const routerAddress       = requireEnv("RISK_ROUTER_ADDRESS");
  const validationAddress   = requireEnv("VALIDATION_REGISTRY_ADDRESS");
  const reputationAddress   = requireEnv("REPUTATION_REGISTRY_ADDRESS");

  const provider        = new ethers.JsonRpcProvider(rpcUrl);
  const operatorSigner  = new ethers.Wallet(privateKey, provider);

  // ALPHA hot wallet
  const agentWalletKey  = process.env.AGENT_WALLET_PRIVATE_KEY || privateKey;
  const agentWallet     = new ethers.Wallet(agentWalletKey, provider);

  // OMEGA hot wallet (separate identity)
  const omegaWalletKey  = process.env.OMEGA_WALLET_PRIVATE_KEY || ethers.Wallet.createRandom().privateKey;
  const omegaWallet     = new ethers.Wallet(omegaWalletKey, provider);

  // ── Register ALPHA ─────────────────────────────────────────────────────────
  const alphaAgentId = await getAgentId(operatorSigner, registryAddress, {
    name: "SENTINEL-ALPHA",
    description: "SENTINEL-X executor agent. Uses PRISM institutional signals + Kraken CLI for high-alpha trade execution.",
    capabilities: ["trading", "analysis", "explainability", "eip712-signing", "prism-signals"],
    agentWallet: agentWallet.address,
    agentURI: `data:application/json,${encodeURIComponent(JSON.stringify({
      name: "SENTINEL-ALPHA",
      role: "executor",
      version: "1.0.0",
      agentWallet: agentWallet.address,
    }))}`,
  });

  const reg = await getAgentRegistration(provider, registryAddress, alphaAgentId);
  console.log(`[alpha] agentWallet: ${reg.agentWallet}`);

  // ── Register OMEGA ─────────────────────────────────────────────────────────
  const omega = new OmegaAgent(omegaWallet, validationAddress, reputationAddress, registryAddress, SEPOLIA_CHAIN_ID);
  const omegaAgentId = await omega.register(operatorSigner);

  // ── Init clients ───────────────────────────────────────────────────────────
  const kraken      = new KrakenClient();
  const vault       = new VaultClient(vaultAddress, provider);
  const riskRouter  = new RiskRouterClient(routerAddress, agentWallet, SEPOLIA_CHAIN_ID);
  const validation  = new ValidationRegistryClient(validationAddress, agentWallet);
  const reputation  = new ReputationRegistryClient(reputationAddress, agentWallet);
  const reporter    = new AuditReporter();

  // ── Init DB ──────────────────────────────────────────────────────────────
  await DbClient.init();

  // Upsert ALPHA
  await DbClient.upsertAgent({
    agentId: alphaAgentId,
    name: "SENTINEL-ALPHA",
    role: "executor",
    version: "1.0.0",
    address: agentWallet.address,
    metadata: { capabilities: ["trading", "prism-signals"] },
  });

  // Upsert OMEGA
  await DbClient.upsertAgent({
    agentId: omegaAgentId,
    name: "SENTINEL-OMEGA",
    role: "auditor",
    version: "1.0.0",
    address: omegaWallet.address,
    metadata: { riskManifesto: "hard-coded TS" },
  });

  console.log(`\n${"═".repeat(72)}`);
  console.log(`  SENTINEL-X — Dual-Agent Verifiable Hedge Fund Protocol`);
  console.log(`${"═".repeat(72)}`);
  console.log(`  ALPHA agentId : ${alphaAgentId}`);
  console.log(`  OMEGA agentId : ${omegaAgentId}`);
  console.log(`  Pair          : ${TRADING_PAIR}`);
  console.log(`  Interval      : ${POLL_INTERVAL / 1000}s`);
  console.log(`  Poison Test   : ${POISON_TEST ? "⚠️  ENABLED" : "disabled"}`);
  console.log(`${"═".repeat(72)}\n`);

  // ─────────────────────────────────────────────────────────────────────────
  // Main tick
  // ─────────────────────────────────────────────────────────────────────────

  const tick = async () => {
    try {
      // 1. Fetch market data
      const market = await kraken.getTicker(TRADING_PAIR);
      console.log(`\n[alpha] ${TRADING_PAIR} @ $${market.price.toLocaleString()} | bid=${market.bid} ask=${market.ask}`);

      // 2. ALPHA strategy decision
      let decision = await strategy.analyze(market);

      // POISON TEST — inject rogue intent for demo
      if (POISON_TEST) {
        console.log("\n⚠️  [POISON TEST] Injecting rogue $50k BUY intent...");
        decision = OmegaAgent.createPoisonTestDecision();
      }

      // Enforce vault-backed capital before any execution path can proceed.
      if (decision.action !== "HOLD" && decision.amount > 0) {
        let ethUsdPrice: number | null = null;
        try {
          ethUsdPrice = TRADING_PAIR === "ETHUSD" ? market.price : (await kraken.getTicker("ETHUSD")).price;
        } catch (err) {
          console.warn(`[vault] Could not fetch ETH/USD price for capital check: ${(err as Error).message}`);
        }

        if (!ethUsdPrice) {
          decision = {
            ...decision,
            action: "HOLD",
            amount: 0,
            reasoning: `${decision.reasoning} [BLOCKED: unable to verify vault capital]`,
          };
        } else {
          try {
            const capitalOk = await vault.hasSufficientCapital(alphaAgentId, decision.amount, ethUsdPrice);
            if (!capitalOk) {
              console.warn(`[vault] Insufficient allocated capital for ${decision.pair} $${decision.amount}`);
              decision = {
                ...decision,
                action: "HOLD",
                amount: 0,
                reasoning: `${decision.reasoning} [BLOCKED by vault capital check]`,
              };
            }
          } catch (err) {
            console.warn(`[vault] Capital check failed: ${(err as Error).message}`);
            decision = {
              ...decision,
              action: "HOLD",
              amount: 0,
              reasoning: `${decision.reasoning} [BLOCKED: vault check unavailable]`,
            };
          }
        }
      }

      // 3. Human-readable explanation
      const explanation = formatExplanation(decision, market);
      console.log(explanation);

      let intentHash = HOLD_INTENT_HASH;
      let executedTxHash: string | undefined;

      // 4. Actionable trade
      if (decision.action !== "HOLD" && decision.amount > 0) {

        // 4a. Build + sign TradeIntent (EIP-712)
        const intent = await riskRouter.buildIntent(
          alphaAgentId,
          agentWallet.address,
          decision.pair,
          decision.action as "BUY" | "SELL",
          decision.amount
        );
        const signed = await riskRouter.signIntent(intent, agentWallet);
        intentHash = signed.intentHash;

        console.log(`[alpha] TradeIntent signed. nonce=${intent.nonce}, hash=${intentHash.slice(0, 20)}...`);

        // Record intent in DB
        await DbClient.recordIntent(
          intentHash,
          alphaAgentId,
          decision.pair,
          decision.action,
          intent.amountUsdScaled,
          intent.nonce,
          intent.deadline,
          signed.signature,
          decision
        );

        // 4b. OMEGA audit — independent validation
        console.log(`[omega] Auditing intent...`);
        const auditResult = await omega.auditIntent(
          alphaAgentId,
          signed,
          decision,
          market,
          50 // default risk score; replace with prism.getRisk() score in PrismStrategy
        );

        // Log audit entry
        reporter.logAudit({
          timestamp: auditResult.timestamp,
          alphaAgentId: alphaAgentId.toString(),
          omegaAgentId: auditResult.omegaAgentId,
          verdict: auditResult.verdict,
          reason: auditResult.reason,
          riskLevel: auditResult.riskLevel,
          riskScore: auditResult.riskScore,
          action: decision.action,
          pair: decision.pair,
          amount: decision.amount,
          price: market.price,
          confidence: decision.confidence,
          auditHash: auditResult.auditHash,
          intentHash: auditResult.intentHash,
        });

        // Record audit result in DB
        await DbClient.recordAudit(auditResult);

        if (auditResult.verdict === "REJECTED") {
          console.warn(`\n🛑 [OMEGA] REJECTED: ${auditResult.reason}`);
          console.warn(`   Audit hash: ${auditResult.auditHash}`);
          decision.action = "HOLD";
          decision.amount = 0;
          decision.reasoning += ` [BLOCKED by OMEGA: ${auditResult.reason}]`;

          // Post rejection alert to X (especially for poison test)
          if (POISON_TEST || auditResult.riskLevel === "EXTREME") {
            await reporter.postRejectionAlert(auditResult, { action: decision.action, amount: intent.amountUsdScaled ? Number(intent.amountUsdScaled) / 100 : 0, pair: decision.pair });
          }

        } else {
          console.log(`\n✅ [OMEGA] APPROVED: ${auditResult.reason}`);

          // 4c. Submit to RiskRouter (on-chain)
          const routerResult = await riskRouter.submitIntent(signed);

          if (!routerResult.approved) {
            console.warn(`[router] REJECTED by RiskRouter: ${routerResult.reason}`);
            decision.action = "HOLD";
            decision.amount = 0;
            decision.reasoning += ` [BLOCKED by RiskRouter: ${routerResult.reason}]`;
          } else {
            // 4d. Queue execution via BullMQ (reliable, retries)
            const volumeBase = (decision.amount / market.price).toFixed(8);
            await tradeQueue.add(`trade-${intentHash.slice(0, 8)}`, {
              intentHash,
              pair: decision.pair,
              action: decision.action,
              volume: Number(volumeBase),
              price: market.price,
              amountUsd: decision.amount
            });
            
            console.log(`[alpha] ✅ Order queued for execution: ${intentHash.slice(0, 20)}...`);

            // Note: Execution results (txId) will be recorded in DB by the BullMQ worker.
            executedTxHash = "QUEUED"; // Temporary placeholder

            // Post reputation feedback for ALPHA (from OMEGA's perspective)
            try {
              await reputation.submitFeedback(
                alphaAgentId,
                Math.round(decision.confidence * 100),
                intentHash as `0x${string}`,
                `OMEGA validated: ${decision.action} ${decision.pair} @ ${market.price}`,
                FeedbackType.TRADE_EXECUTION
              );
              console.log(`[omega] Reputation feedback posted for ALPHA`);
            } catch (e) {
              console.warn(`[omega] Reputation post failed (non-fatal):`, (e as Error).message);
            }
          }
        }
      }

      // 5. Generate EIP-712 signed checkpoint (ALPHA)
      const checkpoint = await generateCheckpoint(
        alphaAgentId,
        decision,
        market,
        intentHash,
        agentWallet,
        registryAddress,
        SEPOLIA_CHAIN_ID
      );

      console.log(formatCheckpointLog(checkpoint));

      // 6. Post checkpoint to ValidationRegistry
      const cp = checkpoint as typeof checkpoint & { checkpointHash?: string };
      if (cp.checkpointHash) {
        try {
          await validation.postCheckpointAttestation(
            alphaAgentId,
            cp.checkpointHash,
            Math.round(decision.confidence * 100),
            `${decision.action} ${decision.pair} @ ${market.price}`
          );
          console.log(`[alpha] Checkpoint posted: ${cp.checkpointHash.slice(0, 20)}...`);

          // Record checkpoint in DB
          await DbClient.recordCheckpoint(
            cp.checkpointHash,
            alphaAgentId,
            intentHash,
            market,
            checkpoint.signature,
            checkpoint.timestamp
          );
        } catch (e) {
          console.warn(`[alpha] ValidationRegistry post failed (non-fatal):`, (e as Error).message);
        }
      }

      // 7. Persist checkpoint
      fs.appendFileSync(CHECKPOINTS_FILE, JSON.stringify(checkpoint) + "\n");

      // 8. Post trade report to X (for executed trades)
      if (executedTxHash && cp.checkpointHash) {
        await reporter.postTradeReport(
          { verdict: "APPROVED", reason: "", riskLevel: "LOW", riskScore: 0, omegaAgentId: omegaAgentId.toString(), intentHash, auditHash: cp.checkpointHash, signature: "", timestamp: checkpoint.timestamp },
          cp,
          executedTxHash
        );
      }

      // 9. 4-hour summary report
      await reporter.postSummaryReport(alphaAgentId.toString(), omegaAgentId.toString());

    } catch (err) {
      console.error(`[agent] Error in tick:`, err);
    }
  };

  await tick();
  setInterval(tick, POLL_INTERVAL);
}

// ─────────────────────────────────────────────────────────────────────────────
// Entry point — swap strategy here
// ─────────────────────────────────────────────────────────────────────────────

// PrismStrategy = production (PRISM API signals)
// MomentumStrategy = fallback (no API needed)
const strategy = process.env.PRISM_API_KEY
  ? new PrismStrategy(200, 0.55)
  : new MomentumStrategy(5, 100);

console.log(`[agent] Strategy: ${process.env.PRISM_API_KEY ? "PrismStrategy (institutional signals)" : "MomentumStrategy (fallback)"}`);

runAgent(strategy).catch((err) => {
  console.error("[agent] Fatal error:", err);
  process.exit(1);
});
