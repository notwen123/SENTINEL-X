-- SENTINEL-X Production Database Schema
-- Focus: Immutability, Verifiability, and Auditability

-- 1. Agents Table
CREATE TABLE IF NOT EXISTS agents (
    agent_id DECIMAL(78, 0) PRIMARY KEY, -- ERC-8004 agentId (uint256)
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL, -- 'executor' | 'auditor'
    version VARCHAR(20) NOT NULL,
    address CHAR(42) NOT NULL, -- Agent wallet address
    metadata JSONB DEFAULT '{}',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Trade Intents (ALPHA's Proposals)
CREATE TABLE IF NOT EXISTS trade_intents (
    intent_hash CHAR(66) PRIMARY KEY, -- EIP-712 hash
    agent_id DECIMAL(78, 0) REFERENCES agents(agent_id),
    pair VARCHAR(20) NOT NULL,
    action VARCHAR(10) NOT NULL, -- 'BUY' | 'SELL'
    amount_usd_scaled BIGINT NOT NULL, -- USD * 100
    nonce BIGINT NOT NULL,
    deadline BIGINT NOT NULL,
    signature TEXT NOT NULL, -- EIP-712 signature
    raw_decision JSONB NOT NULL, -- Full ALPHA decision object
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Audit Results (OMEGA's Verdicts)
CREATE TABLE IF NOT EXISTS audit_results (
    audit_hash CHAR(66) PRIMARY KEY, -- EIP-712 artifact hash
    intent_hash CHAR(66) REFERENCES trade_intents(intent_hash),
    omega_agent_id DECIMAL(78, 0) REFERENCES agents(agent_id),
    verdict VARCHAR(20) NOT NULL, -- 'APPROVED' | 'REJECTED'
    risk_level VARCHAR(20) NOT NULL, -- 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME'
    risk_score INTEGER NOT NULL,
    reason TEXT NOT NULL,
    signature TEXT NOT NULL,
    onchain_tx_hash CHAR(66), -- Transaction hash if posted to ValidationRegistry
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Executed Trades (Kraken Confirmations)
CREATE TABLE IF NOT EXISTS executed_trades (
    tx_id VARCHAR(100) PRIMARY KEY, -- Kraken Transaction ID
    intent_hash CHAR(66) REFERENCES trade_intents(intent_hash),
    pair VARCHAR(20) NOT NULL,
    action VARCHAR(10) NOT NULL,
    volume DECIMAL(20, 10) NOT NULL,
    price DECIMAL(20, 10) NOT NULL,
    cost_usd DECIMAL(20, 5) NOT NULL,
    fee_usd DECIMAL(20, 5),
    onchain_reputation_tx CHAR(66), -- TX for ReputationRegistry feedback
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Market Checkpoints (Signed Reality)
CREATE TABLE IF NOT EXISTS checkpoints (
    checkpoint_hash CHAR(66) PRIMARY KEY,
    agent_id DECIMAL(78, 0) REFERENCES agents(agent_id),
    intent_hash CHAR(66) REFERENCES trade_intents(intent_hash),
    market_data JSONB NOT NULL,
    signature TEXT NOT NULL,
    timestamp BIGINT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance & dashboard analytics
CREATE INDEX idx_trade_intents_agent ON trade_intents(agent_id);
CREATE INDEX idx_audit_results_verdict ON audit_results(verdict);
CREATE INDEX idx_executed_trades_created ON executed_trades(created_at);
