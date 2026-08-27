import "dotenv/config";
import { Worker, type Job } from "bullmq";
import { connectDB } from "./lib/mongodb";
import Post from "./models/Post";
import PublishJob from "./models/PublishJob";
import SocialAccount from "./models/SocialAccount";
import { decryptSecret } from "./lib/security";
import { getPublisher } from "./services/platforms";

if (!process.env.REDIS_URL) throw new Error("REDIS_URL is required");

const redisUrl = new URL(process.env.REDIS_URL);
const connection = { host: redisUrl.hostname, port: Number(redisUrl.port || 6379), username: redisUrl.username || undefined, password: redisUrl.password || undefined, tls: redisUrl.protocol === "rediss:" ? {} : undefined };

const worker = new Worker("social-publishing", async (job: Job<{ publishJobId: string }>) => {
  await connectDB();
  const publishJob = await PublishJob.findById(job.data.publishJobId);
  if (!publishJob) throw new Error("Publish job not found");
  const post = await Post.findById(publishJob.postId);
  const account = await SocialAccount.findById(publishJob.socialAccountId);
  if (!post || !account) throw new Error("Post or social account not found");

  publishJob.status = "processing";
  publishJob.attempts += 1;
  await publishJob.save();

  const publisher = getPublisher(publishJob.platform as any);
  const result = await publisher.publish({
    title: post.title,
    description: post.description,
    mediaUrl: makePublicMediaUrl(post.mediaUrl),
    mediaType: post.mediaType,
    accessToken: decryptSecret(account.accessToken),
    refreshToken: decryptSecret(account.refreshToken),
    metadata: account.metadata || {},
  });

  if (!result.success) {
    publishJob.status = "failed";
    publishJob.error = result.error || "Unknown publishing error";
    await publishJob.save();
    await updatePostStatus(post._id);
    throw new Error(result.error || "Publishing failed");
  }

  publishJob.status = "success";
  publishJob.platformPostId = result.platformPostId || "";
  publishJob.publishedAt = new Date();
  publishJob.error = null;
  await publishJob.save();
  await updatePostStatus(post._id);
  return result;
}, { connection, concurrency: 3 });

async function updatePostStatus(postId: any) {
  const jobs = await PublishJob.find({ postId });
  const post = await Post.findById(postId);
  if (!post || !jobs.length) return;
  const success = jobs.filter((j: any) => j.status === "success").length;
  const failed = jobs.filter((j: any) => j.status === "failed").length;
  const processing = jobs.some((j: any) => ["queued", "processing"].includes(j.status));
  post.status = processing ? "processing" : success === jobs.length ? "published" : success ? "partial" : "failed";
  if (post.status === "published") post.publishedAt = new Date();
  await post.save();
}

function makePublicMediaUrl(mediaUrl: string) {
  if (!mediaUrl.startsWith("/")) return mediaUrl;
  const base = process.env.PUBLIC_MEDIA_BASE_URL || process.env.APP_URL;
  if (!base) return mediaUrl;
  return `${base.replace(/\/$/, "")}${mediaUrl}`;
}

console.log("Social publishing worker started");
worker.on("failed", (job: Job | undefined, err: Error) => console.error("Publish job failed", job?.id, err.message));
