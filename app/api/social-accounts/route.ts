import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import SocialAccount from "@/models/SocialAccount";
import { encryptSecret } from "@/lib/security";

export async function GET() {
  try { await connectDB(); const accounts = await SocialAccount.find().sort({ createdAt: -1 }).lean(); return NextResponse.json(accounts.map((a: any) => ({ ...a, accessToken: undefined, refreshToken: undefined }))); }
  catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function POST(req: NextRequest) {
  try {
    const b = await req.json();
    if (!b.platform || !b.accountName) return NextResponse.json({ error: "platform and accountName required" }, { status: 400 });
    await connectDB();
    const account = await SocialAccount.findOneAndUpdate(
      { platform: b.platform, accountId: b.accountId || b.username || b.accountName },
      {
        platform: b.platform,
        accountId: b.accountId || "",
        accountName: b.accountName,
        username: b.username || "",
        accessToken: b.accessToken ? encryptSecret(b.accessToken) : undefined,
        refreshToken: b.refreshToken ? encryptSecret(b.refreshToken) : undefined,
        expiresAt: b.expiresAt || null,
        metadata: b.metadata || {},
        status: "connected",
      },
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );
    return NextResponse.json({ ...account.toObject(), accessToken: undefined, refreshToken: undefined }, { status: 201 });
  } catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}

export async function DELETE(req: NextRequest) {
  try { const id = new URL(req.url).searchParams.get("id"); if (!id) return NextResponse.json({ error: "id required" }, { status: 400 }); await connectDB(); await SocialAccount.findByIdAndUpdate(id, { status: "disconnected" }); return NextResponse.json({ ok: true }); }
  catch (e: any) { return NextResponse.json({ error: e.message }, { status: 500 }); }
}
