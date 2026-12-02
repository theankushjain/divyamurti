import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchIdol, img } from "@/lib/api";
import { Reveal } from "@/components/site/Reveal";
import { Seo } from "@/components/site/Seo";
import { EnquiryDrawer } from "@/components/site/EnquiryDrawer";
import NotFound from "./NotFound";

const Icon = ({ d }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d={d} /></svg>;

export default function MurtiDetail() {
  const { slug } = useParams();
  const { data: m, isLoading, isError } = useQuery({ queryKey: ["idol", slug], queryFn: () => fetchIdol(slug), retry: false });
  const [active, setActive] = useState(0);
  const [size, setSize] = useState("");
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => { setActive(0); setSize(m?.size || m?.sizes?.[0] || ""); }, [m]);

  if (isError) return <NotFound />;
  if (isLoading || !m) return <div className="wrap detail" style={{ minHeight: "80vh" }} />;
  const images = Array.isArray(m.images) ? m.images : [];
  const specs = [["Material", "Makrana marble"], ["Height shown", m.size], ["Approx. weight", m.weight], ["Finish", m.finish], ["Lead time", m.lead_time], ["Origin", "Rajasthan, India"]].filter(([, v]) => v);

  return (
    <>
      <Seo title={`${m.name} — Makrana Marble ${m.deity} Idol | Divya Murti`} path={`/murtis/${m.slug}`} image={img(images[0])} type="product"
        description={(m.description || `Hand-carved ${m.deity} idol in white Makrana marble.`).slice(0, 158)}
        jsonLd={[
          { "@context": "https://schema.org", "@type": "Product", name: m.name, description: m.description, image: images.map((u) => (u.startsWith("/api/") ? img(u) : `https://divyamurti.com${u}`)), material: "Makrana marble", brand: { "@type": "Brand", name: "Divya Murti" }, category: `${m.deity} idol` },
          { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", "/"], ["Murtis", "/murtis"], [m.name, `/murtis/${m.slug}`]].map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: `https://divyamurti.com${u}` })) },
        ]} />
      <div className="wrap detail">
        <Reveal className="gal">
          <div className="main">{images[active] && <img key={active} src={img(images[active])} alt={`${m.name} hand-carved Makrana marble idol`} style={{ animation: "viewIn .5s var(--ease)" }} />}</div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((u, i) => <button key={u + i} className={i === active ? "on" : ""} onClick={() => setActive(i)} aria-label={`View image ${i + 1}`} data-testid={`gallery-thumb-${i}`}><img src={img(u)} alt="" /></button>)}
            </div>
          )}
        </Reveal>
        <div className="dinfo">
          <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link>/<Link to="/murtis">Murtis</Link>/<span>{m.deity}</span></nav>
          {m.hi && <Reveal as="span" className="deva big">{m.hi}</Reveal>}
          <Reveal as="h1" delay={0.05}>{m.name}</Reveal>
          <Reveal as="p" className="lede" delay={0.1}>{m.description}</Reveal>
          <Reveal className="price" delay={0.15}><b>Price on enquiry</b><small>Depends on size & finish</small></Reveal>
          <Reveal delay={0.2}>
            {m.sizes?.length > 0 && <><span className="eyebrow">Available sizes</span>
              <div className="sizes">{m.sizes.map((s) => <button key={s} className={`chip${s === size ? " on" : ""}`} onClick={() => setSize(s)} data-testid={`size-chip-${s.replace(/\s+/g, "")}`}>{s}</button>)}</div></>}
            <button className="btn" onClick={() => setOpen(true)} data-testid="detail-enquire-btn">Enquire for this murti <span className="ar">→</span></button>
            <div className="assure">
              <span><Icon d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />Authentic Makrana</span>
              <span><Icon d="M3 7h13v10H3zM16 10h4l1 3v4h-5" />Carefully crated</span>
              <span><Icon d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />Made to order</span>
            </div>
          </Reveal>
          <Reveal as="dl" className="specs" delay={0.25}>{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</Reveal>
        </div>
      </div>
      <EnquiryDrawer open={open} onClose={close} idol={m} size={size} />
    </>
  );
}
