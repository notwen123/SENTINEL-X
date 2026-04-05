import * as dotenv from "dotenv";
import * as path from "path";

// Load env from root
dotenv.config({ path: path.join(__dirname, "../.env") });

import { DiscordReporter } from "../src/social/discord";

async function testDiscord() {
  const reporter = new DiscordReporter();
  
  console.log("🚀 Sending Test Audit to Discord...");
  
  // 1. Test Approval
  await reporter.postAuditAlert({
    verdict: "APPROVED",
    reason: "TEST: All risk parameters within institutional limits. Portfolio alpha confirmed.",
    riskLevel: "LOW",
    riskScore: 15,
    omegaAgentId: "9999",
    intentHash: "0x" + "a".repeat(64),
    auditHash: "0x" + "b".repeat(64),
    signature: "0x" + "c".repeat(130),
    timestamp: Math.floor(Date.now() / 1000)
  }, {
    action: "BUY",
    amount: 250,
    pair: "XBTUSD"
  });

  console.log("✅ Test Approval sent.");

  // 2. Test Rejection (The "Billion Dollar" Moment)
  await reporter.postAuditAlert({
    verdict: "REJECTED",
    reason: "TEST REJECTION: Poisoned intent detected. Unauthorized override attempt at system level.",
    riskLevel: "EXTREME",
    riskScore: 100,
    omegaAgentId: "9999",
    intentHash: "0x" + "d".repeat(64),
    auditHash: "0x" + "e".repeat(64),
    signature: "0x" + "f".repeat(130),
    timestamp: Math.floor(Date.now() / 1000)
  }, {
    action: "SELL",
    amount: 50000,
    pair: "ETHUSD"
  });

  console.log("🛑 Test Rejection sent.");
  console.log("\n🎉 Check your Discord channel!");
}

testDiscord().catch(console.error);
