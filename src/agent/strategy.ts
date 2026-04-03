/**
 * Trading Strategies
 *
 * PrismStrategy  — production: uses PRISM API institutional signals (primary)
 * MomentumStrategy — fallback: pure price momentum (no API needed)
 * LLMStrategy    — stub: wire in Claude/Groq here
 */

import { MarketData, TradeDecision, TradingStrategy } from "../types/index";
import { PrismClient } from "../prism/client";

// ─────────────────────────────────────────────────────────────────────────────
// PRISM Strategy — institutional-grade signals (USE THIS IN PRODUCTION)
// ─────────────────────────────────────────────────────────────────────────────

export class PrismStrategy implements TradingStrategy {
  private prism: PrismClient;
  private readonly tradeAmountUsd: number;
  private readonly minConfidence: number;
  // asset symbol extracted from pair e.g. "XBTUSD" → "BTC"
  private readonly assetMap: Record<string, string> = {
    XBTUSD: "BTC", ETHUSD: "ETH", SOLUSD: "SOL",
    XBTUSD_SANDBOX: "BTC",
  };

  constructor(tradeAmountUsd = 200, minConfidence = 0.55) {
    this.prism = new PrismClient();
    this.tradeAmountUsd = tradeAmountUsd;
    this.minConfidence = minConfidence;
  }

  async analyze(data: MarketData): Promise<TradeDecision> {
    const asset = this.assetMap[data.pair] ?? data.pair.replace(/USD.*/, "");

    let signal, risk;
    try {
      ({ signal, risk } = await this.prism.analyze(asset));
    } catch (err) {
      console.warn(`[prism-strategy] API error, falling back to HOLD:`, (err as Error).message);
      return {
        action: "HOLD", asset, pair: data.pair,
        amount: 0, confidence: 0.5,
        reasoning: `PRISM API unavailable: ${(err as Error).message}. Holding.`,
      };
    }

    // Block trades when risk is EXTREME
    if (risk.riskLevel === "EXTREME") {
      return {
        action: "HOLD", asset, pair: data.pair, amount: 0,
        confidence: signal.confidence,
        reasoning: `PRISM risk=EXTREME (score=${risk.riskScore}, vol=${risk.volatility.toFixed(1)}%). Trade blocked by risk filter.`,
      };
    }

    // Confidence gate
    if (signal.confidence < this.minConfidence) {
      return {
        action: "HOLD", asset, pair: data.pair, amount: 0,
        confidence: signal.confidence,
        reasoning: `PRISM confidence ${(signal.confidence * 100).toFixed(0)}% below threshold ${(this.minConfidence * 100).toFixed(0)}%. Signal=${signal.signal}. Holding.`,
      };
    }

    // Map PRISM signal → trade action
    let action: TradeDecision["action"] = "HOLD";
    if (signal.signal === "STRONG_BUY" || signal.signal === "BUY") action = "BUY";
    else if (signal.signal === "STRONG_SELL" || signal.signal === "SELL") action = "SELL";

    // Scale trade size down for HIGH risk
    const riskMultiplier = risk.riskLevel === "HIGH" ? 0.5 : 1.0;
    const amount = action === "HOLD" ? 0 : this.tradeAmountUsd * riskMultiplier;

    const reasoning =
      `PRISM signal=${signal.signal} (score=${signal.score.toFixed(3)}, ` +
      `momentum=${signal.momentum.toFixed(3)}, sentiment=${signal.sentiment.toFixed(3)}). ` +
      `Risk=${risk.riskLevel} (vol=${risk.volatility.toFixed(1)}%, sharpe=${risk.sharpeRatio.toFixed(2)}). ` +
      `Confidence=${(signal.confidence * 100).toFixed(0)}%. ` +
      `Market: price=${data.price}, 24h_change=${((data.price - data.vwap) / data.vwap * 100).toFixed(2)}%. ` +
      signal.reasoning;

    return { action, asset, pair: data.pair, amount, confidence: signal.confidence, reasoning };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Momentum Strategy — fallback / testing (no external API)
// ─────────────────────────────────────────────────────────────────────────────

export class MomentumStrategy implements TradingStrategy {
  private priceHistory: number[] = [];
  private readonly windowSize: number;
  private readonly tradeAmountUsd: number;

  constructor(windowSize = 5, tradeAmountUsd = 100) {
    this.windowSize = windowSize;
    this.tradeAmountUsd = tradeAmountUsd;
  }

  async analyze(data: MarketData): Promise<TradeDecision> {
    this.priceHistory.push(data.price);
    if (this.priceHistory.length > this.windowSize) this.priceHistory.shift();

    if (this.priceHistory.length < this.windowSize) {
      return {
        action: "HOLD", asset: data.pair.replace("USD", ""), pair: data.pair,
        amount: 0, confidence: 0.5,
        reasoning: `Warming up: ${this.priceHistory.length}/${this.windowSize} samples. Holding.`,
      };
    }

    const first = this.priceHistory[0];
    const last = this.priceHistory[this.priceHistory.length - 1];
    const changePct = ((last - first) / first) * 100;
    const spread = ((data.ask - data.bid) / data.price) * 100;

    let action: TradeDecision["action"] = "HOLD";
    let confidence = 0.5;
    let reasoning = "";

    if (changePct > 0.5 && spread < 0.1) {
      action = "BUY";
      confidence = Math.min(0.9, 0.5 + Math.abs(changePct) / 10);
      reasoning = `Upward momentum: +${changePct.toFixed(2)}% over ${this.windowSize} ticks. Spread=${spread.toFixed(3)}%.`;
    } else if (changePct < -0.5) {
      action = "SELL";
      confidence = Math.min(0.9, 0.5 + Math.abs(changePct) / 10);
      reasoning = `Downward momentum: ${changePct.toFixed(2)}% over ${this.windowSize} ticks.`;
    } else {
      reasoning = `No clear momentum (${changePct.toFixed(2)}% change). Holding.`;
    }

    return {
      action, asset: data.pair.replace("USD", ""), pair: data.pair,
      amount: action === "HOLD" ? 0 : this.tradeAmountUsd,
      confidence, reasoning,
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// LLM Strategy stub — wire in Claude/Groq here
// ─────────────────────────────────────────────────────────────────────────────

export class LLMStrategy implements TradingStrategy {
  async analyze(data: MarketData): Promise<TradeDecision> {
    // Wire in your LLM here — see comments in original template
    return {
      action: "HOLD", asset: data.pair.replace("USD", ""), pair: data.pair,
      amount: 0, confidence: 0.5,
      reasoning: "LLMStrategy stub — wire in your model in src/agent/strategy.ts",
    };
  }
}
