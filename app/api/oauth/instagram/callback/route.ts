import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import SocialAccount from "@/models/SocialAccount";
import { encryptSecret } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || state !== req.cookies.get("oauth_instagram_state")?.value) return NextResponse.json({ error: "Invalid OAuth state or missing code" }, { status: 400 });

    const body = new URLSearchParams({ client_id: process.env.INSTAGRAM_APP_ID!, client_secret: process.env.INSTAGRAM_APP_SECRET!, grant_type: "authorization_code", redirect_uri: `${process.env.APP_URL}/api/oauth/instagram/callback`, code });
    const tokenResponse = await fetch("https://api.instagram.com/oauth/access_token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error(tokenData.error_message || "Instagram token exchange failed");

    const longUrl = new URL("https://graph.instagram.com/access_token");
    longUrl.searchParams.set("grant_type", "ig_exchange_token");
    longUrl.searchParams.set("client_secret", process.env.INSTAGRAM_APP_SECRET!);
    longUrl.searchParams.set("access_token", tokenData.access_token);
    const longResponse = await fetch(longUrl);
    const longData = await longResponse.json();
    if (!longResponse.ok || !longData.access_token) throw new Error(longData.error?.message || "Instagram long-lived token exchange failed");

    const profileUrl = new URL("https://graph.instagram.com/me");
    profileUrl.searchParams.set("fields", "id,username,name");
    profileUrl.searchParams.set("access_token", longData.access_token);
    const profileResponse = await fetch(profileUrl);
    const profile = await profileResponse.json();
    if (!profileResponse.ok || profile.error) throw new Error(profile.error?.message || "Instagram profile lookup failed");

    await connectDB();
    await SocialAccount.findOneAndUpdate(
      { platform: "instagram", accountId: String(profile.id) },
      { platform: "instagram", accountId: String(profile.id), accountName: profile.name || profile.username || "Instagram Professional Account", username: profile.username ? `@${profile.username}` : "", accessToken: encryptSecret(longData.access_token), refreshToken: "", expiresAt: longData.expires_in ? new Date(Date.now() + Number(longData.expires_in) * 1000) : null, status: "connected", metadata: { instagramUserId: String(profile.id) } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    const response = NextResponse.redirect(`${process.env.APP_URL}/dashboard/accounts?connected=instagram`);
    response.cookies.delete("oauth_instagram_state");
    return response;
  } catch (error: any) {
    return NextResponse.redirect(`${process.env.APP_URL}/dashboard/accounts?error=${encodeURIComponent(error.message)}`);
  }
}
