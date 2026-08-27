import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import SocialAccount from "@/models/SocialAccount";
import { encryptSecret } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || state !== req.cookies.get("oauth_tiktok_state")?.value) return NextResponse.json({ error: "Invalid OAuth state or missing code" }, { status: 400 });
    const body = new URLSearchParams({ client_key: process.env.TIKTOK_CLIENT_KEY!, client_secret: process.env.TIKTOK_CLIENT_SECRET!, code, grant_type: "authorization_code", redirect_uri: `${process.env.APP_URL}/api/oauth/tiktok/callback` });
    const tokenResponse = await fetch("https://open.tiktokapis.com/v2/oauth/token/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error(tokenData.error?.message || "TikTok token exchange failed");
    const profileResponse = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url", { headers: { Authorization: `Bearer ${tokenData.access_token}` } });
    const profile = await profileResponse.json();
    if (!profileResponse.ok || profile.error?.code !== "ok") throw new Error(profile.error?.message || "TikTok profile lookup failed");
    const user = profile.data.user;
    await connectDB();
    await SocialAccount.findOneAndUpdate(
      { platform: "tiktok", accountId: String(user.open_id) },
      { platform: "tiktok", accountId: String(user.open_id), accountName: user.display_name || "TikTok", username: user.display_name ? `@${user.display_name}` : "", accessToken: encryptSecret(tokenData.access_token), refreshToken: tokenData.refresh_token ? encryptSecret(tokenData.refresh_token) : "", expiresAt: tokenData.expires_in ? new Date(Date.now() + Number(tokenData.expires_in) * 1000) : null, status: "connected", metadata: { openId: String(user.open_id) } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    const response = NextResponse.redirect(`${process.env.APP_URL}/dashboard/accounts?connected=tiktok`);
    response.cookies.delete("oauth_tiktok_state");
    return response;
  } catch (error: any) {
    return NextResponse.redirect(`${process.env.APP_URL}/dashboard/accounts?error=${encodeURIComponent(error.message)}`);
  }
}
