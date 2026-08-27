"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, CalendarDays, Clapperboard, FileImage, HelpCircle, LayoutDashboard, Link2, Plus, Settings, UploadCloud } from "lucide-react";

const items = [
  ["Dashboard", "/dashboard", LayoutDashboard],
  ["Create Post", "/dashboard/create", Plus],
  ["Media Library", "/dashboard/media", FileImage],
  ["Social Accounts", "/dashboard/accounts", Link2],
  ["Content Calendar", "/dashboard/calendar", CalendarDays],
  ["Analytics", "/dashboard/analytics", BarChart3]
] as const;

export default function Sidebar() {
  const pathname = usePathname();
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><UploadCloud size={19}/></div>SocialPulse</div>
    <div className="nav-label">Workspace</div>
    <nav className="nav">{items.map(([label, href, Icon]) => <Link key={href} href={href} className={pathname === href ? "active" : ""}><Icon size={17}/>{label}</Link>)}</nav>
    <div className="sidebar-bottom">
      <div className="nav"><Link href="/dashboard/settings"><Settings size={17}/>Settings</Link><Link href="/dashboard/help"><HelpCircle size={17}/>Help Center</Link></div>
      <div className="user-mini"><div className="avatar">A</div><div><strong>Anmol</strong><span>Administrator</span></div></div>
    </div>
  </aside>;
}
