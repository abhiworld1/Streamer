import { Queue } from "bullmq";
import Redis from "ioredis";

// BullMQ requires maxRetriesPerRequest to be null
const connection = new Redis(process.env.REDIS_URL || "", {
  maxRetriesPerRequest: null,
});

export const ttsQueue = new Queue("tts-queue", { connection });
