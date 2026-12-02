import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Download, Trash2 } from "lucide-react";
import { api, apiError } from "@/lib/api";

const TABS = [["", "All"], ["new", "New"], ["contacted", "Contacted"], ["closed", "Closed"]];

const toCsv = (rows) => {
  const cols = ["created_at", "name", "phone", "email", "city", "idol_name", "size", "message", "status", "notes"];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\n");
};

export default function AdminEnquiries() {
  const [status, setStatus] = useState("");
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({ queryKey: ["adm-enq", status], queryFn: () => api.get("/admin/enquiries", { params: status ? { status } : {} }).then((r) => (Array.isArray(r.data) ? r.data : [])) });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["adm-enq"] }); qc.invalidateQueries({ queryKey: ["adm-stats"] }); };

  const patch = async (id, body) => { try { await api.patch(`/admin/enquiries/${id}`, body); refresh(); toast.success("Enquiry updated"); } catch (e) { toast.error(apiError(e)); } };
  const del = async (id) => { if (!window.confirm("Delete this enquiry permanently?")) return; try { await api.delete(`/admin/enquiries/${id}`); refresh(); toast.success("Enquiry deleted"); } catch (e) { toast.error(apiError(e)); } };
  const exportCsv = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" })); a.download = `divyamurti-enquiries-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); };

  return (
    <>
      <div className="adm-head">
        <div><span className="eyebrow">Inbox</span><h1>Enquiries</h1></div>
        <button className="btn ghost" onClick={exportCsv} disabled={!rows.length} data-testid="export-csv-btn"><Download size={16} />Export CSV</button>
      </div>
      <div className="chips" style={{ marginBottom: "1.5rem" }}>
        {TABS.map(([v, l]) => <button key={l} className={`chip${status === v ? " on" : ""}`} onClick={() => setStatus(v)} data-testid={`enq-filter-${l.toLowerCase()}`}>{l}</button>)}
      </div>
      {!isLoading && rows.length === 0 && <p className="adm-empty" data-testid="enq-empty">No enquiries here yet.</p>}
      <div className="adm-enqs">
        {rows.map((e) => (
          <article key={e.id} className="adm-enq" data-testid={`enquiry-${e.id}`}>
            <header>
              <div><b>{e.name}</b><small>{new Date(e.created_at).toLocaleString("en-IN")}{e.source ? ` · via ${e.source}` : ""}</small></div>
              <select value={e.status} onChange={(x) => patch(e.id, { status: x.target.value })} className={`pill ${e.status}`} data-testid={`enq-status-${e.id}`}>
                <option value="new">new</option><option value="contacted">contacted</option><option value="closed">closed</option>
              </select>
            </header>
            <dl>
              <div><dt>Phone</dt><dd><a className="link" href={`tel:${e.phone}`}>{e.phone}</a></dd></div>
              {e.email && <div><dt>Email</dt><dd><a className="link" href={`mailto:${e.email}`}>{e.email}</a></dd></div>}
              <div><dt>Murti</dt><dd>{e.idol_name || "General enquiry"}</dd></div>
              {e.size && <div><dt>Size</dt><dd>{e.size}</dd></div>}
              {e.city && <div><dt>City</dt><dd>{e.city}</dd></div>}
            </dl>
            {e.message && <p className="msg">{e.message}</p>}
            <footer>
              <input defaultValue={e.notes} placeholder="Private note (press Enter to save)" onKeyDown={(x) => { if (x.key === "Enter") patch(e.id, { notes: x.target.value }); }} data-testid={`enq-note-${e.id}`} />
              <button className="adm-icon danger" onClick={() => del(e.id)} aria-label="Delete enquiry" data-testid={`enq-delete-${e.id}`}><Trash2 size={16} /></button>
            </footer>
          </article>
        ))}
      </div>
    </>
  );
}
