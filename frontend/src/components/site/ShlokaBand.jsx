import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Reveal } from "./Reveal";

const LINES = [["सर्वे भवन्तु सुखिनः ।", "सर्वे सन्तु निरामयाः ।"], ["सर्वे भद्राणि पश्यन्तु ।", "मा कश्चिद् दुःखभाग्भवेत् ॥"]];
const WORDS = LINES.map((l) => l.map((h) => h.split(" ")));
const TOTAL = WORDS.flat(2).length;

export const Swastik = () => (
  <svg className="swastik" viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 14v72M14 50h72M50 14h36M86 50v36M50 86H14M14 50V14" fill="none" stroke="#C2361F" strokeWidth="8" strokeLinecap="square" />
    {[[32, 32], [68, 32], [68, 68], [32, 68]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5.5" fill="#B8892B" />)}
  </svg>
);

const Word = ({ children, progress, i }) => {
  const start = (i / TOTAL) * 0.8, end = start + 0.2;
  const color = useTransform(progress, [start, end], ["#9A8472", "#7A1F12"]);
  const glow = useTransform(progress, [start, end], ["0 0 0 rgba(217,164,65,0)", "0 0 22px rgba(217,164,65,.55)"]);
  return <motion.span style={{ color, textShadow: glow }}>{children} </motion.span>;
};

export const ShlokaBand = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "center 0.45"] });
  let n = 0;
  return (
    <section className="sband" ref={ref} aria-label="Shanti mantra" data-testid="shloka-band">
      <div className="wrap sband-in">
        <Swastik />
        <div>
          <Reveal as="span" className="eyebrow">Shanti Mantra</Reveal>
          <p className="sband-text" lang="sa">
            {WORDS.map((line, li) => (
              <span key={li} className="sband-line">{line.map((half, hi) => <span key={hi} className="sband-half">{half.map((w) => <Word key={n} i={n++} progress={scrollYProgress}>{w}</Word>)}</span>)}</span>
            ))}
          </p>
          <Reveal as="p" className="sband-en" delay={0.2}>May all be happy, may all be free from illness. May all see what is auspicious, may no one suffer.</Reveal>
        </div>
        <Swastik />
      </div>
    </section>
  );
};
