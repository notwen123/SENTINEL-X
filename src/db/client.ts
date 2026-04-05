require("dotenv").config();
import { Pool } from "pg";
import * as fs from "fs";
import * as path from "path";
import { AuditResult, TradeCheckpoint, TradeDecision, MarketData } from "../types/index";

const isProduction = process.env.NODE_ENV === "production" || !!process.env.DB_URL;

const pool = new Pool(
  process.env.DB_URL
    ? {
        connectionString: process.env.DB_URL,
        ssl: {
          rejectUnauthorized: false, // Required for many managed DBs like Supabase
        },
      }
    : {
        host: process.env.DB_HOST || "localhost",
        port: parseInt(process.env.DB_PORT || "5432"),
        user: process.env.DB_USER || "sentinel_admin",
        password: process.env.DB_PASSWORD || "sentinel_pass",
        database: process.env.DB_NAME || "sentinel_x",
        ssl: isProduction ? { rejectUnauthorized: false } : false,
      }
);

export class DbClient {
  /** Initialize DB with schema.sql */
  static async init() {
    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf-8");
    await pool.query(schema);
    console.log("[db] Schema initialized");
  }

  /** Upsert agent metadata */
  static async upsertAgent(agent: {
    agentId: bigint;
    name: string;
    role: "executor" | "auditor";
    version: string;
    address: string;
    metadata: any;
  }) {
    const query = `
      INSERT INTO agents (agent_id, name, role, version, address, metadata)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (agent_id) DO UPDATE SET
        name = EXCLUDED.name,
        version = EXCLUDED.version,
        address = EXCLUDED.address,
        metadata = EXCLUDED.metadata;
    `;
    await pool.query(query, [
      agent.agentId.toString(),
      agent.name,
      agent.role,
      agent.version,
      agent.address,
      JSON.stringify(agent.metadata),
    ]);
  }

  /** Record a trade intent (ALPHA) */
  static async recordIntent(
    intentHash: string,
    agentId: bigint,
    pair: string,
    action: string,
    amountUsdScaled: bigint,
    nonce: bigint,
    deadline: bigint,
    signature: string,
    rawDecision: TradeDecision
  ) {
    const query = `
      INSERT INTO trade_intents (intent_hash, agent_id, pair, action, amount_usd_scaled, nonce, deadline, signature, raw_decision)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (intent_hash) DO NOTHING;
    `;
    await pool.query(query, [
      intentHash,
      agentId.toString(),
      pair,
      action,
      amountUsdScaled.toString(),
      nonce.toString(),
      deadline.toString(),
      signature,
      JSON.stringify(rawDecision),
    ]);
  }

  /** Record an audit result (OMEGA) */
  static async recordAudit(audit: AuditResult) {
    const query = `
      INSERT INTO audit_results (audit_hash, intent_hash, omega_agent_id, verdict, risk_level, risk_score, reason, signature)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (audit_hash) DO NOTHING;
    `;
    await pool.query(query, [
      audit.auditHash,
      audit.intentHash,
      audit.omegaAgentId.toString(),
      audit.verdict,
      audit.riskLevel,
      audit.riskScore,
      audit.reason,
      audit.signature,
    ]);
  }

  /** Record an executed trade (Kraken) */
  static async recordExecution(
    txId: string,
    intentHash: string,
    pair: string,
    action: string,
    volume: number,
    price: number,
    costUsd: number,
    feeUsd?: number
  ) {
    const query = `
      INSERT INTO executed_trades (tx_id, intent_hash, pair, action, volume, price, cost_usd, fee_usd)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      ON CONFLICT (tx_id) DO NOTHING;
    `;
    await pool.query(query, [txId, intentHash, pair, action, volume, price, costUsd, feeUsd]);
  }

  /** Record a checkpoint */
  static async recordCheckpoint(
    checkpointHash: string,
    agentId: bigint,
    intentHash: string,
    marketData: MarketData,
    signature: string,
    timestamp: number
  ) {
    const query = `
      INSERT INTO checkpoints (checkpoint_hash, agent_id, intent_hash, market_data, signature, timestamp)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (checkpoint_hash) DO NOTHING;
    `;
    await pool.query(query, [
      checkpointHash,
      agentId.toString(),
      intentHash,
      JSON.stringify(marketData),
      signature,
      timestamp,
    ]);
  }

  /** Get recent audits */
  static async getRecentAudits(n = 10) {
    const query = `
      SELECT * FROM audit_results
      ORDER BY created_at DESC
      LIMIT $1;
    `;
    const { rows } = await pool.query(query, [n]);
    return rows;
  }

  /** Get recent checkpoints */
  static async getRecentCheckpoints(n = 10) {
    const query = `
      SELECT c.*, t.action, t.pair, t.amount_usd_scaled, c.market_data->>'price' as price_usd
      FROM checkpoints c
      LEFT JOIN trade_intents t ON c.intent_hash = t.intent_hash
      ORDER BY c.created_at DESC
      LIMIT $1;
    `;
    const { rows } = await pool.query(query, [n]);
    // Transform decimal strings back to numbers if needed
    return rows.map(r => ({
      ...r,
      agentId: BigInt(r.agent_id),
      timestamp: Number(r.timestamp),
      amountUsd: Number(r.amount_usd_scaled) / 100,
      priceUsd: Number(r.price_usd)
    }));
  }

  /** Close the pool */
  static async end() {
    await pool.end();
  }
}
