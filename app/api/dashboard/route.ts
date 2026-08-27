import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import SocialAccount from "@/models/SocialAccount";

export async function GET() { try { await connectDB(); const [posts, accounts] = await Promise.all([Post.find().sort({createdAt:-1}).limit(10).lean(), SocialAccount.find({status:'connected'}).lean()]); return NextResponse.json({ stats:{published:posts.filter(p=>p.status==='published').length,scheduled:posts.filter(p=>p.status==='scheduled').length}, accounts, posts }); } catch(e:any){return NextResponse.json({error:e.message},{status:500})} }
