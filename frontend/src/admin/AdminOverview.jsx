import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export default function AdminOverview() {
  const { data: s = {} } = useQuery({ queryKey: ["adm-stats"], queryFn: () => api.get("/admin/stats").then((r) => r.data || {}) });
  const { data: enq = [] } = useQuery({ queryKey: ["adm-enq", ""], queryFn: () => api.get("/admin/enquiries").then((r) => (Array.isArray(r.data) ? r.data : [])) });
  const cards = [["New enquiries", s.new_enquiries, "/admin/enquiries"], ["All enquiries", s.enquiries, "/admin/enquiries"], ["Murtis", s.idols, "/admin/murtis"], ["Journal posts", s.posts, "/admin/journal"]];
  return (
    <>
      <div className="adm-head"><div><span className="eyebrow">Pranam</span><h1>Overview</h1></div></div>
      <div className="adm-stats">
        {cards.map(([l, v, to]) => <Link key={l} to={to} className="adm-stat" data-testid={`stat-${l.toLowerCase().replace(/\s+/g, "-")}`}><span>{l}</span><b>{v ?? "–"}</b></Link>)}
      </div>
      <div className="adm-panel">
        <div className="adm-panel-h"><h2>Latest enquiries</h2><Link className="link" to="/admin/enquiries">See all →</Link></div>
        {enq.length === 0 ? <p className="adm-empty">No enquiries yet. They'll appear here as soon as devotees send them.</p> : (
          <ul className="adm-list">{enq.slice(0, 5).map((e) => (
            <li key={e.id}><div><b>{e.name}</b><small>{e.idol_name || "General enquiry"} · {new Date(e.created_at).toLocaleString("en-IN")}</small></div><span className={`pill ${e.status}`}>{e.status}</span></li>
          ))}</ul>
        )}
      </div>
    </>
  );
}
