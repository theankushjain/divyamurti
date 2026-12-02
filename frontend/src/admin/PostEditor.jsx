import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, apiError } from "@/lib/api";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "./ImageUploader";
import { RichEditor } from "./RichEditor";

const EMPTY = { title: "", slug: "", category: "Guide", excerpt: "", content: "", cover: "", meta_title: "", meta_description: "", read_time: "", published: true };
const F = ({ label, children, hint, block }) => { const C = block ? "div" : "label"; return <C className="adm-f"><span>{label}</span>{children}{hint && <small>{hint}</small>}</C>; };
const count = (s, max) => <em className={s.length > max ? "over" : ""}>{s.length}/{max}</em>;

export default function PostEditor() {
  const { id } = useParams();
  const isNew = id === "new";
  const nav = useNavigate();
  const qc = useQueryClient();
  const [p, setP] = useState(EMPTY);
  const [loaded, setLoaded] = useState(isNew);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setP({ ...p, [k]: e.target.value });

  useEffect(() => {
    if (isNew) return;
    api.get(`/admin/posts/${id}`).then((r) => { setP({ ...EMPTY, ...r.data }); setLoaded(true); }).catch((e) => toast.error(apiError(e)));
  }, [id, isNew]);

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const { id: _id, created_at, updated_at, ...body } = p;
    const words = p.content.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    body.read_time = body.read_time || `${Math.max(1, Math.round(words / 200))} min read`;
    try {
      const { data } = isNew ? await api.post("/admin/posts", body) : await api.put(`/admin/posts/${id}`, body);
      ["adm-posts", "posts", "adm-stats"].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      toast.success("Article saved");
      if (isNew) nav(`/admin/journal/${data.id}`, { replace: true }); else setP({ ...EMPTY, ...data });
    } catch (x) { toast.error(apiError(x)); }
    setBusy(false);
  };

  if (!loaded) return <div className="adm-loading">Loading…</div>;
  const gTitle = p.meta_title || `${p.title || "Article title"} | Divya Murti Journal`;
  const gDesc = p.meta_description || p.excerpt || "Your article summary appears here in Google results.";

  return (
    <form onSubmit={save} className="adm-editor" data-testid="post-form">
      <div className="adm-head">
        <div><Link className="link" to="/admin/journal">← Journal</Link><h1>{isNew ? "Write article" : "Edit article"}</h1></div>
        <div style={{ display: "flex", gap: ".8rem", alignItems: "center" }}>
          {!isNew && p.published && <a className="btn ghost" href={`/journal/${p.slug}`} target="_blank" rel="noreferrer" data-testid="view-post-btn">View live</a>}
          <button className="btn" disabled={busy} data-testid="post-save-btn">{busy ? "Saving…" : "Save article"}</button>
        </div>
      </div>
      <div className="adm-editor-grid">
        <div className="adm-form">
          <input className="adm-title" value={p.title} onChange={set("title")} placeholder="Article title" required data-testid="post-title-input" />
          <F label="Summary (shown on cards)"><textarea rows={2} value={p.excerpt} onChange={set("excerpt")} data-testid="post-excerpt-input" /></F>
          <F block label="Article"><RichEditor value={p.content} onChange={(content) => setP((s) => ({ ...s, content }))} /></F>
        </div>
        <aside className="adm-form adm-aside">
          <label className="adm-switches"><Switch checked={p.published} onCheckedChange={(v) => setP({ ...p, published: v })} data-testid="post-published-switch" />{p.published ? "Published" : "Draft (hidden)"}</label>
          <F block label="Cover image"><ImageUploader multiple={false} value={p.cover ? [p.cover] : []} onChange={(v) => setP({ ...p, cover: v[0] || "" })} testid="post-cover" /></F>
          <F label="Category"><input value={p.category} onChange={set("category")} list="cats" data-testid="post-category-input" /></F>
          <datalist id="cats">{["Buying guide", "Vastu", "Material", "Festivals", "Care", "Craft"].map((c) => <option key={c} value={c} />)}</datalist>
          <F label="URL slug" hint="Leave blank to create from the title"><input value={p.slug} onChange={set("slug")} data-testid="post-slug-input" /></F>
          <div className="adm-seo">
            <b>Google search preview</b>
            <div className="g"><small>divyamurti.com › journal › {p.slug || "your-article"}</small><strong>{gTitle}</strong><p>{gDesc}</p></div>
            <F label={<>SEO title {count(p.meta_title, 60)}</>}><input value={p.meta_title} onChange={set("meta_title")} placeholder={gTitle} data-testid="post-meta-title-input" /></F>
            <F label={<>Meta description {count(p.meta_description, 160)}</>}><textarea rows={3} value={p.meta_description} onChange={set("meta_description")} data-testid="post-meta-desc-input" /></F>
          </div>
        </aside>
      </div>
    </form>
  );
}
