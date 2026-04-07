import { NextResponse } from 'next/server';
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'sentinel_admin',
  password: process.env.DB_PASSWORD || 'sentinel_pass',
  database: process.env.DB_NAME || 'sentinel_x',
});

export async function GET() {
  try {
    const [{ rows: auditRows }, { rows: executionRows }, { rows: agentRows }] = await Promise.all([
      pool.query(`SELECT verdict, COUNT(*)::int as count FROM audit_results GROUP BY verdict`),
      pool.query(`
        SELECT
          COALESCE(COUNT(*), 0)::int as trade_count,
          COALESCE(SUM(cost_usd), 0)::numeric as notional,
          COALESCE(SUM(CASE WHEN action ILIKE 'SELL' THEN cost_usd ELSE -cost_usd END), 0)::numeric as net_pnl
        FROM executed_trades
      `),
      pool.query(`SELECT COUNT(*)::int as active_agents FROM agents WHERE is_active = TRUE`),
    ]);

    const totalAudits = auditRows.reduce((sum: number, row: any) => sum + Number(row.count), 0);
    const approvedAudits = auditRows.find((row: any) => row.verdict === 'APPROVED');
    const approvalRate = totalAudits > 0
      ? ((Number(approvedAudits?.count || 0) / totalAudits) * 100).toFixed(1)
      : '0.0';

    const executionStats = executionRows[0] || {};
    const tradeCount = Number(executionStats.trade_count || 0);
    const notional = Number(executionStats.notional || 0);
    const netPnl = Number(executionStats.net_pnl || 0);
    const activeAgents = Number(agentRows[0]?.active_agents || 0);

    const formatUsd = (value: number) =>
      new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);

    const stats = [
      {
        name: 'Executed Notional',
        value: formatUsd(notional),
        change: `${tradeCount} trades`,
        changeType: 'positive',
      },
      {
        name: 'Net PnL',
        value: `${netPnl >= 0 ? '+' : '-'}${formatUsd(Math.abs(netPnl))}`,
        change: netPnl >= 0 ? 'positive' : 'negative',
        changeType: netPnl >= 0 ? 'positive' : 'negative',
      },
      {
        name: 'Audit Approval Rate',
        value: `${approvalRate}%`,
        change: `${totalAudits} audits`,
        changeType: totalAudits > 0 && Number(approvalRate) >= 50 ? 'positive' : 'negative',
      },
      {
        name: 'Active Agents',
        value: activeAgents.toString(),
        change: 'on-chain',
        changeType: 'positive',
      },
    ];

    return NextResponse.json(stats);
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Unable to load live dashboard stats',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}
