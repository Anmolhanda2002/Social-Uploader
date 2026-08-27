import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import SocialAccount from "@/models/SocialAccount";
import PublishJob from "@/models/PublishJob";
import { publishQueue } from "@/services/queue";

export async function GET(req: NextRequest) {
  try {
    const postId = new URL(req.url).searchParams.get("postId");
    if (!postId) return NextResponse.json({ error: "postId is required" }, { status: 400 });
    await connectDB();
    const jobs = await PublishJob.find({ postId }).sort({ createdAt: 1 }).lean();
    return NextResponse.json(jobs);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { postId } = await req.json();
    if (!postId) return NextResponse.json({ error: "postId is required" }, { status: 400 });
    await connectDB();
    const post = await Post.findById(postId);
    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });
    const accounts = await SocialAccount.find({ platform: { $in: post.platforms }, status: "connected" });
    const missing = post.platforms.filter((platform: string) => !accounts.some((a: any) => a.platform === platform));
    if (missing.length) return NextResponse.json({ error: `Connect these platforms first: ${missing.join(", ")}` }, { status: 400 });
    if (!process.env.REDIS_URL) return NextResponse.json({ error: "REDIS_URL is not configured. Add Redis before publishing." }, { status: 500 });

    await PublishJob.deleteMany({ postId: post._id });
    const jobs = await PublishJob.insertMany(accounts.map((account: any) => ({ postId: post._id, socialAccountId: account._id, platform: account.platform, status: "queued" })));
    const queue = publishQueue();
    for (const publishJob of jobs) await queue.add("publish", { publishJobId: String(publishJob._id) }, { attempts: 3, backoff: { type: "exponential", delay: 5000 }, removeOnComplete: 1000, removeOnFail: 1000 });
    post.status = "processing";
    await post.save();
    return NextResponse.json({ message: "Publishing jobs queued", jobs });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
