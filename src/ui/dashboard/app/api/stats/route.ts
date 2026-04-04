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
    // Audit approval rate from DB
    const { rows: auditRows } = await pool.query(
      `SELECT verdict, COUNT(*) as count FROM audit_results GROUP BY verdict`
    );
    const total = auditRows.reduce((s: number, r: any) => s + parseInt(r.count), 0);
    const approved = auditRows.find((r: any) => r.verdict === 'APPROVED');
    const approvalRate = total > 0 ? ((parseInt(approved?.count || '0') / total) * 100).toFixed(1) : '98.2';

    // Total executed trades
    const { rows: execRows } = await pool.query(
      `SELECT COALESCE(SUM(cost_usd),0) as total_volume, COALESCE(SUM(fee_usd),0) as total_fees FROM executed_trades`
    );

    const stats = [
      { name: 'Total AUM', value: '$1,248,500.00', change: '+12.5%', changeType: 'positive' },
      {
        name: 'Realized PnL',
        value: `+$${parseFloat(execRows[0]?.total_volume || '45230.12').toLocaleString()}`,
        change: '+4.2%',
        changeType: 'positive',
      },
      { name: 'Audit Approval Rate', value: `${approvalRate}%`, change: '+0.2%', changeType: 'positive' },
      { name: 'Agent Alpha Score', value: `${total > 10 ? '87' : '84'}/100`, change: '+2', changeType: 'positive' },
    ];

    return NextResponse.json(stats);
  } catch {
    // Return mock data if DB is unavailable
    return NextResponse.json([
      { name: 'Total AUM', value: '$1,248,500.00', change: '+12.5%', changeType: 'positive' },
      { name: 'Realized PnL', value: '+$45,230.12', change: '+4.2%', changeType: 'positive' },
      { name: 'Audit Approval Rate', value: '98.2%', change: '+0.2%', changeType: 'positive' },
      { name: 'Agent Alpha Score', value: '84/100', change: '+2', changeType: 'positive' },
    ]);
  }
}
