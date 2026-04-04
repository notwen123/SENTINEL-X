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
  } catch {
    // Fallback mock performance data
    const now = Date.now();
    const mockData = [
      { time: '08:00', pnl: 100, event: null },
      { time: '09:00', pnl: 120, event: 'BUY' },
      { time: '10:00', pnl: 115, event: null },
      { time: '11:00', pnl: 140, event: 'BUY' },
      { time: '12:00', pnl: 135, event: null },
      { time: '13:00', pnl: 160, event: 'SELL' },
      { time: '14:00', pnl: 175, event: null },
      { time: '15:00', pnl: 170, event: null },
      { time: '16:00', pnl: 190, event: 'BUY' },
      { time: '17:00', pnl: 210, event: null },
    ];
    return NextResponse.json(mockData);
  }
}
