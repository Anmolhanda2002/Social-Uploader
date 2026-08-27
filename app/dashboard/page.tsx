import Link from "next/link";
import { ArrowUpRight, CalendarClock, CheckCircle2, Eye, FileVideo, Plus, Send } from "lucide-react";
import PerformanceChart from "@/components/PerformanceChart";
import { connectDB } from "@/lib/mongodb";
import Post from "@/models/Post";
import SocialAccount from "@/models/SocialAccount";

const platformLetters: Record<string,string> = { youtube: "YT", instagram: "IG", facebook: "FB", tiktok: "TK", linkedin: "IN", x: "X" };
const formatNumber = (n:number) => n >= 1_000_000 ? `${(n/1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n/1_000).toFixed(1)}K` : `${n}`;

export default async function DashboardPage() {
  let posts:any[] = [], accounts:any[] = [];
  try { await connectDB(); posts = await Post.find().sort({ createdAt: -1 }).limit(6).lean(); accounts = await SocialAccount.find({ status: "connected" }).sort({ createdAt: -1 }).limit(6).lean(); } catch {}
  const published = posts.filter(p => p.status === "published").length;
  const scheduled = posts.filter(p => p.status === "scheduled").length;
  return <div className="page">
    <div className="page-head"><div><h1>Good morning, Anmol 👋</h1><p>Here&apos;s what&apos;s happening with your social content.</p></div><div className="actions"><Link className="btn btn-primary" href="/dashboard/create"><Plus size={16}/> Create Post</Link></div></div>
    <section className="stats">
      <Stat title="Total Published" value={String(published)} foot="Posts published" icon={<Send size={17}/>} />
      <Stat title="Scheduled" value={String(scheduled)} foot="Waiting to publish" icon={<CalendarClock size={17}/>} />
      <Stat title="Total Reach" value="1.84M" foot="Across connected platforms" icon={<Eye size={17}/>} />
      <Stat title="Engagement" value="84.6K" foot="Likes, comments & shares" icon={<CheckCircle2 size={17}/>} />
    </section>
    <section className="grid-main">
      <div className="card"><div className="card-head"><div><h2>Content Performance</h2><span>Reach and engagement overview</span></div><select className="select" style={{width:150,padding:"8px 10px"}}><option>Last 8 months</option><option>Last 30 days</option></select></div><PerformanceChart/></div>
      <div className="card"><div className="card-head"><div><h2>Connected Accounts</h2><span>{accounts.length} active connection(s)</span></div><Link href="/dashboard/accounts" className="btn">Manage</Link></div><div className="card-body"><div className="accounts">{accounts.length ? accounts.map(a => <div className="account" key={String(a._id)}><div className="account-left"><div className="platform-icon">{platformLetters[a.platform] || "SC"}</div><div><div className="account-name">{a.accountName}</div><div className="account-handle">{a.username || a.platform}</div></div></div><span className="status"><i className="status-dot"/>Connected</span></div>) : <div className="empty">No accounts connected yet.<br/><br/><Link className="btn btn-primary" href="/dashboard/accounts">Connect account</Link></div>}</div></div></div>
    </section>
    <section className="card recent"><div className="card-head"><div><h2>Recent Posts</h2><span>Your latest publishing activity</span></div><Link href="/dashboard/create" className="btn">New Post <ArrowUpRight size={14}/></Link></div><div className="table-wrap"><table><thead><tr><th>Content</th><th>Platforms</th><th>Status</th><th>Created</th></tr></thead><tbody>{posts.length ? posts.map(p => <tr key={String(p._id)}><td><div className="media-cell"><div className="thumb">{p.mediaType === "video" ? <FileVideo size={15}/> : <Eye size={15}/>}</div>{p.title}</div></td><td>{p.platforms?.map((x:string)=>platformLetters[x] || x).join(" · ")}</td><td><span className={`badge ${p.status === "published" ? "badge-success" : p.status === "failed" ? "badge-danger" : p.status === "scheduled" ? "badge-blue" : "badge-warning"}`}>{p.status}</span></td><td>{new Date(p.createdAt).toLocaleDateString()}</td></tr>) : <tr><td colSpan={4}><div className="empty">No posts yet. Create your first post.</div></td></tr>}</tbody></table></div></section>
  </div>;
}
function Stat({title,value,foot,icon}:{title:string;value:string;foot:string;icon:React.ReactNode}) { return <div className="card stat"><div className="stat-top"><span>{title}</span><div className="stat-icon">{icon}</div></div><div className="stat-value">{value}</div><div className="stat-foot"><span className="positive">Live</span> · {foot}</div></div>; }
