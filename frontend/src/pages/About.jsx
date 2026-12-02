import { Link } from "react-router-dom";
import { Reveal } from "@/components/site/Reveal";
import { Seo } from "@/components/site/Seo";
import { EnquiryForm } from "@/components/site/EnquiryForm";

const VALS = [["शुद्ध", "Pure Makrana", "Genuine Makrana marble — never cultured stone or resin."], ["शास्त्र", "True to Shastra", "Iconography and proportions guided by traditional Shilpa Shastra."], ["सेवा", "Care to doorstep", "Wooden crating and careful packing for every murti."]];

export default function About() {
  return (
    <>
      <Seo title="About Divya Murti — Makrana Marble Artisans | Contact" path="/about"
        description="Divya Murti brings hand-carved Makrana marble god idols from Rajasthan's artisan families to devotees. Contact us for murtis, custom sizes and temple commissions." />
      <div className="wrap phead"><nav className="crumbs" aria-label="Breadcrumb"><Link to="/">Home</Link>/<span>About & Contact</span></nav></div>
      <div className="wrap" style={{ paddingBottom: "7rem" }}>
        <div className="about">
          <div>
            <Reveal as="h1" style={{ fontSize: "clamp(2.6rem,6vw,5.4rem)" }}><span className="deva" style={{ fontSize: ".4em", display: "block", marginBottom: ".6rem" }}>हमारी कथा</span>A family of <em>shilpis</em> from Rajasthan</Reveal>
            <Reveal as="p" className="lede" delay={0.1} style={{ marginTop: "1.6rem" }}>Divya Murti brings the work of Makrana's artisan families directly to devotees across India and abroad. <span className="ph-note">[Your founding story — who started it, when, and how many artisans you work with]</span></Reveal>
            <Reveal as="p" className="lede" delay={0.2} style={{ marginTop: "1rem" }}>No middlemen, no machine-cast resin — only real marble, carved by hand, packed with care.</Reveal>
          </div>
          <Reveal className="pic"><img src="/preview/shiva.webp" alt="Makrana marble Shiva idol in meditation" loading="lazy" /></Reveal>
        </div>
        <div className="vals">
          {VALS.map(([hi, t, d], i) => <Reveal key={t} className="val" delay={i * 0.08}><span className="deva">{hi}</span><h3>{t}</h3><p>{d}</p></Reveal>)}
        </div>
        <Reveal className="contact" id="contact">
          <div>
            <span className="eyebrow">Contact</span>
            <h2 style={{ marginTop: "1rem", fontSize: "clamp(2rem,3.6vw,3rem)" }}>Speak with our <em>karigars</em></h2>
            <dl>
              <div><dt>Workshop</dt><dd><span className="ph-note">[Workshop address, Makrana, Rajasthan]</span></dd></div>
              <div><dt>Phone</dt><dd><span className="ph-note">[+91 XXXXX XXXXX]</span></dd></div>
              <div><dt>Email</dt><dd><span className="ph-note">[Your email address]</span></dd></div>
              <div><dt>Hours</dt><dd><span className="ph-note">[Opening hours]</span></dd></div>
            </dl>
          </div>
          <EnquiryForm k="contact" />
        </Reveal>
      </div>
    </>
  );
}
