import { NextResponse } from "next/server";
import { createState } from "@/lib/security";

export async function GET() {
  if (!process.env.TIKTOK_CLIENT_KEY || !process.env.TIKTOK_CLIENT_SECRET) return NextResponse.json({ error: "TikTok OAuth is not configured" }, { status: 500 });
  const state = createState();
  const url = new URL("https://www.tiktok.com/v2/auth/authorize/");
  url.searchParams.set("client_key", process.env.TIKTOK_CLIENT_KEY);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "user.info.basic,video.publish");
  url.searchParams.set("redirect_uri", `${process.env.APP_URL}/api/oauth/tiktok/callback`);
  url.searchParams.set("state", state);
  const response = NextResponse.redirect(url);
  response.cookies.set("oauth_tiktok_state", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" });
  return response;
}
