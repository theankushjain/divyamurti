import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { bell } from "@/lib/sound";
import { EASE } from "./Reveal";

const Line = ({ children, d, ready }) => (
  <span className="mask"><motion.span initial={{ y: "110%" }} animate={ready ? { y: "0%" } : { y: "110%" }} transition={{ duration: 1.2, ease: EASE, delay: d }}>{children}</motion.span></span>
);

const Mandala = () => {
  const paths = useMemo(() => {
    const out = [];
    [90, 130, 170].forEach((r) => {
      const n = (r / 5) | 0;
      for (let i = 0; i < n; i++) out.push(<g key={`${r}-${i}`} transform={`rotate(${(i * 360) / n})`}><path d={`M0 ${-r} q${r * 0.08} ${r * 0.12} 0 ${r * 0.22} q${-r * 0.08} ${-r * 0.1} 0 ${-r * 0.22}z`} fill="none" stroke="#B8892B" strokeWidth=".8" /></g>);
      out.push(<circle key={`c${r}`} r={r} fill="none" stroke="#D9B870" strokeWidth=".6" strokeDasharray="2 4" />);
    });
    return out;
  }, []);
  return <svg className="mandala" viewBox="-200 -200 400 400" aria-hidden="true">{paths}</svg>;
};

const LightRays = () => {
  const ref = useRef(null);
  const dust = useMemo(() => Array.from({ length: window.innerWidth < 640 ? 22 : 46 }, (_, i) => {
    const s = 2.5 + Math.random() * 4, d = 14 + Math.random() * 16;
    return <b key={i} style={{ right: `${Math.random() * 60}%`, top: `${Math.random() * 85}%` }}><i style={{ width: s, height: s, "--dx": `${(Math.random() * 2 - 1) * 60}px`, "--dy": `${-30 - Math.random() * 90}px`, animationDuration: `${d}s, ${2 + Math.random() * 3}s`, animationDelay: `${-Math.random() * d}s, ${-Math.random() * 3}s` }} /></b>;
  }), []);

  useEffect(() => {
    const box = ref.current, hero = box?.parentElement;
    if (!hero || !window.matchMedia("(pointer:fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const els = [...box.querySelectorAll("b")];
    const st = els.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    const R = 160;
    let m = null, raf = 0;
    const tick = () => {
      let moving = false;
      els.forEach((el, i) => {
        const s = st[i];
        if (m) {
          const dx = el.offsetLeft + s.x - m.x, dy = el.offsetTop + s.y - m.y, d = Math.hypot(dx, dy) || 1;
          if (d < R) { const f = (1 - d / R) * 1.4; s.vx += (dx / d) * f - (dy / d) * f * 0.7; s.vy += (dy / d) * f + (dx / d) * f * 0.7; }
        }
        s.vx = (s.vx - s.x * 0.01) * 0.93; s.vy = (s.vy - s.y * 0.01) * 0.93;
        s.x += s.vx; s.y += s.vy;
        if (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) + Math.abs(s.vy) > 0.05) moving = true;
        el.style.transform = `translate3d(${s.x}px,${s.y}px,0)`;
      });
      raf = m || moving ? requestAnimationFrame(tick) : 0;
    };
    const move = (e) => { const hb = hero.getBoundingClientRect(); m = { x: e.clientX - hb.left, y: e.clientY - hb.top }; if (!raf) raf = requestAnimationFrame(tick); };
    const leave = () => { m = null; };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => { hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, []);

  return <div className="lrays" ref={ref} aria-hidden="true"><span className="beam" /><span className="beam" /><span className="beam" />{dust}</div>;
};

const Ghanta = () => {
  const [k, setK] = useState(0);
  return (
    <button key={k} className={`ghanta${k ? " ring" : ""}`} onClick={() => { setK(k + 1); bell(523, 0.6); }} aria-label="Ring the temple bell" data-testid="hero-bell-btn">
      <span className="rope" />
      <svg viewBox="0 0 60 80" aria-hidden="true"><defs><linearGradient id="gg" x1="0" x2="1"><stop offset="0" stopColor="#8A6420" /><stop offset=".45" stopColor="#E7C877" /><stop offset="1" stopColor="#9C7226" /></linearGradient></defs><circle cx="30" cy="7" r="5" fill="none" stroke="#B8892B" strokeWidth="3" /><path d="M30 12c-12 0-16 12-16 26 0 10-4 16-9 20h50c-5-4-9-10-9-20 0-14-4-26-16-26z" fill="url(#gg)" /><rect x="3" y="57" width="54" height="5" rx="2.5" fill="#8A6420" /><circle cx="30" cy="70" r="5" fill="#7A1F12" /></svg>
      <small>Ring</small>
    </button>
  );
};

export const Hero = ({ idol }) => {
  const { ready } = useOutletContext();
  const hero = useRef(null), arch = useRef(null);
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 900], [0, -72]);
  const fine = typeof window !== "undefined" && window.matchMedia("(pointer:fine)").matches;
  const move = (e) => {
    if (!fine) return;
    const b = hero.current.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, yy = (e.clientY - b.top) / b.height;
    hero.current.style.setProperty("--mx", `${x * 100}%`); hero.current.style.setProperty("--my", `${yy * 100}%`);
    arch.current.style.transform = `rotateY(${(x - 0.5) * 10}deg) rotateX(${(0.5 - yy) * 8}deg)`;
  };
  const fade = (d) => ({ initial: { opacity: 0, y: 24 }, animate: ready ? { opacity: 1, y: 0 } : {}, transition: { duration: 0.9, ease: EASE, delay: d } });

  return (
    <div className="hero" ref={hero} onPointerMove={move} onPointerLeave={() => { if (arch.current) arch.current.style.transform = ""; }}>
      <LightRays />
      <div className="wrap">
        <div>
          <p className="shloka"><i /><Line ready={ready} d={0}>वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ</Line></p>
          <h1>
            <Line ready={ready} d={0.05}>Carved in</Line>
            <Line ready={ready} d={0.15}><em>Makrana</em> marble,</Line>
            <Line ready={ready} d={0.25}>awakened by</Line>
            <Line ready={ready} d={0.35}>devotion.</Line>
          </h1>
          <motion.p className="lede" {...fade(0.6)}>Hand-carved murtis of Ganesha, Krishna, Lakshmi, Shiva and Durga — shaped by Rajasthan's artisan families from the same luminous marble that built the Taj Mahal.</motion.p>
          <motion.div className="acts" {...fade(0.7)}>
            <Link to="/murtis" className="btn" data-testid="hero-explore-btn">Explore the collection <span className="ar">→</span></Link>
            <Link to={idol ? `/murtis/${idol.slug}` : "/about#contact"} className="btn ghost" data-testid="hero-enquire-btn">Enquire for a murti</Link>
          </motion.div>
          <motion.div className="meta" {...fade(0.8)}>
            <div><b>100%</b><span>Makrana marble</span></div>
            <div><b>6 in–6 ft</b><span>Home & temple sizes</span></div>
            <div><b>By hand</b><span>Rajasthan artisans</span></div>
          </motion.div>
        </div>
        <motion.div className="shrine" initial={{ opacity: 0, scale: 0.96 }} animate={ready ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 1.2, ease: EASE, delay: 0.3 }}>
          <Mandala />
          <Ghanta />
          <div className="arch" ref={arch}><motion.img style={{ y }} src="/preview/ganesha.webp" alt="Hand-carved white Makrana marble Ganesha idol seated on a lotus throne with gold leaf detailing" fetchpriority="high" /></div>
          <div className="tag t1"><span className="flame" />Now carving<b>Siddhivinayak, 24 in</b></div>
          <div className="tag t2"><span className="deva">श्री गणेश</span><br />Gold-leaf finish</div>
        </motion.div>
      </div>
      <div className="scrollcue"><i />Scroll</div>
    </div>
  );
};
