import { Link, NavLink, Outlet } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Inbox, LayoutDashboard, LogOut, Newspaper, Gem, ExternalLink } from "lucide-react";
import { Logo } from "@/components/site/Icons";
import { useAuth } from "./auth";

const items = [["/admin", "Overview", LayoutDashboard, true], ["/admin/enquiries", "Enquiries", Inbox], ["/admin/murtis", "Murtis", Gem], ["/admin/journal", "Journal", Newspaper]];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="adm">
      <Helmet><title>Admin | Divya Murti</title><meta name="robots" content="noindex" /></Helmet>
      <aside className="adm-side">
        <Link to="/admin" className="logo"><Logo light size={34} /><div><b>Divya Murti</b><span>Admin</span></div></Link>
        <nav>
          {items.map(([to, l, I, end]) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => (isActive ? "on" : "")} data-testid={`admin-nav-${l.toLowerCase()}`}><I size={18} />{l}</NavLink>
          ))}
        </nav>
        <div className="adm-side-foot">
          <a href="/" target="_blank" rel="noreferrer" data-testid="admin-view-site"><ExternalLink size={16} />View website</a>
          <small>{user?.email}</small>
          <button onClick={logout} data-testid="admin-logout-btn"><LogOut size={16} />Log out</button>
        </div>
      </aside>
      <section className="adm-main"><Outlet /></section>
    </div>
  );
}
