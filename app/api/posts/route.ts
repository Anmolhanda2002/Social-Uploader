import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";

const allowed = new Set(["youtube","instagram","facebook","tiktok","linkedin","x"]);
export async function GET() { try { await connectDB(); return NextResponse.json(await Post.find().sort({ createdAt: -1 }).limit(100).lean()); } catch(e:any){ return NextResponse.json({error:e.message},{status:500}); } }
export async function POST(req:NextRequest){ try { const body=await req.json(); if(!body.title?.trim()) return NextResponse.json({error:"Title is required"},{status:400}); if(!Array.isArray(body.platforms)||!body.platforms.length) return NextResponse.json({error:"Select at least one platform"},{status:400}); if(body.platforms.some((p:string)=>!allowed.has(p))) return NextResponse.json({error:"Invalid platform selected"},{status:400}); if(!body.mediaUrl) return NextResponse.json({error:"Upload media first"},{status:400}); await connectDB(); const post=await Post.create({title:body.title.trim(),description:body.description||"",mediaUrl:body.mediaUrl,mediaType:body.mediaType||"video",platforms:body.platforms,status:"draft"}); return NextResponse.json(post,{status:201}); } catch(e:any){ return NextResponse.json({error:e.message},{status:500}); } }
