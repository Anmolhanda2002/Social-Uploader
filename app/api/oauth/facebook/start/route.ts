import { NextResponse } from "next/server";
import { createState } from "@/lib/security";

export async function GET() {
  if (!process.env.META_APP_ID || !process.env.META_APP_SECRET) return NextResponse.json({ error: "Meta OAuth is not configured" }, { status: 500 });
  const state = createState();
  const url = new URL(`https://www.facebook.com/${process.env.META_GRAPH_API_VERSION || "v25.0"}/dialog/oauth`);
  url.searchParams.set("client_id", process.env.META_APP_ID);
  url.searchParams.set("redirect_uri", `${process.env.APP_URL}/api/oauth/facebook/callback`);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "pages_show_list,pages_manage_posts,pages_read_engagement");
  url.searchParams.set("state", state);
  const response = NextResponse.redirect(url);
  response.cookies.set("oauth_facebook_state", state, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 600, path: "/" });
  return response;
}
