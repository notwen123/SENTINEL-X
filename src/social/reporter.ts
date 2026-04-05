import * as fs from "fs";
import * as path from "path";
import { DiscordReporter } from "./discord";
import { AuditResult, TradeCheckpoint } from "../types/index";
import { DbClient } from "../db/client";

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
  private discord: DiscordReporter;
  private lastReportAt = 0;

  constructor() {
    this.discord = new DiscordReporter();
  }

  /** Record an audit entry */
  logAudit(entry: AuditLogEntry): void {
    try { fs.appendFileSync(AUDIT_LOG_FILE, JSON.stringify(entry) + "\n"); } catch {}
  }

  /** Post an immediate audit report for an executed trade */
  async postTradeReport(
    audit: AuditResult,
    checkpoint: TradeCheckpoint & { checkpointHash?: string },
    txHash?: string,
  ): Promise<void> {
    // For Discord, we use a single unified method for trade alerts
    await this.discord.postAuditAlert(audit, {
      action: checkpoint.action,
      amount: checkpoint.amountUsd,
      pair: checkpoint.pair
    });
  }

  /** Post a rejection alert — the kill-switch demo moment */
  async postRejectionAlert(audit: AuditResult, decision: { action: string; amount: number; pair: string }): Promise<void> {
    await this.discord.postAuditAlert(audit, decision);
  }

  /** Post a periodic summary report */
  async postSummaryReport(alphaAgentId: string, omegaAgentId: string): Promise<void> {
    const now = Date.now();
    if (now - this.lastReportAt < REPORT_INTERVAL_MS) return;
    this.lastReportAt = now;

    const audits = await DbClient.getRecentAudits(20);
    if (audits.length === 0) return;

    // Simple summary for Discord
    const approved = audits.filter((a: any) => a.verdict === "APPROVED").length;
    
    await this.discord.postSummaryReport({
      pnl: 0, // Injected from performance API in future
      trades: approved,
      audits: audits.length
    });

    console.log("[reporter] Cycle summary posted to Discord");
  }
}
