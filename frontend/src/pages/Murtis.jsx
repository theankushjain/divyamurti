import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchIdols } from "@/lib/api";
import { IdolCard } from "@/components/site/Cards";
import { Reveal } from "@/components/site/Reveal";
import { Seo } from "@/components/site/Seo";

export default function Murtis() {
  const { data: idols = [], isLoading } = useQuery({ queryKey: ["idols"], queryFn: fetchIdols });
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const deity = params.get("deity") || "All";
  const deities = useMemo(() => ["All", ...new Set(idols.map((m) => m.deity))], [idols]);
  const shown = idols.filter((m) => (deity === "All" || m.deity === deity) && `${m.name} ${m.deity} ${m.finish}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <Seo title={deity === "All" ? "Makrana Marble God Idols — Murti Collection | Divya Murti" : `${deity} Idols in Makrana Marble | Divya Murti`}
        path={deity === "All" ? "/murtis" : `/murtis?deity=${encodeURIComponent(deity)}`}
        description="Browse hand-carved Makrana marble murtis of Ganesha, Krishna, Lakshmi, Shiva, Durga and Ram Darbar for home mandirs and temples. Price on enquiry." />
      <div className="wrap phead">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link>/<span>Murtis</span></nav>
        <Reveal as="h1"><span className="deva">मूर्ति संग्रह</span>The Murti Collection</Reveal>
        <Reveal as="p" className="lede" delay={0.1} style={{ marginTop: "1.2rem" }}>Hand-carved Makrana marble god idols for home mandirs and temples. Prices vary by size and finish — tap any murti to enquire.</Reveal>
      </div>
      <div className="wrap">
        <div className="filters">
          <div className="chips">
            {deities.map((d) => (
              <button key={d} className={`chip${d === deity ? " on" : ""}`} onClick={() => setParams(d === "All" ? {} : { deity: d })} data-testid={`filter-chip-${d.toLowerCase().replace(/\s+/g, "-")}`}>{d}</button>
            ))}
          </div>
          <label className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search murtis" aria-label="Search murtis" data-testid="catalogue-search-input" />
          </label>
        </div>
        <div className="grid3" style={{ paddingBottom: "7rem" }} data-testid="catalogue-grid">
          {shown.map((m, i) => <IdolCard key={m.id} m={m} i={i} />)}
          {!isLoading && shown.length === 0 && <p className="lede" data-testid="catalogue-empty">No murtis match this search yet. <Link className="link" to="/about#contact">Ask us for a custom piece →</Link></p>}
        </div>
      </div>
    </>
  );
}
