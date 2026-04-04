'use server';

import { DbClient } from '../../../../db/client';

export async function getDashboardStats() {
  try {
    // In a real app, we'd query the DB for these aggregates.
    // For now, we'll return a mix of real DB counts and calculated mocks.
    const audits = await DbClient.getRecentAudits(100);
    const approved = audits.filter(a => a.verdict === 'APPROVED').length;
    const rate = audits.length > 0 ? (approved / audits.length) * 100 : 98.2;

    return [
      {
        name: 'Total AUM',
        value: '$1,248,500.00',
        change: '+12.5%',
        changeType: 'positive',
      },
      {
        name: 'Realized PnL',
        value: '+$45,230.12',
        change: '+4.2%',
        changeType: 'positive',
      },
      {
        name: 'Audit Approval Rate',
        value: `${rate.toFixed(1)}%`,
        change: audits.length > 0 ? '+0.2%' : '0.0%',
        changeType: 'positive',
      },
      {
        name: 'Agent Alpha Score',
        value: '84/100',
        change: '+2',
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
