'use server';

import { DbClient } from '../../../db/client';

export async function getDashboardStats() {
  try {
    const audits = await DbClient.getRecentAudits(100);
    const approved = audits.filter(a => a.verdict === 'APPROVED').length;
    const rate = audits.length > 0 ? (approved / audits.length) * 100 : 0;
    const executions = await DbClient.getRecentCheckpoints(100);
    const totalNotional = executions.reduce((sum, row) => sum + Number(row.amountUsd || 0), 0);
    const netPnl = executions.reduce((sum, row) => {
      if (row.action === 'SELL') return sum + Number(row.amountUsd || 0);
      if (row.action === 'BUY') return sum - Number(row.amountUsd || 0);
      return sum;
    }, 0);

    return [
      {
        name: 'Executed Notional',
        value: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalNotional),
        change: `${executions.length} events`,
        changeType: 'positive',
      },
      {
        name: 'Net PnL',
        value: `${netPnl >= 0 ? '+' : '-'}${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Math.abs(netPnl))}`,
        change: netPnl >= 0 ? 'positive' : 'negative',
        changeType: netPnl >= 0 ? 'positive' : 'negative',
      },
      {
        name: 'Audit Approval Rate',
        value: `${rate.toFixed(1)}%`,
        change: audits.length > 0 ? `${audits.length} audits` : '0 audits',
        changeType: 'positive',
      },
      {
        name: 'Live Checkpoints',
        value: String(executions.length),
        change: 'tracked',
        changeType: 'positive',
      },
    ];
  } catch (error) {
    console.error('Failed to fetch dashboard stats:', error);
    return [];
  }
}

export async function getRecentAuditsAction() {
  try {
    const rows = await DbClient.getRecentAudits(10);
    return rows.map(r => ({
      id: r.audit_hash,
      timestamp: r.created_at,
      verdict: r.verdict,
      riskLevel: r.risk_level,
      riskScore: r.risk_score,
      reason: r.reason,
      txHash: r.intent_hash, // Simple mapping for now
      action: 'ACTION', // We'd join with intents for this
      pair: 'PAIR',
    }));
  } catch (error) {
    console.error('Failed to fetch audits:', error);
    return [];
  }
}

export async function getPerformanceData() {
  try {
    const checkpoints = await DbClient.getRecentCheckpoints(20);
    return checkpoints.reverse().map(c => ({
      time: new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      pnl: c.priceUsd / 100, // Mock scaling for chart
      event: c.action,
    }));
  } catch (error) {
      console.error('Failed to fetch performance:', error);
      return [];
  }
}
