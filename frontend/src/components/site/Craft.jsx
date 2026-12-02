import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "./Reveal";

const STEPS = [
  ["Shila selection", "शिला चयन", "Flawless white blocks hand-picked from the Makrana quarries."],
  ["Hand carving", "नक्काशी", "Proportions follow the Shilpa Shastra, refined chisel by chisel."],
  ["Finishing", "श्रृंगार", "Polished by hand; gold leaf and natural colours on request."],
  ["Safe delivery", "आगमन", "Crated and packed with care for your home or temple, ready for pran-pratishtha."],
];

export const Craft = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [30, -110]);
  return (
    <section className="craft pad" id="craft" aria-labelledby="craft-h">
      <div className="wrap">
        <Reveal className="pic">
          <div ref={ref} style={{ position: "absolute", inset: 0 }}>
            <motion.img style={{ y }} src="/preview/artisan.webp" alt="Artisan hands carving Makrana marble with a chisel in a Rajasthan workshop" loading="lazy" />
          </div>
          <svg className="stamp" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="c" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" /></defs><circle cx="60" cy="60" r="58" fill="#F4EDE1" /><text fontSize="11" letterSpacing="3.2" fill="#7A1F12" fontFamily="Hanken Grotesk"><textPath href="#c">HAND CARVED · MAKRANA · RAJASTHAN ·</textPath></text><path d="M60 42c4 7 4 14 0 20c-4-6-4-13 0-20z" fill="#D9661F" /><circle cx="60" cy="72" r="3" fill="#C2361F" /></svg>
        </Reveal>
        <div>
          <Reveal><span className="eyebrow">The craft</span><h2 id="craft-h" style={{ marginTop: "1rem" }}>From mountain <em>shila</em> to sacred murti</h2></Reveal>
          <Reveal as="p" className="lede" delay={0.1} style={{ marginTop: "1.4rem" }}>Makrana marble is dense, non-porous and grows more luminous with age. Our artisans spend weeks — sometimes months — bringing out a single deity.</Reveal>
          <ol className="steps">
            {STEPS.map(([t, hi, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.08}><div><b>{t} <span className="deva">{hi}</span></b><span>{d}</span></div></Reveal>
            ))}
          </ol>
          <Reveal as="p" className="quote">"The stone already holds the deity. We only remove what hides it."</Reveal>
        </div>
      </div>
    </section>
  );
};
