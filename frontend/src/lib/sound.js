import { useEffect, useState } from "react";

const MUSIC = "https://customer-assets-cm19k8pv.emergentagent.net/job_marble-deities-1--4om97wq2/artifacts/25a34672818ed537_maksymmalko-spiritual-healing-music-304093.mp3";
const A = { ctx: null, on: false, vol: 0.18, subs: new Set(), tick: null };
const emit = () => A.subs.forEach((f) => f());

function ac() {
  if (A.ctx) return A.ctx;
  const c = (A.ctx = new (window.AudioContext || window.webkitAudioContext)());
  const len = c.sampleRate * 3.8, b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
  const rev = c.createConvolver(); rev.buffer = b;
  const wet = c.createGain(); wet.gain.value = 0.5; rev.connect(wet); wet.connect(c.destination);
  A.fx = c.createGain(); A.fx.gain.value = 0.9; A.fx.connect(c.destination); A.fx.connect(rev);
  return c;
}

export function bell(f = 523, v = 0.5) {
  const c = ac(); c.resume();
  const t = c.currentTime + 0.01;
  [[1, 1, 5], [1.004, 0.6, 5], [2, 0.55, 3.6], [2.76, 0.4, 2.8], [5.4, 0.22, 1.6], [8.93, 0.1, 0.9], [0.5, 0.35, 6]].forEach(([r, g, d]) => {
    const o = c.createOscillator(), e = c.createGain();
    o.frequency.value = f * r;
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * v * 0.35, t + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(e); e.connect(A.fx); o.start(t); o.stop(t + d + 0.1);
  });
}

export function setSound(on) {
  const c = ac(); c.resume(); A.on = on;
  if (!A.bgm) {
    A.bgm = new Audio(MUSIC); A.bgm.crossOrigin = "anonymous"; A.bgm.loop = true; A.bgm.preload = "none";
    const s = c.createMediaElementSource(A.bgm); A.mg = c.createGain(); A.mg.gain.value = 0.0001; s.connect(A.mg); A.mg.connect(c.destination);
  }
  const t = c.currentTime;
  A.mg.gain.cancelScheduledValues(t); A.mg.gain.setTargetAtTime(on ? A.vol : 0.0001, t, on ? 1.4 : 0.25);
  if (on) {
    A.bgm.play().catch(() => {});
    if (!A.tick) A.tick = setInterval(() => Math.random() < 0.3 && bell(700 + Math.random() * 250, 0.07), 7000);
  } else {
    clearInterval(A.tick); A.tick = null;
    setTimeout(() => !A.on && A.bgm.pause(), 1000);
  }
  emit();
}

export function setVolume(v) {
  A.vol = v;
  if (!A.on) setSound(true);
  else A.mg.gain.setTargetAtTime(v, A.ctx.currentTime, 0.08);
  emit();
}

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (!A.ctx) return;
    if (document.hidden) A.ctx.suspend(); else if (A.on) A.ctx.resume();
  });
}

export function useSound() {
  const [, force] = useState(0);
  useEffect(() => { const f = () => force((n) => n + 1); A.subs.add(f); return () => { A.subs.delete(f); }; }, []);
  return { on: A.on, vol: A.vol };
}
