/**
 * X (Twitter) API v2 client — automated audit report posting
 * Uses OAuth 1.0a (user context) for tweet creation
 */

import axios from "axios";
import crypto from "crypto";

export class TwitterClient {
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly accessToken: string;
  private readonly accessSecret: string;
  private readonly enabled: boolean;

  constructor() {
    this.apiKey = process.env.TWITTER_API_KEY || "";
    this.apiSecret = process.env.TWITTER_API_SECRET || "";
    this.accessToken = process.env.TWITTER_ACCESS_TOKEN || "";
    this.accessSecret = process.env.TWITTER_ACCESS_SECRET || "";
    this.enabled = !!(this.apiKey && this.apiSecret && this.accessToken && this.accessSecret);

    if (!this.enabled) {
      console.warn("[twitter] Credentials not set — social posting disabled");
    }
  }

  async tweet(text: string): Promise<{ id: string; text: string } | null> {
    if (!this.enabled) {
      console.log(`[twitter] (disabled) Would post: ${text.slice(0, 80)}...`);
      return null;
    }

    const url = "https://api.twitter.com/2/tweets";
    const method = "POST";
    const body = JSON.stringify({ text });

    const authHeader = this._buildOAuthHeader(method, url);

    try {
      const { data } = await axios.post(url, body, {
        headers: {
          Authorization: authHeader,
          "Content-Type": "application/json",
        },
        timeout: 10000,
      });
      console.log(`[twitter] Posted tweet: ${data.data?.id}`);
      return data.data;
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? JSON.stringify(err.response?.data) : (err as Error).message;
      console.error(`[twitter] Tweet failed: ${msg}`);
      return null;
    }
  }

  private _buildOAuthHeader(method: string, url: string): string {
    const nonce = crypto.randomBytes(16).toString("hex");
    const timestamp = Math.floor(Date.now() / 1000).toString();

    const params: Record<string, string> = {
      oauth_consumer_key: this.apiKey,
      oauth_nonce: nonce,
      oauth_signature_method: "HMAC-SHA1",
      oauth_timestamp: timestamp,
      oauth_token: this.accessToken,
      oauth_version: "1.0",
    };

    const paramStr = Object.keys(params)
      .sort()
      .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
      .join("&");

    const baseStr = [method, encodeURIComponent(url), encodeURIComponent(paramStr)].join("&");
    const signingKey = `${encodeURIComponent(this.apiSecret)}&${encodeURIComponent(this.accessSecret)}`;
    const signature = crypto.createHmac("sha1", signingKey).update(baseStr).digest("base64");

    params["oauth_signature"] = signature;

    const headerParts = Object.keys(params)
      .sort()
      .map((k) => `${encodeURIComponent(k)}="${encodeURIComponent(params[k])}"`)
      .join(", ");

    return `OAuth ${headerParts}`;
  }
}
