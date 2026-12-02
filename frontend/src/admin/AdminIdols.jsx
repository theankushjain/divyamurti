import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api, apiError, img } from "@/lib/api";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { ImageUploader } from "./ImageUploader";

const EMPTY = { name: "", hi: "", deity: "", description: "", sizes: [], size: "", finish: "", weight: "", lead_time: "", images: [], featured: false, published: true, slug: "" };

const F = ({ label, children, hint, block }) => { const C = block ? "div" : "label"; return <C className="adm-f"><span>{label}</span>{children}{hint && <small>{hint}</small>}</C>; };

const IdolForm = ({ initial, onDone }) => {
  const [m, setM] = useState({ ...EMPTY, ...initial, sizesText: (initial?.sizes || []).join(", ") });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setM({ ...m, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    const { id, sizesText, created_at, updated_at, ...rest } = m;
    const body = { ...rest, sizes: sizesText.split(",").map((s) => s.trim()).filter(Boolean) };
    try { initial?.id ? await api.put(`/admin/idols/${initial.id}`, body) : await api.post("/admin/idols", body); toast.success("Murti saved"); onDone(); }
    catch (x) { toast.error(apiError(x)); }
    setBusy(false);
  };

  return (
    <form onSubmit={save} className="adm-form" data-testid="idol-form">
      <F block label="Images (first one is the cover)"><ImageUploader value={m.images} onChange={(images) => setM({ ...m, images })} testid="idol-image" /></F>
      <div className="adm-2">
        <F label="Name *"><input value={m.name} onChange={set("name")} required placeholder="Siddhivinayak Ganesha" data-testid="idol-name-input" /></F>
        <F label="Name in Hindi"><input value={m.hi} onChange={set("hi")} placeholder="श्री गणेश" data-testid="idol-hi-input" /></F>
      </div>
      <div className="adm-2">
        <F label="Deity *" hint="Used for collection filters"><input value={m.deity} onChange={set("deity")} required list="deities" placeholder="Ganesha" data-testid="idol-deity-input" /></F>
        <F label="URL slug" hint="Leave blank to create from the name"><input value={m.slug} onChange={set("slug")} placeholder="siddhivinayak-ganesha" data-testid="idol-slug-input" /></F>
      </div>
      <datalist id="deities">{["Ganesha", "Krishna", "Radha Krishna", "Lakshmi", "Shiva", "Durga", "Ram Darbar", "Hanuman", "Saraswati", "Sai Baba"].map((d) => <option key={d} value={d} />)}</datalist>
      <F label="Description"><textarea rows={4} value={m.description} onChange={set("description")} data-testid="idol-description-input" /></F>
      <div className="adm-2">
        <F label="Available sizes" hint="Comma separated, e.g. 12 in, 18 in, 24 in"><input value={m.sizesText} onChange={set("sizesText")} data-testid="idol-sizes-input" /></F>
        <F label="Size shown in photos"><input value={m.size} onChange={set("size")} placeholder="24 in" data-testid="idol-size-input" /></F>
      </div>
      <div className="adm-3">
        <F label="Finish"><input value={m.finish} onChange={set("finish")} placeholder="Gold leaf detailing" data-testid="idol-finish-input" /></F>
        <F label="Approx. weight"><input value={m.weight} onChange={set("weight")} placeholder="~38 kg" data-testid="idol-weight-input" /></F>
        <F label="Lead time"><input value={m.lead_time} onChange={set("lead_time")} placeholder="4–6 weeks" data-testid="idol-lead-input" /></F>
      </div>
      <div className="adm-switches">
        <label><Switch checked={m.published} onCheckedChange={(v) => setM({ ...m, published: v })} data-testid="idol-published-switch" />Visible on website</label>
        <label><Switch checked={m.featured} onCheckedChange={(v) => setM({ ...m, featured: v })} data-testid="idol-featured-switch" />Featured on home page</label>
      </div>
      <button className="btn" disabled={busy} data-testid="idol-save-btn">{busy ? "Saving…" : "Save murti"} <span className="ar">→</span></button>
    </form>
  );
};

export default function AdminIdols() {
  const qc = useQueryClient();
  const [edit, setEdit] = useState(null);
  const { data: rows = [], isLoading } = useQuery({ queryKey: ["adm-idols"], queryFn: () => api.get("/admin/idols").then((r) => (Array.isArray(r.data) ? r.data : [])) });
  const refresh = () => { ["adm-idols", "idols", "adm-stats"].forEach((k) => qc.invalidateQueries({ queryKey: [k] })); };
  const del = async (m) => { if (!window.confirm(`Delete "${m.name}"? This cannot be undone.`)) return; try { await api.delete(`/admin/idols/${m.id}`); refresh(); toast.success("Murti deleted"); } catch (e) { toast.error(apiError(e)); } };

  return (
    <>
      <div className="adm-head">
        <div><span className="eyebrow">Catalogue</span><h1>Murtis</h1></div>
        <button className="btn" onClick={() => setEdit({})} data-testid="add-idol-btn"><Plus size={16} />Add murti</button>
      </div>
      {!isLoading && rows.length === 0 && <p className="adm-empty">No murtis yet — add your first one.</p>}
      <div className="adm-grid">
        {rows.map((m) => (
          <article key={m.id} className="adm-idol" data-testid={`admin-idol-${m.slug}`}>
            <div className="ph">{m.images?.[0] && <img src={img(m.images[0])} alt="" />}</div>
            <div className="bd">
              <b>{m.name}</b><small>{m.deity}{m.size ? ` · ${m.size}` : ""}</small>
              <div className="tags">{!m.published && <span className="pill closed">hidden</span>}{m.featured && <span className="pill new">featured</span>}<span className="pill">{m.images?.length || 0} {m.images?.length === 1 ? "photo" : "photos"}</span></div>
            </div>
            <div className="act">
              <button className="adm-icon" onClick={() => setEdit(m)} aria-label="Edit" data-testid={`edit-idol-${m.slug}`}><Pencil size={16} /></button>
              <button className="adm-icon danger" onClick={() => del(m)} aria-label="Delete" data-testid={`delete-idol-${m.slug}`}><Trash2 size={16} /></button>
            </div>
          </article>
        ))}
      </div>
      <Sheet open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <SheetContent className="adm-sheet" data-lenis-prevent>
          <SheetHeader><SheetTitle className="adm-sheet-t">{edit?.id ? "Edit murti" : "Add a murti"}</SheetTitle></SheetHeader>
          {edit && <IdolForm initial={edit} onDone={() => { setEdit(null); refresh(); }} />}
        </SheetContent>
      </Sheet>
    </>
  );
}
