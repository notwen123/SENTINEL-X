/**
 * Kraken CLI client
 *
 * Wraps the Kraken CLI binary (https://github.com/kraken-oss/kraken-cli) instead
 * of rolling our own HTTP/HMAC client. The CLI handles all exchange plumbing:
 *   - Cryptographic nonce management
 *   - HMAC-SHA512 request signing
 *   - Rate-limit retries
 *   - Paper-trading sandbox (--sandbox flag)
 *
 * Prerequisites:
 *   1. Install the Kraken CLI:
 *      curl -sSL https://github.com/kraken-oss/kraken-cli/releases/latest/download/install.sh | sh
 *      (or download the binary for your platform from the releases page)
 *   2. Set KRAKEN_API_KEY and KRAKEN_API_SECRET in .env
 *   3. Set KRAKEN_SANDBOX=true for paper trading
 *
 * The CLI also ships with a built-in MCP server for AI agent integration.
 * See the KrakenMCPClient below for the MCP-based approach.
 *
 * CLI docs: https://github.com/kraken-oss/kraken-cli
 */

import { execFile } from "child_process";
import { promisify } from "util";
import { KrakenOrder, KrakenOrderResult, MarketData } from "../types/index";

const execFileAsync = promisify(execFile);

// Path to the kraken CLI binary. Override with KRAKEN_CLI_PATH env var
// if the binary is not on PATH.
const KRAKEN_BIN = process.env.KRAKEN_CLI_PATH || "kraken";

export class KrakenClient {
  private readonly sandbox: boolean;
  private readonly apiKey: string;
  private readonly apiSecret: string;

  constructor() {
    this.sandbox = process.env.KRAKEN_SANDBOX === "true";
    this.apiKey = process.env.KRAKEN_API_KEY || "";
    this.apiSecret = process.env.KRAKEN_API_SECRET || "";

    if (!this.apiKey || !this.apiSecret) {
      console.warn("[kraken] No API credentials set — private commands will fail");
    }
    if (this.sandbox) {
      console.log("[kraken] Running in SANDBOX (paper trading) mode");
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Core CLI runner
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Execute a Kraken CLI command and return parsed JSON output.
   *
   * The CLI is invoked as:
   *   kraken [--api-key KEY --api-secret SECRET] <subcommand> [args...]
   *
   * All output is JSON by default when -o json flag is passed.
   */
  private async run(subcommand: string[], isPrivate = false): Promise<unknown> {
    const args: string[] = [];

    // Authenticated commands (non-sandbox)
    if (isPrivate && !this.sandbox) {
      if (this.apiKey) args.push("--api-key", this.apiKey);
      if (this.apiSecret) args.push("--api-secret", this.apiSecret);
    }

    args.push(...subcommand);
    args.push("-o", "json");

    try {
      const { stdout } = await execFileAsync(KRAKEN_BIN, args, { timeout: 15000 });
      // The CLI may output table text before JSON in some modes, so we find the first '{'
      const jsonStr = stdout.slice(stdout.indexOf("{"));
      return JSON.parse(jsonStr.trim());
    } catch (err: unknown) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") {
        throw new Error(
          `[kraken] Kraken CLI binary not found at "${KRAKEN_BIN}".\n` +
          `Install it from https://github.com/kraken-oss/kraken-cli or set KRAKEN_CLI_PATH`
        );
      }
      throw err;
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Market data (public — no auth)
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Fetch live ticker data for a trading pair.
   */
  async getTicker(pair: string): Promise<MarketData> {
    const result = await this.run(["ticker", pair]) as any;

    // CLI v0.3.0 returns: { "ticker": { "XBTUSD": { last: "...", bid: "...", ask: "..." } } }
    const t = result.ticker?.[pair] || result[pair] || result;
    if (!t) throw new Error(`[kraken] No ticker data for pair: ${pair}`);

    return {
      pair,
      price: parseFloat(t.last || t.c?.[0] || "0"),
      bid:   parseFloat(t.bid || t.b?.[0] || "0"),
      ask:   parseFloat(t.ask || t.a?.[0] || "0"),
      volume: parseFloat(t.volume || t.v?.[1] || "0"),
      vwap:   parseFloat(t.vwap || t.p?.[1] || "0"),
      high:   parseFloat(t.high || t.h?.[1] || "0"),
      low:    parseFloat(t.low || t.l?.[1] || "0"),
      timestamp: Date.now(),
    };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Trading (private — requires API key or sandbox init)
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * Place a market or limit order.
   *
   * In sandbox mode the CLI uses "paper" trading.
   */
  async placeOrder(order: KrakenOrder): Promise<KrakenOrderResult> {
    let args: string[];
    if (this.sandbox) {
      // Paper trading v0.3.0: kraken paper buy <PAIR> <VOL> [--price P]
      args = ["paper", order.type === "buy" ? "buy" : "sell", order.pair, order.volume.toString()];
      if (order.ordertype === "limit" && order.price) args.push("--price", order.price.toString());
    } else {
      // Live trading v0.3.0: kraken order add --pair XBTUSD --type buy --ordertype market --volume 0.001
      args = ["order", "add", "--pair", order.pair, "--type", order.type, "--ordertype", order.ordertype, "--volume", order.volume.toString()];
      if (order.price) args.push("--price", order.price.toString());
    }

    const result = await this.run(args, !this.sandbox) as any;

    if (result.error?.length) {
      throw new Error(`[kraken] Order error: ${result.error.join(", ")}`);
    }

    // Paper mode returns: { "action": "buy XBTUSD", "txid": "...", ... }
    // Live mode returns: { "result": { "txid": ["..."], ... } }
    const txid = result.result?.txid || (result.txid ? [result.txid] : [`ORD-${Date.now()}`]);
    const descr = result.result?.descr || { order: `${order.type} ${order.volume} ${order.pair}` };

    return { txid, descr };
  }

  /**
   * Get open orders.
   */
  async getOpenOrders(): Promise<Record<string, unknown>> {
    const cmd = this.sandbox ? ["paper", "orders"] : ["open-orders"];
    const result = await this.run(cmd, true) as any;
    return result.result || result.orders || result;
  }

  /**
   * Get account balance.
   */
  async getBalance(): Promise<Record<string, string>> {
    const cmd = this.sandbox ? ["paper", "balance"] : ["balance"];
    const result = await this.run(cmd, true) as any;
    
    // Paper mode v0.3.0: { "balances": { "USD": { "total": 10000.0 } } }
    // Live mode v0.3.0: { "result": { "ZUSD": "100.00", "XXBT": "0.01" } }
    const balances: Record<string, string> = {};
    const raw = result.result || result.balances || result;

    for (const [asset, data] of Object.entries(raw)) {
      if (typeof data === "object" && data !== null) {
        balances[asset] = (data as any).total?.toString() || "0";
      } else {
        balances[asset] = data?.toString() || "0";
      }
    }

    return balances;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Kraken MCP client (alternative — for agents using the MCP protocol directly)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The Kraken CLI ships with a built-in MCP server that exposes Kraken operations
 * as structured tools for AI agents. This is the preferred integration if your
 * agent already uses the Model Context Protocol.
 *
 * Start the MCP server:
 *   kraken mcp serve --port 8080
 *
 * The server exposes tools like:
 *   - kraken_ticker   { pair: string }
 *   - kraken_balance  {}
 *   - kraken_order    { pair, type, ordertype, volume }
 *
 * For LangChain/Claude tool use, wire the MCP server as a tool provider.
 * For direct use, call the MCP server via HTTP as shown below.
 *
 * See: https://github.com/kraken-oss/kraken-cli#mcp-server
 */
export class KrakenMCPClient {
  private readonly baseUrl: string;

  constructor(port = 8080) {
    this.baseUrl = `http://localhost:${port}`;
    console.log(`[kraken-mcp] Connecting to MCP server at ${this.baseUrl}`);
    console.log(`[kraken-mcp] Start server with: kraken mcp serve --port ${port}`);
  }

  /**
   * Call a tool on the MCP server.
   */
  async callTool(toolName: string, params: Record<string, unknown>): Promise<unknown> {
    // Dynamic import to keep axios optional if only CLI mode is used
    const axios = (await import("axios")).default;
    const { data } = await axios.post(`${this.baseUrl}/tools/${toolName}`, params);
    return data;
  }

  async getTicker(pair: string): Promise<MarketData> {
    const result = await this.callTool("kraken_ticker", { pair }) as KrakenTickerResponse;
    const t = result.result?.[pair] ?? result.result?.[Object.keys(result.result ?? {})[0]];
    if (!t) throw new Error(`[kraken-mcp] No ticker data for pair: ${pair}`);
    return {
      pair,
      price: parseFloat(t.c?.[0] ?? t.last ?? "0"),
      bid: parseFloat(t.b?.[0] ?? t.bid ?? "0"),
      ask: parseFloat(t.a?.[0] ?? t.ask ?? "0"),
      volume: parseFloat(t.v?.[1] ?? t.volume ?? "0"),
      vwap: parseFloat(t.p?.[1] ?? t.vwap ?? "0"),
      high: parseFloat((t.h?.[1] ?? (t as Record<string, unknown>).high ?? "0") as string),
      low: parseFloat((t.l?.[1] ?? (t as Record<string, unknown>).low ?? "0") as string),
      timestamp: Date.now(),
    };
  }

  async placeOrder(order: KrakenOrder): Promise<KrakenOrderResult> {
    const result = await this.callTool("kraken_order", { ...order }) as KrakenOrderResponse;
    return {
      txid: result.result?.txid ?? [`MCP-${Date.now()}`],
      descr: result.result?.descr ?? { order: `${order.type} ${order.volume} ${order.pair}` },
    };
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Internal types for CLI response shapes
// ─────────────────────────────────────────────────────────────────────────────

interface KrakenTickerResponse {
  error?: string[];
  result?: Record<string, {
    a?: string[]; b?: string[]; c?: string[]; v?: string[];
    p?: string[]; h?: string[]; l?: string[];
    last?: string; price?: string; bid?: string; ask?: string; volume?: string; vwap?: string; high?: string; low?: string;
  }>;
}

interface KrakenOrderResponse {
  error?: string[];
  result?: {
    txid: string[];
    descr: { order: string };
  };
}
