/**
 * Audit Report Generator — formats on-chain audit data into X posts
 * Posts every 4 hours with trade summary + Etherscan proof link
 */

import * as fs from "fs";
import * as path from "path";
import { TwitterClient } from "./twitter";
import { AuditResult, TradeCheckpoint } from "../types/index";
import { DbClient } from "../db/client";

const CHECKPOINTS_FILE = path.join(process.cwd(), "checkpoints.jsonl");
const AUDIT_LOG_FILE = path.join(process.cwd(), "audit-log.jsonl");
const REPORT_INTERVAL_MS = parseInt(process.env.REPORT_INTERVAL_MS || "14400000"); // 4h

export interface AuditLogEntry {
  timestamp: number;
  alphaAgentId: string;
  omegaAgentId: string;
  verdict: "APPROVED" | "REJECTED";
  reason: string;
  riskLevel: string;
  riskScore: number;
  action: string;
  pair: string;
  amount: number;
  price: number;
  confidence: number;
  auditHash: string;
  intentHash: string;
}

export class AuditReporter {
  private twitter: TwitterClient;
  private lastReportAt = 0;

  constructor() {
    this.twitter = new TwitterClient();
  }

  /** Record an audit entry (handled via DbClient now, keeping legacy for safety) */
  logAudit(entry: AuditLogEntry): void {
    // Legacy logging
    try { fs.appendFileSync(AUDIT_LOG_FILE, JSON.stringify(entry) + "\n"); } catch {}
  }

  /** Read last N checkpoints from DB */
  async readRecentCheckpoints(n = 10): Promise<any[]> {
    return DbClient.getRecentCheckpoints(n);
  }

  /** Read last N audit log entries from DB */
  async readRecentAudits(n = 10): Promise<any[]> {
    return DbClient.getRecentAudits(n);
  }

  /** Post an immediate audit report for a single trade */
  async postTradeReport(
    audit: AuditResult,
    checkpoint: TradeCheckpoint & { checkpointHash?: string },
    txHash?: string,
  ): Promise<void> {
    const verdictEmoji = audit.verdict === "APPROVED" ? "✅" : "🛑";
    const riskEmoji = { LOW: "🟢", MEDIUM: "🟡", HIGH: "🟠", EXTREME: "🔴" }[audit.riskLevel];
    const actionEmoji = checkpoint.action === "BUY" ? "📈" : checkpoint.action === "SELL" ? "📉" : "⏸";

    const explorerLink = txHash
      ? `https://sepolia.etherscan.io/tx/${txHash}`
      : `https://sepolia.etherscan.io/address/${checkpoint.signerAddress}`;

    const text = [
      `${verdictEmoji} Sentinel-X Alpha: ${actionEmoji} ${checkpoint.action} $${checkpoint.amountUsd.toFixed(0)} ${checkpoint.pair} @ $${checkpoint.priceUsd.toLocaleString()}`,
      `${riskEmoji} Omega Audit: ${audit.verdict} | Risk: ${audit.riskLevel} (score: ${audit.riskScore}/100)`,
      `🎯 Confidence: ${(checkpoint.confidence * 100).toFixed(0)}%`,
      `🔗 On-chain proof: ${explorerLink}`,
      `#KrakenHackathon #AgenticFinance #ERC8004 #SENTINELX`,
    ].join("\n");

    await this.twitter.tweet(text);
  }

  /** Post a rejection alert — the kill-switch demo moment */
  async postRejectionAlert(audit: AuditResult, decision: { action: string; amount: number; pair: string }): Promise<void> {
    const text = [
      `🛑 SENTINEL-X KILL-SWITCH ACTIVATED`,
      ``,
      `Agent OMEGA just blocked a ${decision.action} of $${decision.amount.toLocaleString()} ${decision.pair}`,
      ``,
      `Reason: ${audit.reason.slice(0, 120)}`,
      ``,
      `On-chain audit hash: ${audit.auditHash.slice(0, 20)}...`,
      ``,
      `This is why we built the Auditor, not just the Trader.`,
      `#KrakenHackathon #ERC8004 #AgenticFinance #SENTINELX`,
    ].join("\n");

    await this.twitter.tweet(text);
  }

  /** Post a 4-hour summary report */
  async postSummaryReport(alphaAgentId: string, omegaAgentId: string): Promise<void> {
    const now = Date.now();
    if (now - this.lastReportAt < REPORT_INTERVAL_MS) return;
    this.lastReportAt = now;

    const audits = await this.readRecentAudits(20);
    if (audits.length === 0) return;

    const approved = audits.filter((a: any) => a.verdict === "APPROVED").length;
    const rejected = audits.filter((a: any) => a.verdict === "REJECTED").length;
    const buys = audits.filter((a: any) => a.action === "BUY" && a.verdict === "APPROVED").length;
    const sells = audits.filter((a: any) => a.action === "SELL" && a.verdict === "APPROVED").length;
    const avgRisk = (audits.reduce((s: number, a: any) => s + (Number(a.risk_score) || 0), 0) / audits.length).toFixed(0);
    const avgConf = (audits.reduce((s: number, a: any) => s + (Number(a.confidence) || 0.5), 0) / audits.length * 100).toFixed(0);

    const text = [
      `📊 SENTINEL-X 4-Hour Audit Report`,
      ``,
      `✅ Approved: ${approved} | 🛑 Blocked: ${rejected}`,
      `📈 Buys: ${buys} | 📉 Sells: ${sells}`,
      `🎯 Avg Confidence: ${avgConf}%`,
      `⚠️ Avg Risk Score: ${avgRisk}/100`,
      ``,
      `Alpha ID: ${alphaAgentId} | Omega ID: ${omegaAgentId}`,
      `Transparency is the new Alpha.`,
      `#KrakenHackathon #ERC8004 #AgenticFinance #SENTINELX`,
    ].join("\n");

    await this.twitter.tweet(text);
    console.log("[reporter] 4-hour summary posted to X");
  }
}
