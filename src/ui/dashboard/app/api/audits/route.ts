import { NextResponse } from 'next/server';
import { Pool } from 'pg';

const isProduction = process.env.NODE_ENV === 'production' || !!process.env.DB_URL;

const pool = new Pool(
  process.env.DB_URL
    ? {
        connectionString: process.env.DB_URL,
        ssl: {
          rejectUnauthorized: false,
        },
      }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432'),
        user: process.env.DB_USER || 'sentinel_admin',
        password: process.env.DB_PASSWORD || 'sentinel_pass',
        database: process.env.DB_NAME || 'sentinel_x',
        ssl: isProduction ? { rejectUnauthorized: false } : false,
      }
);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = parseInt(searchParams.get('limit') || '10');

  try {
    const { rows } = await pool.query(
      `SELECT 
        ar.audit_hash as id,
        ar.created_at as timestamp,
        ar.verdict,
        ar.risk_level,
        ar.risk_score,
        ar.reason,
        ar.omega_agent_id,
        ti.action,
        ti.pair
      FROM audit_results ar
      LEFT JOIN trade_intents ti ON ar.intent_hash = ti.intent_hash
      ORDER BY ar.created_at DESC
      LIMIT $1`,
      [limit]
    );

    return NextResponse.json(rows.map((r: any) => ({
      id: r.id,
      timestamp: r.timestamp,
      verdict: r.verdict,
      riskLevel: r.risk_level,
      riskScore: r.risk_score,
      reason: r.reason,
      omegaAgentId: r.omega_agent_id,
      action: r.action || 'HOLD',
      pair: r.pair || 'BTC/USD',
    })));
  } catch {
    // Fallback mock data
    return NextResponse.json([
      {
        id: 'mock-1',
        timestamp: new Date().toISOString(),
        verdict: 'APPROVED',
        riskLevel: 'LOW',
        riskScore: 12,
        action: 'BUY',
        pair: 'XBTUSD',
        reason: 'Portfolio exposure within limits. Market sentiment positive. Signature verified on-chain.',
        txHash: '0x1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d',
      },
      {
        id: 'mock-2',
        timestamp: new Date(Date.now() - 900000).toISOString(),
        verdict: 'REJECTED',
        riskLevel: 'HIGH',
        riskScore: 88,
        action: 'SELL',
        pair: 'ETHUSD',
        reason: 'Daily volume limit exceeded. Potential front-running anomaly detected.',
        txHash: null,
      },
      {
        id: 'mock-3',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        verdict: 'APPROVED',
        riskLevel: 'MEDIUM',
        riskScore: 45,
        action: 'BUY',
        pair: 'SOLUSD',
        reason: 'Prism signals high momentum. Audit artifact signed following daily drift reset.',
        txHash: '0x9r8t7s6q5p4o3n2m1l0k9j8i7h6g5f4e3d2c1b0a',
      },
    ]);
  }
}
