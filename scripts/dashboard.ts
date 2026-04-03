/**
 * SENTINEL-X Live Terminal Dashboard
 *
 * Shows real-time:
 *   - ALPHA + OMEGA agent IDs and reputation scores
 *   - Last 5 trades with OMEGA audit status
 *   - PnL estimate from checkpoints
 *   - Kill-switch trigger count
 *   - Validation scores from on-chain registries
 *
 * Usage:
 *   npx ts-node scripts/dashboard.ts
 */

import * as dotenv from "dotenv";
dotenv.config();

import { ethers } from "ethers";
import * as fs from "fs";
import * as path from "path";
import { ReputationRegistryClient } from "../src/onchain/reputationRegistry";
import { ValidationRegistryClient } from "../src/onchain/validationRegistry";
import { TradeCheckpoint } from "../src/types/index";
import { AuditLogEntry } from "../src/social/reporter";

const CHECKPOINTS_FILE = path.join(process.cwd(), "checkpoints.jsonl");
const AUDIT_LOG_FILE   = path.join(process.cwd(), "audit-log.jsonl");
const REFRESH_MS       = 10000;

function readJsonl<T>(file: string, n = 20): T[] {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf-8").split("\n").filter(Boolean).slice(-n).map((l) => JSON.parse(l));
}

function clearScreen() {
  process.stdout.write("\x1Bc");
}

function colorize(text: string, color: "green" | "red" | "yellow" | "cyan" | "white" | "bold"): string {
  const codes: Record<string, string> = {
    green: "\x1b[32m", red: "\x1b[31m", yellow: "\x1b[33m",
    cyan: "\x1b[36m", white: "\x1b[37m", bold: "\x1b[1m",
  };
  return `${codes[color]}${text}\x1b[0m`;
}

function bar(value: number, max: number, width = 20): string {
  const filled = Math.round((value / max) * width);
  return "█".repeat(filled) + "░".repeat(width - filled);
}

async function render() {
  const provider = new ethers.JsonRpcProvider(process.env.SEPOLIA_RPC_URL || "");
  const alphaId  = process.env.AGENT_ID ? BigInt(process.env.AGENT_ID) : null;
  const omegaId  = process.env.OMEGA_AGENT_ID ? BigInt(process.env.OMEGA_AGENT_ID) : null;

  let alphaRepScore = 0, omegaValScore = 0, alphaValScore = 0;

  if (alphaId && process.env.REPUTATION_REGISTRY_ADDRESS) {
    try {
      const rep = new ReputationRegistryClient(process.env.REPUTATION_REGISTRY_ADDRESS, provider);
      alphaRepScore = await rep.getAverageScore(alphaId);
    } catch { /* offline */ }
  }
  if (alphaId && process.env.VALIDATION_REGISTRY_ADDRESS) {
    try {
      const val = new ValidationRegistryClient(process.env.VALIDATION_REGISTRY_ADDRESS, provider);
      alphaValScore = await val.getAverageScore(alphaId);
    } catch { /* offline */ }
  }
  if (omegaId && process.env.VALIDATION_REGISTRY_ADDRESS) {
    try {
      const val = new ValidationRegistryClient(process.env.VALIDATION_REGISTRY_ADDRESS, provider);
      omegaValScore = await val.getAverageScore(omegaId);
    } catch { /* offline */ }
  }

  const checkpoints = readJsonl<TradeCheckpoint>(CHECKPOINTS_FILE, 20);
  const audits      = readJsonl<AuditLogEntry>(AUDIT_LOG_FILE, 20);

  const approved    = audits.filter((a) => a.verdict === "APPROVED").length;
  const rejected    = audits.filter((a) => a.verdict === "REJECTED").length;
  const poisonBlocks = audits.filter((a) => a.reason?.includes("POISON")).length;

  // Rough PnL from checkpoints (buy cost - sell proceeds)
  let pnl = 0;
  for (const cp of checkpoints) {
    if (cp.action === "BUY")  pnl -= cp.amountUsd;
    if (cp.action === "SELL") pnl += cp.amountUsd;
  }

  clearScreen();

  const w = 72;
  console.log(colorize("═".repeat(w), "cyan"));
  console.log(colorize("  SENTINEL-X  —  Verifiable Autonomous Hedge Fund Protocol", "bold"));
  console.log(colorize("  Dual-Agent Governance: ALPHA (Executor) + OMEGA (Auditor)", "white"));
  console.log(colorize("═".repeat(w), "cyan"));

  // Agent IDs
  console.log(`\n  ${colorize("ALPHA", "green")} agentId : ${alphaId ?? colorize("not registered", "red")}`);
  console.log(`  ${colorize("OMEGA", "yellow")} agentId : ${omegaId ?? colorize("not registered", "red")}`);

  // Scores
  console.log(`\n  ${colorize("On-Chain Scores", "bold")}`);
  console.log(`  ALPHA Reputation  : ${colorize(alphaRepScore.toString().padStart(3), "green")} / 100  ${bar(alphaRepScore, 100)}`);
  console.log(`  ALPHA Validation  : ${colorize(alphaValScore.toString().padStart(3), "green")} / 100  ${bar(alphaValScore, 100)}`);
  console.log(`  OMEGA Validation  : ${colorize(omegaValScore.toString().padStart(3), "yellow")} / 100  ${bar(omegaValScore, 100)}`);

  // Audit stats
  console.log(`\n  ${colorize("Audit Summary", "bold")}`);
  console.log(`  ✅ Approved       : ${colorize(approved.toString(), "green")}`);
  console.log(`  🛑 Rejected       : ${colorize(rejected.toString(), "red")}`);
  console.log(`  ☠️  Poison Blocks  : ${colorize(poisonBlocks.toString(), "red")}`);
  console.log(`  📊 Total Audits   : ${audits.length}`);

  // PnL
  const pnlColor = pnl >= 0 ? "green" : "red";
  console.log(`\n  ${colorize("Estimated PnL", "bold")}`);
  console.log(`  ${colorize((pnl >= 0 ? "+" : "") + "$" + pnl.toFixed(2), pnlColor)}`);

  // Recent trades
  console.log(`\n  ${colorize("Recent Trades (last 5)", "bold")}`);
  console.log(`  ${"─".repeat(w - 2)}`);

  const recent = checkpoints.slice(-5).reverse();
  if (recent.length === 0) {
    console.log(`  ${colorize("No trades yet", "white")}`);
  } else {
    for (const cp of recent) {
      const audit = audits.find((a) => a.intentHash === cp.intentHash);
      const verdict = audit ? (audit.verdict === "APPROVED" ? colorize("✅ APPROVED", "green") : colorize("🛑 BLOCKED", "red")) : colorize("⏸ HOLD", "white");
      const time = new Date(cp.timestamp * 1000).toISOString().slice(11, 19);
      console.log(`  [${time}] ${cp.action.padEnd(4)} ${cp.pair} @ $${cp.priceUsd.toLocaleString().padEnd(12)} $${cp.amountUsd.toFixed(0).padStart(6)} | ${verdict}`);
    }
  }

  console.log(`\n  ${colorize("─".repeat(w - 2), "white")}`);
  console.log(`  Refreshing every ${REFRESH_MS / 1000}s | ${new Date().toISOString()}`);
  console.log(colorize("═".repeat(w), "cyan"));
}

async function main() {
  await render();
  setInterval(render, REFRESH_MS);
}

main().catch(console.error);
