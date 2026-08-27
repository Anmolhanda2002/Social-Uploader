import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { connectDB } from "@/lib/mongodb";
import SocialAccount from "@/models/SocialAccount";
import { encryptSecret } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || state !== req.cookies.get("oauth_youtube_state")?.value) return NextResponse.json({ error: "Invalid OAuth state or missing code" }, { status: 400 });
    const oauth = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, `${process.env.APP_URL}/api/oauth/youtube/callback`);
    const { tokens } = await oauth.getToken(code);
    oauth.setCredentials(tokens);
    const youtube = google.youtube({ version: "v3", auth: oauth });
    const channels = await youtube.channels.list({ part: ["snippet", "id"], mine: true });
    const channel = channels.data.items?.[0];
    if (!channel?.id) throw new Error("No YouTube channel was returned for this Google account");
    await connectDB();
    await SocialAccount.findOneAndUpdate(
      { platform: "youtube", accountId: channel.id },
      { platform: "youtube", accountId: channel.id, accountName: channel.snippet?.title || "YouTube Channel", username: channel.snippet?.customUrl || channel.id, accessToken: encryptSecret(tokens.access_token || ""), refreshToken: tokens.refresh_token ? encryptSecret(tokens.refresh_token) : "", expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null, status: "connected", metadata: { channelId: channel.id } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    const response = NextResponse.redirect(`${process.env.APP_URL}/dashboard/accounts?connected=youtube`);
    response.cookies.delete("oauth_youtube_state");
    return response;
  } catch (error: any) {
    return NextResponse.redirect(`${process.env.APP_URL}/dashboard/accounts?error=${encodeURIComponent(error.message)}`);
  }
}
