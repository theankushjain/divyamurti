import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchPost, img } from "@/lib/api";
import { Reveal } from "@/components/site/Reveal";
import { Seo } from "@/components/site/Seo";
import NotFound from "./NotFound";

export default function Article() {
  const { slug } = useParams();
  const { data: p, isLoading, isError } = useQuery({ queryKey: ["post", slug], queryFn: () => fetchPost(slug), retry: false });

  const { html, toc } = useMemo(() => {
    const toc = [];
    const html = (p?.content || "").replace(/<h2>(.*?)<\/h2>/g, (_, t) => { toc.push(t.replace(/<[^>]+>/g, "")); return `<h2 id="s-${toc.length}">${t}</h2>`; });
    return { html, toc };
  }, [p]);

  if (isError) return <NotFound />;
  if (isLoading || !p) return <div className="wrap phead" style={{ minHeight: "80vh" }} />;
  const cover = img(p.cover);

  return (
    <>
      <Seo title={p.meta_title || `${p.title} | Divya Murti Journal`} description={p.meta_description || p.excerpt} path={`/journal/${p.slug}`} image={cover} type="article"
        jsonLd={{ "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.meta_description || p.excerpt, datePublished: p.created_at, dateModified: p.updated_at, author: { "@type": "Organization", name: "Divya Murti" }, publisher: { "@type": "Organization", name: "Divya Murti" }, mainEntityOfPage: `https://divyamurti.com/journal/${p.slug}` }} />
      <div className="wrap phead">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link>/<Link to="/journal">Journal</Link>/<span>{p.category}</span></nav>
        <Reveal as="span" className="eyebrow">{[p.category, p.read_time].filter(Boolean).join(" · ")}</Reveal>
        <Reveal as="h1" delay={0.05} style={{ maxWidth: "20ch", marginTop: "1rem", fontSize: "clamp(2.4rem,5vw,4.6rem)" }} data-testid="article-title">{p.title}</Reveal>
      </div>
      <div className="wrap article">
        <aside className="toc">
          {toc.length > 0 && <><b>In this guide</b><ol>{toc.map((t, i) => <li key={i}><a className="link" href={`#s-${i + 1}`} onClick={(e) => { e.preventDefault(); window.__lenis?.scrollTo(`#s-${i + 1}`, { offset: -100 }); }}>{t}</a></li>)}</ol></>}
        </aside>
        <article className="prose">
          {cover && <Reveal className="cover"><img src={cover} alt={p.title} /></Reveal>}
          <Reveal><div dangerouslySetInnerHTML={{ __html: html }} data-testid="article-content" /></Reveal>
          <div style={{ marginTop: "3rem" }}><Link to="/murtis" className="btn" data-testid="article-cta-btn">Browse murtis <span className="ar">→</span></Link></div>
        </article>
      </div>
    </>
  );
}
