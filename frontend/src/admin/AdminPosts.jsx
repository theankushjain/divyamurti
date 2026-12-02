import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, apiError, img } from "@/lib/api";

export default function AdminPosts() {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({ queryKey: ["adm-posts"], queryFn: () => api.get("/admin/posts").then((r) => (Array.isArray(r.data) ? r.data : [])) });
  const del = async (p) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    try { await api.delete(`/admin/posts/${p.id}`); ["adm-posts", "posts", "adm-stats"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); toast.success("Article deleted"); }
    catch (e) { toast.error(apiError(e)); }
  };
  return (
    <>
      <div className="adm-head">
        <div><span className="eyebrow">SEO</span><h1>Journal</h1></div>
        <Link className="btn" to="/admin/journal/new" data-testid="add-post-btn"><Plus size={16} />Write article</Link>
      </div>
      {!isLoading && rows.length === 0 && <p className="adm-empty">No articles yet.</p>}
      <ul className="adm-posts">
        {rows.map((p) => (
          <li key={p.id} data-testid={`admin-post-${p.slug}`}>
            <div className="ph">{p.cover && <img src={img(p.cover)} alt="" />}</div>
            <div className="bd"><b>{p.title}</b><small>/journal/{p.slug} · {p.category} · {new Date(p.updated_at).toLocaleDateString("en-IN")}</small>
              <div className="tags">{p.published ? <span className="pill new">published</span> : <span className="pill closed">draft</span>}</div></div>
            <div className="act">
              <Link className="adm-icon" to={`/admin/journal/${p.id}`} aria-label="Edit" data-testid={`edit-post-${p.slug}`}><Pencil size={16} /></Link>
              <button className="adm-icon danger" onClick={() => del(p)} aria-label="Delete" data-testid={`delete-post-${p.slug}`}><Trash2 size={16} /></button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
