import { Bell, Menu } from "lucide-react";
export default function Topbar() { return <header className="topbar"><button className="icon-btn mobile-menu"><Menu size={18}/></button><div className="topbar-title">Social media publishing workspace</div><div className="top-actions"><button className="icon-btn"><Bell size={17}/></button><div className="avatar">A</div></div></header>; }
