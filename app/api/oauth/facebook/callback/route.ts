import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import SocialAccount from "@/models/SocialAccount";
import { encryptSecret } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || state !== req.cookies.get("oauth_facebook_state")?.value) return NextResponse.json({ error: "Invalid OAuth state or missing code" }, { status: 400 });
    const version = process.env.META_GRAPH_API_VERSION || "v25.0";
    const tokenUrl = new URL(`https://graph.facebook.com/${version}/oauth/access_token`);
    tokenUrl.searchParams.set("client_id", process.env.META_APP_ID!);
    tokenUrl.searchParams.set("client_secret", process.env.META_APP_SECRET!);
    tokenUrl.searchParams.set("redirect_uri", `${process.env.APP_URL}/api/oauth/facebook/callback`);
    tokenUrl.searchParams.set("code", code);
    const tokenResponse = await fetch(tokenUrl);
    const tokenData = await tokenResponse.json();
    if (!tokenResponse.ok || !tokenData.access_token) throw new Error(tokenData.error?.message || "Facebook token exchange failed");

    const pagesUrl = new URL(`https://graph.facebook.com/${version}/me/accounts`);
    pagesUrl.searchParams.set("fields", "id,name,access_token,username");
    pagesUrl.searchParams.set("access_token", tokenData.access_token);
    const pagesResponse = await fetch(pagesUrl);
    const pages = await pagesResponse.json();
    if (!pagesResponse.ok || pages.error) throw new Error(pages.error?.message || "Could not load Facebook Pages");
    if (!pages.data?.length) throw new Error("No Facebook Pages were returned. Your account must manage at least one Page.");

    await connectDB();
    for (const page of pages.data) {
      await SocialAccount.findOneAndUpdate(
        { platform: "facebook", accountId: String(page.id) },
        { platform: "facebook", accountId: String(page.id), accountName: page.name, username: page.username || page.name, accessToken: encryptSecret(page.access_token), refreshToken: "", status: "connected", metadata: { facebookPageId: String(page.id) } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
    }
    const response = NextResponse.redirect(`${process.env.APP_URL}/dashboard/accounts?connected=facebook`);
    response.cookies.delete("oauth_facebook_state");
    return response;
  } catch (error: any) {
    return NextResponse.redirect(`${process.env.APP_URL}/dashboard/accounts?error=${encodeURIComponent(error.message)}`);
  }
}
