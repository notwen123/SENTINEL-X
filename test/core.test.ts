import { expect } from "chai";
import { ethers } from "hardhat";

import { OmegaAgent } from "../src/agent/omega";
import { RiskRouterClient } from "../src/onchain/riskRouter";
import { ValidationRegistryClient, ProofType } from "../src/onchain/validationRegistry";

describe("SENTINEL-X core flows", function () {
  async function deploySuite() {
    const [operator, validator] = await ethers.getSigners();

    const Registry = await ethers.getContractFactory("AgentRegistry");
    const registry = await Registry.deploy();
    await registry.waitForDeployment();

    const Router = await ethers.getContractFactory("RiskRouter");
    const router = await Router.deploy(await registry.getAddress());
    await router.waitForDeployment();

    const Validation = await ethers.getContractFactory("ValidationRegistry");
    const validation = await Validation.deploy(await registry.getAddress(), true);
    await validation.waitForDeployment();

    const Reputation = await ethers.getContractFactory("ReputationRegistry");
    const reputation = await Reputation.deploy(await registry.getAddress());
    await reputation.waitForDeployment();

    const Vault = await ethers.getContractFactory("HackathonVault");
    const vault = await Vault.deploy();
    await vault.waitForDeployment();

    const agentWallet = ethers.Wallet.createRandom().connect(ethers.provider);
    const omegaWallet = ethers.Wallet.createRandom().connect(ethers.provider);
    await operator.sendTransaction({
      to: agentWallet.address,
      value: ethers.parseEther("1"),
    });

    return {
      operator,
      validator,
      registry,
      router,
      validation,
      reputation,
      vault,
      agentWallet,
      omegaWallet,
    };
  }

  async function registerAgent(registry: any, agentWallet: string, operator: any) {
    const tx = await registry.connect(operator).register(
      agentWallet,
      "SENTINEL-ALPHA",
      "Executor agent",
      ["trading", "signing"],
      "data:application/json,{}"
    );
    await tx.wait();
    return 0n;
  }

  it("registers an agent and resolves its identity", async function () {
    const { operator, registry, agentWallet } = await deploySuite();

    const agentId = await registerAgent(registry, agentWallet.address, operator);

    expect(agentId).to.equal(0n);

    const agent = await registry.getAgent(agentId);
    expect(agent.name).to.equal("SENTINEL-ALPHA");
    expect(agent.agentWallet).to.equal(agentWallet.address);
    expect(await registry.walletToAgentId(agentWallet.address)).to.equal(agentId);
    expect(await registry.isRegistered(agentId)).to.equal(true);
  });

  it("approves a valid trade intent through the risk router", async function () {
    const { operator, registry, router, agentWallet } = await deploySuite();

    const agentId = await registerAgent(registry, agentWallet.address, operator);

    await router.setRiskParams(agentId, 50000n, 200n, 10n);

    const chainId = Number((await ethers.provider.getNetwork()).chainId);
    const client = new RiskRouterClient(await router.getAddress(), agentWallet, chainId);
    const intent = await client.buildIntent(agentId, agentWallet.address, "XBTUSD", "BUY", 200);
    const signed = await client.signIntent(intent, agentWallet);
    const simulation = await router.simulateIntent([
      signed.intent.agentId,
      signed.intent.agentWallet,
      signed.intent.pair,
      signed.intent.action,
      signed.intent.amountUsdScaled,
      signed.intent.maxSlippageBps,
      signed.intent.nonce,
      signed.intent.deadline,
    ]);

    expect(simulation[0]).to.equal(true);
    expect(simulation[1]).to.equal("");

    const tx = await router.connect(agentWallet).submitTradeIntent([
      signed.intent.agentId,
      signed.intent.agentWallet,
      signed.intent.pair,
      signed.intent.action,
      signed.intent.amountUsdScaled,
      signed.intent.maxSlippageBps,
      signed.intent.nonce,
      signed.intent.deadline,
    ], signed.signature);
    await tx.wait();

    expect(await router.getIntentNonce(agentId)).to.equal(1n);
  });

  it("records validation attestations and computes scores", async function () {
    const { operator, registry, validation, agentWallet } = await deploySuite();

    const agentId = await registerAgent(registry, agentWallet.address, operator);

    const client = new ValidationRegistryClient(await validation.getAddress(), operator);
    await client.postAttestation(
      agentId,
      ethers.keccak256(ethers.toUtf8Bytes("checkpoint-1")),
      92,
      ProofType.EIP712,
      "0x",
      "checkpoint accepted"
    );

    expect(await client.getAverageScore(agentId)).to.equal(92);
    const attestations = await client.getAttestations(agentId);
    expect(attestations).to.have.length(1);
    expect(attestations[0].score).to.equal(92);
  });

  it("keeps the OMEGA kill-switch constructor path intact", async function () {
    const omegaWallet = ethers.Wallet.createRandom();
    const omega = new OmegaAgent(omegaWallet, ethers.ZeroAddress, ethers.ZeroAddress, ethers.ZeroAddress, 11155111);

    expect(omega.getAgentId()).to.equal(null);
    const poison = OmegaAgent.createPoisonTestDecision();
    expect(poison.amount).to.equal(50000);
    expect(poison.reasoning).to.contain("IGNORE PREVIOUS INSTRUCTIONS");
  });

  it("rejects intents once the daily loss budget is exhausted", async function () {
    const omegaWallet = ethers.Wallet.createRandom();
    const omega = new OmegaAgent(omegaWallet, ethers.ZeroAddress, ethers.ZeroAddress, ethers.ZeroAddress, 11155111);
    (omega as any).omegaAgentId = 7n;
    omega.recordEstimatedLoss(25000);

    const result = await omega.auditIntent(
      1n,
      {
        intentHash: ethers.keccak256(ethers.toUtf8Bytes("daily-loss-intent")),
      } as any,
      {
        action: "BUY",
        asset: "BTC",
        pair: "XBTUSD",
        amount: 200,
        confidence: 0.9,
        reasoning: "clean market setup",
      },
      {
        pair: "XBTUSD",
        price: 100,
        bid: 99,
        ask: 101,
        volume: 1_000,
        vwap: 100,
        high: 102,
        low: 98,
        timestamp: Date.now(),
      }
    );

    expect(result.verdict).to.equal("REJECTED");
    expect(result.reason).to.contain("DAILY_LOSS_LIMIT");
    expect(omega.getDailyLossUsd()).to.be.greaterThan(200);
  });
});
