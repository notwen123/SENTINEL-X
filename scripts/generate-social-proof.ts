import * as dotenv from "dotenv";
import { DbClient } from "../src/db/client";
import { formatDistanceToNow } from "date-fns";

dotenv.config();

async function main() {
  console.log("📊 GENERATING KRAKEN CHALLENGE SOCIAL PROOF...");
  
  try {
    const audits = await DbClient.getRecentAudits(1);
    
    if (audits.length === 0) {
      console.log("\n⚠️ No live audits found in Supabase yet.");
      console.log("👉 Run the agent (npm run agent) to generate your first institutional audit!");
      console.log("\n--- SAMPLE SOCIAL POST (for when you have data) ---");
      console.log("🤖 SENTINEL-X Audit Report\n");
      console.log("✅ VERDICT: APPROVED");
      // console.log("🔍 RISK SCORE: 12/100");
      // console.log("📄 REASON: Portfolio exposure within limits. Market sentiment positive.");
      // console.log("🔗 ON-CHAIN PROOF: https://sepolia.etherscan.io/tx/0x...");
      // console.log("\n#SENTINELX #KrakenChallenge #AutonomousHedgeFund @lablab_ai @krakenfx");
      return;
    }

    const audit = audits[0];
    const timeAgo = formatDistanceToNow(new Date(audit.created_at));

    console.log("\n🚀 READY TO POST TO X/TWITTER:");
    console.log("--------------------------------------------------");
    console.log(`🤖 SENTINEL-X Audit Report (${timeAgo} ago)\n`);
    console.log(`${audit.verdict === 'APPROVED' ? '✅' : '❌'} VERDICT: ${audit.verdict}`);
    console.log(`🔍 RISK SCORE: ${audit.risk_score}/100`);
    console.log(`📄 REASON: ${audit.reason}`);
    if (audit.onchain_tx_hash) {
      console.log(`🔗 ON-CHAIN PROOF: https://sepolia.etherscan.io/tx/${audit.onchain_tx_hash}`);
    }
    console.log("\n#SENTINELX #KrakenChallenge #AutonomousHedgeFund @lablab_ai @krakenfx");
    console.log("--------------------------------------------------");
    
  } catch (error) {
    console.error("❌ Failed to generate social proof:", error);
  } finally {
    await DbClient.end();
  }
}

main();
