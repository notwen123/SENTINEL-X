import { AuditResult, TradeCheckpoint } from "../types/index";

/**
 * DiscordReporter
 * 
 * Sends rich markdown embeds to a Discord channel via Webhook.
 * Provides real-time visibility into ALPHA's trades and OMEGA's audits.
 */
export class DiscordReporter {
  private webhookUrl: string | undefined;

  constructor() {
    this.webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    if (!this.webhookUrl) {
      console.warn("[discord] No DISCORD_WEBHOOK_URL found in .env. Alerts disabled.");
    }
  }

  /** Post a trade approval or rejection alert */
  async postAuditAlert(audit: AuditResult, details: { action: string; amount: number; pair: string }) {
    if (!this.webhookUrl) return;

    const isApproved = audit.verdict === "APPROVED";
    const color = isApproved ? 0x00ff00 : 0xff0000; // Green vs Red
    const title = isApproved ? "✅ Trade Approved by OMEGA" : "🛑 Trade Rejected by OMEGA";

    const embed = {
      title,
      color,
      fields: [
        { name: "Action", value: `**${details.action} ${details.amount} ${details.pair}**`, inline: true },
        { name: "Risk Level", value: audit.riskLevel, inline: true },
        { name: "Risk Score", value: audit.riskScore.toString(), inline: true },
        { name: "Reason", value: audit.reason },
        { name: "Audit Hash", value: `[\`${audit.auditHash.slice(0, 16)}...\`](https://sepolia.etherscan.io/tx/${audit.auditHash})` },
      ],
      timestamp: new Date().toISOString(),
      footer: { text: "SENTINEL-X Institutional Guard" },
    };

    await this._send({ embeds: [embed] });
  }

  /** Post a periodic summary of fund performance */
  async postSummaryReport(stats: { pnl: number; trades: number; audits: number }) {
    if (!this.webhookUrl) return;

    const embed = {
      title: "📊 SENTINEL-X Cycle Summary",
      color: 0x0000ff, // Blue
      fields: [
        { name: "Net PnL", value: `${stats.pnl >= 0 ? "+" : ""}${stats.pnl.toFixed(2)}%`, inline: true },
        { name: "Cycles Executed", value: stats.trades.toString(), inline: true },
        { name: "Audits Performed", value: stats.audits.toString(), inline: true },
      ],
      timestamp: new Date().toISOString(),
    };

    await this._send({ embeds: [embed] });
  }

  private async _send(payload: any) {
    try {
      const resp = await fetch(this.webhookUrl!, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!resp.ok) {
        console.error(`[discord] Failed to send webhook: ${resp.statusText}`);
      }
    } catch (e) {
      console.error(`[discord] Error sending webhook:`, (e as Error).message);
    }
  }
}
