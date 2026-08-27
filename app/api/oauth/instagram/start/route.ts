import { NextResponse } from "next/server";
import { createState } from "@/lib/security";

export async function GET() {
  if (!process.env.INSTAGRAM_APP_ID || !process.env.INSTAGRAM_APP_SECRET) return NextResponse.json({ error: "Instagram OAuth is not configured" }, { status: 500 });
  const state = createState();
  const url = new URL("https://www.instagram.com/oauth/authorize");
  url.searchParams.set("client_id", process.env.INSTAGRAM_APP_ID);
  url.searchParams.set("redirect_uri", `${process.env.APP_URL}/api/oauth/instagram/callback`);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "instagram_business_basic,instagram_business_content_publish");
  url.searchParams.set("state", state);
  const response = NextResponse.redirect(url);
  response.cookies.set("oauth_instagram_state", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" });
  return response;
}
