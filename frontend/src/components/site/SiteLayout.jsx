import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Lenis from "lenis";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { Doors } from "./Doors";

const firstVisit = () =>
  window.location.pathname === "/" && !sessionStorage.getItem("dm_entered") && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function SiteLayout() {
  const { pathname, hash } = useLocation();
  const [showDoors] = useState(firstVisit);
  const [ready, setReady] = useState(!showDoors);

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4) });
    window.__lenis = lenis;
    let id;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); window.__lenis = null; };
  }, []);

  useEffect(() => {
    const target = hash && document.querySelector(hash);
    if (target) setTimeout(() => window.__lenis?.scrollTo(target, { offset: -70 }), 300);
    else window.__lenis?.scrollTo(0, { immediate: true });
  }, [pathname, hash]);

  return (
    <>
      {showDoors && <Doors onOpen={() => setReady(true)} />}
      <Nav />
      <main><Outlet context={{ ready }} /></main>
      <Footer />
    </>
  );
}
