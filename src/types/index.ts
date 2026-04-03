/**
 * Shared TypeScript interfaces — SENTINEL-X
 */

// ─────────────────────────────────────────────────────────────────────────────
// Market data
// ─────────────────────────────────────────────────────────────────────────────

export interface MarketData {
  pair: string;
  price: number;
  bid: number;
  ask: number;
  volume: number;
  vwap: number;
  high: number;
  low: number;
  timestamp: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Trade decision
// ─────────────────────────────────────────────────────────────────────────────

export type TradeAction = "BUY" | "SELL" | "HOLD";

export interface TradeDecision {
  action: TradeAction;
  asset: string;
  pair: string;
  amount: number;      // USD
  confidence: number;  // 0.0–1.0
  reasoning: string;
}

export interface TradingStrategy {
  analyze(data: MarketData): Promise<TradeDecision>;
}

// ─────────────────────────────────────────────────────────────────────────────
// ERC-8004 Agent identity
// ─────────────────────────────────────────────────────────────────────────────

export interface AgentRegistration {
  agentId: bigint;
  operatorWallet: string;
  agentWallet: string;
  name: string;
  description: string;
  capabilities: string[];
  registeredAt: number;
  active: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// EIP-712 TradeIntent
// ─────────────────────────────────────────────────────────────────────────────

export interface TradeIntent {
  agentId: bigint;
  agentWallet: string;
  pair: string;
  action: "BUY" | "SELL";
  amountUsdScaled: bigint;
  maxSlippageBps: bigint;
  nonce: bigint;
  deadline: bigint;
}

export interface SignedTradeIntent {
  intent: TradeIntent;
  signature: string;
  intentHash: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// On-chain checkpoint (EIP-712)
// ─────────────────────────────────────────────────────────────────────────────

export interface TradeCheckpoint {
  agentId: string;
  timestamp: number;
  action: TradeAction;
  asset: string;
  pair: string;
  amountUsd: number;
  priceUsd: number;
  reasoning: string;
  reasoningHash: string;
  confidence: number;
  intentHash: string;
  signature: string;
  signerAddress: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// OMEGA Audit types
// ─────────────────────────────────────────────────────────────────────────────

export type AuditVerdict = "APPROVED" | "REJECTED";

export interface AuditResult {
  verdict: AuditVerdict;
  reason: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "EXTREME";
  riskScore: number;       // 0–100
  omegaAgentId: string;
  intentHash: string;
  auditHash: string;       // EIP-712 digest of the AuditArtifact
  signature: string;       // OMEGA's EIP-712 signature
  timestamp: number;
}

export interface AuditArtifact {
  omegaAgentId: bigint;
  alphaAgentId: bigint;
  intentHash: string;
  verdict: string;         // "APPROVED" | "REJECTED"
  riskScore: bigint;
  reason: string;
  timestamp: bigint;
}

// ─────────────────────────────────────────────────────────────────────────────
// Kraken CLI types
// ─────────────────────────────────────────────────────────────────────────────

export interface KrakenOrder {
  pair: string;
  type: "buy" | "sell";
  ordertype: "market" | "limit";
  volume: string;
  price?: string;
}

export interface KrakenOrderResult {
  txid: string[];
  descr: { order: string };
}
