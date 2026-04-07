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
    const { rows } = await pool.query(
      `SELECT 
        to_char(created_at, 'HH24:MI') as time,
        (market_data->>'price')::numeric as pnl,
        action as event
      FROM checkpoints
      ORDER BY created_at DESC
      LIMIT 20`
    );

    if (rows.length > 0) {
      return NextResponse.json(rows.reverse());
    }
    throw new Error('No data');
  } catch (error) {
    return NextResponse.json(
      {
        error: 'Unable to load live performance data',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 503 }
    );
  }
}
