import { Queue, Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { KrakenClient } from "../exchange/kraken";
import { DbClient } from "../db/client";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new IORedis(REDIS_URL, { maxRetriesPerRequest: null });

// 1. Definition of Queues
export const tradeQueue = new Queue("trade-execution", { connection });

// 2. Definition of Workers
export const tradeWorker = new Worker(
  "trade-execution",
  async (job: Job) => {
    const { intentHash, pair, action, volume, price, amountUsd } = job.data;
    console.log(`[worker] Processing trade: ${action} ${volume} ${pair}`);

    const kraken = new KrakenClient();
    try {
      const result = await kraken.placeOrder({
        pair,
        type: action.toLowerCase() as "buy" | "sell",
        ordertype: "market",
        volume: volume.toString(),
      });

      const txId = result.txid[0];
      console.log(`[worker] ✅ Executed: ${txId}`);

      // Record in DB
      await DbClient.recordExecution(
        txId,
        intentHash,
        pair,
        action,
        volume,
        price,
        amountUsd
      );

      return result;
    } catch (error) {
      console.error(`[worker] ❌ Execution failed:`, error);
      throw error; // BullMQ will handle retries
    }
  },
  { connection }
);

tradeWorker.on("completed", (job) => {
  console.log(`[worker] Job ${job.id} completed successfully`);
});

tradeWorker.on("failed", (job, err) => {
  console.error(`[worker] Job ${job?.id} failed:`, err);
});
