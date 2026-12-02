import { motion } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1];

export const Reveal = ({ as = "div", delay = 0, y = 28, children, ...p }) => {
  const C = motion[as];
  return (
    <C initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.9, ease: EASE, delay }} {...p}>
      {children}
    </C>
  );
};

export const ClipImg = ({ className = "", ...p }) => (
  <motion.div className={className} initial={{ clipPath: "inset(10% 10% 10% 10%)" }} whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 1.3, ease: [0.7, 0, 0.2, 1] }}>
    <img alt="" {...p} />
  </motion.div>
);
