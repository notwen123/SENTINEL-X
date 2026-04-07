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
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Unable to load live audit feed',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}
