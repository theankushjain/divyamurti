import { Link } from "react-router-dom";
import { img } from "@/lib/api";
import { Reveal } from "./Reveal";

export const IdolCard = ({ m, i = 0 }) => (
  <Reveal delay={(i % 3) * 0.08}>
    <Link className="card" to={`/murtis/${m.slug}`} data-testid={`idol-card-${m.slug}`}>
      <div className="fr">
        {m.images?.[0] && <img src={img(m.images[0])} alt={`${m.name} — hand-carved Makrana marble ${m.deity} idol`} loading="lazy" />}
        {(m.size || m.finish) && <span className="badge">{[m.size, m.finish].filter(Boolean).join(" · ")}</span>}
        <span className="q">Enquire →</span>
      </div>
      <div className="info">
        <div><h3>{m.name}</h3><p>Makrana marble · Price on enquiry</p></div>
        {m.hi && <span className="deva">{m.hi}</span>}
      </div>
    </Link>
  </Reveal>
);

export const PostCard = ({ p, i = 0 }) => (
  <Reveal delay={i * 0.08}>
    <Link className="post" to={`/journal/${p.slug}`} data-testid={`blog-card-${p.slug}`}>
      <div className="ph">{p.cover && <img src={img(p.cover)} alt={p.title} loading="lazy" />}</div>
      <div className="m">{[p.category, p.read_time].filter(Boolean).join(" · ")}</div>
      <h3>{p.title}</h3>
      <p>{p.excerpt}</p>
    </Link>
  </Reveal>
);
