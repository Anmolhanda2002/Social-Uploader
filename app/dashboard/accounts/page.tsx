"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Link2, Unplug } from "lucide-react";

const configs: Record<string, { label: string; code: string; oauth?: string; note: string }> = {
  youtube: { label: "YouTube", code: "YT", oauth: "/api/oauth/youtube/start", note: "Upload videos to your channel" },
  instagram: { label: "Instagram", code: "IG", oauth: "/api/oauth/instagram/start", note: "Publish to Professional accounts" },
  facebook: { label: "Facebook Pages", code: "FB", oauth: "/api/oauth/facebook/start", note: "Publish to Pages you manage" },
  tiktok: { label: "TikTok", code: "TK", oauth: "/api/oauth/tiktok/start", note: "Direct Post with Content Posting API" },
  linkedin: { label: "LinkedIn", code: "IN", note: "Adapter reserved for LinkedIn API" },
  x: { label: "X", code: "X", note: "Adapter reserved for X API" },
};

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function load() { const r = await fetch("/api/social-accounts", { cache: "no-store" }); const data = await r.json(); setAccounts(Array.isArray(data) ? data : []); setLoading(false); }
  useEffect(() => { load(); const params = new URLSearchParams(location.search); if (params.get("error")) setError(params.get("error")!); }, []);
  async function remove(id: string) { await fetch(`/api/social-accounts?id=${id}`, { method: "DELETE" }); load(); }
  return <div className="page">
    <div className="page-head"><div><h1>Social Accounts</h1><p>Connect your real accounts using official OAuth. Tokens are stored encrypted in MongoDB.</p></div></div>
    {error && <div className="alert alert-danger">{error}</div>}
    <div className="account-grid">
      {Object.entries(configs).map(([platform, cfg]) => {
        const a = accounts.find(x => x.platform === platform && x.status === "connected");
        return <div className="card account-card" key={platform}>
          <div className="account-card-left"><div className="platform-icon">{cfg.code}</div><div><div className="account-name">{cfg.label}</div><div className="account-handle">{a ? a.username || a.accountName : cfg.note}</div></div></div>
          {a ? <button className="btn" onClick={() => remove(a._id)}><Unplug size={14}/> Disconnect</button> : cfg.oauth ? <a className="btn btn-primary" href={cfg.oauth} aria-disabled={loading}><ExternalLink size={14}/> Connect</a> : <span className="badge badge-warning">Coming soon</span>}
        </div>;
      })}
    </div>
    <div className="card info-card"><Link2 size={18} color="var(--primary)"/><div><strong>How the connection works</strong><p>Click Connect → approve access on the platform → the callback saves the channel/page/account and encrypted OAuth tokens in MongoDB. Your publishing worker then uses those tokens to publish the queued post.</p><div className="integration-pills"><span><CheckCircle2 size={13}/> OAuth</span><span><CheckCircle2 size={13}/> MongoDB</span><span><CheckCircle2 size={13}/> BullMQ</span><span><CheckCircle2 size={13}/> Official APIs</span></div></div></div>
  </div>;
}
