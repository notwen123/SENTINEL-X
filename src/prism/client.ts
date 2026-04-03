/**
 * PRISM API Client — Strykr institutional-grade signals
 * Endpoints: /resolve, /crypto/{asset}/price, /signals/{asset}, /risk/{asset}
 */

import axios, { AxiosInstance } from "axios";

export interface PrismPrice {
  asset: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
  timestamp: number;
}

export interface PrismSignal {
  asset: string;
  signal: "STRONG_BUY" | "BUY" | "NEUTRAL" | "SELL" | "STRONG_SELL";
  score: number;        // -1.0 to 1.0
  momentum: number;     // -1.0 to 1.0
  sentiment: number;    // -1.0 to 1.0
  confidence: number;   // 0.0 to 1.0
  reasoning: string;
  timestamp: number;
}

export interface PrismRisk {
  asset: string;
  riskLevel: "LOW" | "MEDIUM" | "HIGH" | "EXTREME";
  volatility: number;   // annualized %
  sharpeRatio: number;
  maxDrawdown: number;  // %
  riskScore: number;    // 0-100 (higher = riskier)
  timestamp: number;
}

export interface PrismResolve {
  symbol: string;
  name: string;
  krakenPair: string;
  coingeckoId: string;
}

export class PrismClient {
  private http: AxiosInstance;
  private readonly apiKey: string;

  constructor() {
    this.apiKey = process.env.PRISM_API_KEY || "";
    if (!this.apiKey) console.warn("[prism] No PRISM_API_KEY set — signals will be unavailable");

    this.http = axios.create({
      baseURL: "https://api.prismapi.ai",
      timeout: 10000,
      headers: { "X-API-Key": this.apiKey },
    });
  }

  async resolve(symbol: string): Promise<PrismResolve> {
    const { data } = await this.http.get(`/resolve/${symbol}`);
    return {
      symbol: data.symbol ?? symbol,
      name: data.name ?? symbol,
      krakenPair: data.krakenPair ?? `${symbol}USD`,
      coingeckoId: data.coingeckoId ?? symbol.toLowerCase(),
    };
  }

  async getPrice(asset: string): Promise<PrismPrice> {
    const { data } = await this.http.get(`/crypto/${asset}/price`);
    return {
      asset,
      price: data.price ?? data.usd ?? 0,
      change24h: data.change24h ?? data.percent_change_24h ?? 0,
      volume24h: data.volume24h ?? data.volume ?? 0,
      marketCap: data.marketCap ?? data.market_cap ?? 0,
      timestamp: Date.now(),
    };
  }

  async getSignal(asset: string): Promise<PrismSignal> {
    const { data } = await this.http.get(`/signals/${asset}`);
    return {
      asset,
      signal: data.signal ?? "NEUTRAL",
      score: data.score ?? 0,
      momentum: data.momentum ?? 0,
      sentiment: data.sentiment ?? 0,
      confidence: data.confidence ?? 0.5,
      reasoning: data.reasoning ?? data.summary ?? "No reasoning provided",
      timestamp: Date.now(),
    };
  }

  async getRisk(asset: string): Promise<PrismRisk> {
    const { data } = await this.http.get(`/risk/${asset}`);
    return {
      asset,
      riskLevel: data.riskLevel ?? data.risk_level ?? "MEDIUM",
      volatility: data.volatility ?? 0,
      sharpeRatio: data.sharpeRatio ?? data.sharpe_ratio ?? 0,
      maxDrawdown: data.maxDrawdown ?? data.max_drawdown ?? 0,
      riskScore: data.riskScore ?? data.risk_score ?? 50,
      timestamp: Date.now(),
    };
  }

  /** Full analysis: price + signal + risk in parallel */
  async analyze(asset: string): Promise<{ price: PrismPrice; signal: PrismSignal; risk: PrismRisk }> {
    const [price, signal, risk] = await Promise.all([
      this.getPrice(asset),
      this.getSignal(asset),
      this.getRisk(asset),
    ]);
    return { price, signal, risk };
  }
}
