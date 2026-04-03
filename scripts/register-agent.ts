/**
 * Register ALPHA + OMEGA agents on-chain (ERC-8004 / ERC-721 mint)
 *
 * Usage:
 *   npx ts-node scripts/register-agent.ts
 *
 * Registers both agents and sets risk params on the RiskRouter.
 * Prints agentIds — add them to .env as AGENT_ID and OMEGA_AGENT_ID.
 */

import * as dotenv from "dotenv";
dotenv.config();

import { ethers } from "ethers";
import { getAgentId } from "../src/agent/identity";

const RISK_ROUTER_ABI = [
  "function setRiskParams(uint256 agentId, uint256 maxPositionUsdScaled, uint256 maxDrawdownBps, uint256 maxTradesPerHour) external",
];

async function main() {
  const rpcUrl          = process.env.SEPOLIA_RPC_URL;
  const privateKey      = process.env.PRIVATE_KEY;
  const registryAddress = process.env.AGENT_REGISTRY_ADDRESS;
  const routerAddress   = process.env.RISK_ROUTER_ADDRESS;

  if (!rpcUrl)          throw new Error("Missing SEPOLIA_RPC_URL");
  if (!privateKey)      throw new Error("Missing PRIVATE_KEY");
  if (!registryAddress) throw new Error("Missing AGENT_REGISTRY_ADDRESS");

  const provider       = new ethers.JsonRpcProvider(rpcUrl);
  const operatorSigner = new ethers.Wallet(privateKey, provider);

  const agentWalletKey  = process.env.AGENT_WALLET_PRIVATE_KEY || privateKey;
  const agentWallet     = new ethers.Wallet(agentWalletKey);

  const omegaWalletKey  = process.env.OMEGA_WALLET_PRIVATE_KEY || ethers.Wallet.createRandom().privateKey;
  const omegaWallet     = new ethers.Wallet(omegaWalletKey);

  console.log(`\nOperator wallet : ${operatorSigner.address}`);
  console.log(`ALPHA wallet    : ${agentWallet.address}`);
  console.log(`OMEGA wallet    : ${omegaWallet.address}`);
  console.log(`AgentRegistry   : ${registryAddress}\n`);

  // ── Register ALPHA ─────────────────────────────────────────────────────────
  console.log("Registering SENTINEL-ALPHA...");
  const alphaId = await getAgentId(operatorSigner, registryAddress, {
    name: "SENTINEL-ALPHA",
    description: "SENTINEL-X executor agent. Uses PRISM institutional signals + Kraken CLI for high-alpha trade execution.",
    capabilities: ["trading", "analysis", "explainability", "eip712-signing", "prism-signals"],
    agentWallet: agentWallet.address,
    agentURI: `data:application/json,${encodeURIComponent(JSON.stringify({
      name: "SENTINEL-ALPHA", role: "executor", version: "1.0.0",
      agentWallet: agentWallet.address,
    }))}`,
  });
  console.log(`✅ ALPHA agentId: ${alphaId}`);

  // ── Register OMEGA ─────────────────────────────────────────────────────────
  console.log("\nRegistering SENTINEL-OMEGA...");
  // Temporarily clear AGENT_ID so OMEGA gets a fresh registration
  const savedAgentId = process.env.AGENT_ID;
  delete process.env.AGENT_ID;

  const omegaId = await getAgentId(operatorSigner, registryAddress, {
    name: "SENTINEL-OMEGA",
    description: "Independent auditor agent for SENTINEL-X. Validates every ALPHA trade intent against the Risk Manifesto.",
    capabilities: ["auditing", "risk-validation", "eip712-signing", "poison-detection"],
    agentWallet: omegaWallet.address,
    agentURI: `data:application/json,${encodeURIComponent(JSON.stringify({
      name: "SENTINEL-OMEGA", role: "auditor", version: "1.0.0",
      agentWallet: omegaWallet.address,
    }))}`,
  });
  console.log(`✅ OMEGA agentId: ${omegaId}`);

  if (savedAgentId) process.env.AGENT_ID = savedAgentId;

  // ── Set risk params for ALPHA ───────────────────────────────────────────────
  if (routerAddress) {
    const router = new ethers.Contract(routerAddress, RISK_ROUTER_ABI, operatorSigner);
    console.log("\nSetting risk params for ALPHA on RiskRouter...");
    const tx = await router.setRiskParams(
      alphaId,
      BigInt(50000),  // maxPositionUsdScaled: $500 max per trade
      BigInt(200),    // maxDrawdownBps: 2%
      BigInt(10)      // maxTradesPerHour: 10
    );
    await tx.wait();
    console.log(`✅ Risk params: maxPosition=$500, maxDrawdown=2%, maxTrades/hr=10`);
  }

  // ── Print .env additions ───────────────────────────────────────────────────
  console.log("\n── Add these to your .env ──────────────────────────────────────────");
  console.log(`AGENT_ID=${alphaId}`);
  console.log(`OMEGA_AGENT_ID=${omegaId}`);
  if (omegaWalletKey !== privateKey) {
    console.log(`OMEGA_WALLET_PRIVATE_KEY=${omegaWalletKey}`);
  }
  console.log("────────────────────────────────────────────────────────────────────\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
