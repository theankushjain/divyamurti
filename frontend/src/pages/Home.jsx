import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchIdols, fetchPosts, img } from "@/lib/api";
import { Hero } from "@/components/site/Hero";
import { Reveal } from "@/components/site/Reveal";
import { IdolCard, PostCard } from "@/components/site/Cards";
import { Lotus } from "@/components/site/Icons";
import { Seo } from "@/components/site/Seo";
import { Craft } from "@/components/site/Craft";

const WORDS = ["Ganesha", "श्री गणेश", "Krishna", "राधे कृष्ण", "Lakshmi", "शिव", "Durga", "राम दरबार", "Hanuman", "सरस्वती"];

const Marquee = () => {
  const row = WORDS.map((w, i) => (/[\u0900-\u097F]/.test(w)
    ? <span key={i}><span className="deva">{w}</span><Lotus /></span>
    : <span key={i}>{w}<Lotus /></span>));
  return <div className="marquee" aria-hidden="true"><div className="track">{row}{row}</div></div>;
};

const Head = ({ eyebrow, hi, title, children, id }) => (
  <div className="shead">
    <Reveal><span className="eyebrow">{eyebrow}</span><h2 id={id}><span className="deva">{hi}</span>{title}</h2></Reveal>
    {children}
  </div>
);

const Bento = ({ idols }) => {
  const groups = [];
  idols.forEach((m) => { if (!groups.find((g) => g.deity === m.deity)) groups.push({ deity: m.deity, hi: m.hi, img: m.images?.[0], count: idols.filter((x) => x.deity === m.deity).length }); });
  const six = groups.slice(0, 6);
  if (six.length < 6) return <div className="grid3">{idols.slice(0, 6).map((m, i) => <IdolCard key={m.id} m={m} i={i} />)}</div>;
  return (
    <div className="bento">
      {six.map((g, i) => (
        <Reveal key={g.deity} delay={i * 0.06} className={`bx b${i + 1}`}>
          <Link to={`/murtis?deity=${encodeURIComponent(g.deity)}`} style={{ position: "absolute", inset: 0 }} data-testid={`bento-${g.deity.toLowerCase().replace(/\s+/g, "-")}`} aria-label={`${g.deity} idols`}>
            {g.img && <img src={img(g.img)} alt={`${g.deity} idols in Makrana marble`} loading="lazy" />}
          </Link>
          <div className="cap" style={{ pointerEvents: "none" }}>
            <div><span className="deva">{g.hi}</span><b>{g.deity}</b><span className="n">{g.count} {g.count === 1 ? "murti" : "murtis"}</span></div>
            <span className="go">↗</span>
          </div>
        </Reveal>
      ))}
    </div>
  );
};

export default function Home() {
  const { data: idols = [] } = useQuery({ queryKey: ["idols"], queryFn: fetchIdols });
  const { data: posts = [] } = useQuery({ queryKey: ["posts"], queryFn: fetchPosts });
  const featured = idols.filter((m) => m.featured).concat(idols.filter((m) => !m.featured)).slice(0, 3);

  return (
    <>
      <Seo title="Makrana Marble God Idols, Hand-carved | Divya Murti" path="/"
        description="Hand-carved Makrana marble idols of Ganesha, Krishna, Lakshmi, Shiva, Durga and Ram Darbar, made by Rajasthan artisans for homes and temples. Enquire today." />
      <Hero idol={featured[0]} />
      <Marquee />

      {idols.length > 0 && (
        <section className="pad" aria-labelledby="col-h"><div className="wrap">
          <Head eyebrow="Collections" hi="देव दर्शन" title="Find the deity your home is waiting for" id="col-h">
            <Reveal as="p" className="lede" delay={0.1}>Every murti is carved from a single block — no joints, no fillers. Browse by deity, then enquire for the size and finish you need.</Reveal>
          </Head>
          <Bento idols={idols} />
        </div></section>
      )}

      <div className="toran" />

      {featured.length > 0 && (
        <section className="pad" aria-labelledby="feat-h"><div className="wrap">
          <Head eyebrow="Featured murtis" hi="विशेष" title="Fresh from the karkhana" id="feat-h">
            <Reveal><Link to="/murtis" className="btn ghost" data-testid="featured-viewall-btn">View all murtis <span className="ar">→</span></Link></Reveal>
          </Head>
          <div className="grid3">{featured.map((m, i) => <IdolCard key={m.id} m={m} i={i} />)}</div>
        </div></section>
      )}

      <Craft />

      {posts.length > 0 && (
        <section className="pad" aria-labelledby="jr-h"><div className="wrap">
          <Head eyebrow="Journal" hi="ज्ञान" title="Guides for your mandir" id="jr-h">
            <Reveal><Link to="/journal" className="btn ghost" data-testid="home-journal-btn">Read the journal <span className="ar">→</span></Link></Reveal>
          </Head>
          <div className="posts">{posts.slice(0, 3).map((p, i) => <PostCard key={p.id} p={p} i={i} />)}</div>
        </div></section>
      )}

      <section className="band">
        <div className="rays" />
        <Reveal className="wrap">
          <span className="eyebrow">Custom commissions</span>
          <h2>Bring home a murti carved <em>only for you</em></h2>
          <p className="lede">Share the deity, size and finish you have in mind. Our artisans will reply with photographs, timelines and a quote.</p>
          <Link to="/about#contact" className="btn" data-testid="band-enquire-btn">Start an enquiry <span className="ar">→</span></Link>
        </Reveal>
      </section>
    </>
  );
}
