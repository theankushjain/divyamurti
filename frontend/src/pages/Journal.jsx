import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchPosts, img } from "@/lib/api";
import { PostCard } from "@/components/site/Cards";
import { Reveal, ClipImg } from "@/components/site/Reveal";
import { Seo } from "@/components/site/Seo";

export default function Journal() {
  const { data: posts = [], isLoading } = useQuery({ queryKey: ["posts"], queryFn: fetchPosts });
  const [first, ...rest] = posts;
  return (
    <>
      <Seo title="Journal — Murti Buying Guides & Vastu Tips | Divya Murti" path="/journal"
        description="Guides on choosing murti sizes, Vastu placement, Makrana marble care and the craft behind hand-carved god idols for your home mandir." />
      <div className="wrap phead">
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link>/<span>Journal</span></nav>
        <Reveal as="h1"><span className="deva">ज्ञान पत्रिका</span>The Journal</Reveal>
      </div>
      <div className="wrap" style={{ paddingBottom: "7rem" }}>
        {first && (
          <Reveal>
            <Link className="feat" to={`/journal/${first.slug}`} data-testid="blog-featured">
              <ClipImg className="ph" src={img(first.cover)} alt={first.title} loading="lazy" />
              <div>
                <span className="eyebrow">Featured · {first.category}</span>
                <h2>{first.title}</h2>
                <p className="lede">{first.excerpt}</p>
                <span className="btn ghost" style={{ marginTop: "1.6rem" }}>Read article <span className="ar">→</span></span>
              </div>
            </Link>
          </Reveal>
        )}
        <div className="posts">{rest.map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>
        {!isLoading && posts.length === 0 && <p className="lede">New articles are on their way.</p>}
      </div>
    </>
  );
}
