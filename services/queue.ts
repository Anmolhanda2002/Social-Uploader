import { Queue } from "bullmq";

let queue: Queue | null = null;

export function publishQueue() {
  if (queue) return queue;
  if (!process.env.REDIS_URL) throw new Error("REDIS_URL is not configured. Start Redis and add REDIS_URL to .env.local");
  const url = new URL(process.env.REDIS_URL);
  queue = new Queue("social-publishing", { connection: { host: url.hostname, port: Number(url.port || 6379), username: url.username || undefined, password: url.password || undefined, tls: url.protocol === "rediss:" ? {} : undefined } });
  return queue;
}
