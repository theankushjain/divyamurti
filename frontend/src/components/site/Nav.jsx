import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Logo } from "./Icons";
import { setSound, setVolume, useSound } from "@/lib/sound";

const links = [["/murtis", "Murtis"], ["/journal", "Journal"], ["/about", "About & Contact"]];
const mlinks = [["/", "Home", "गृह"], ["/murtis", "Murtis", "मूर्ति"], ["/journal", "Journal", "लेख"], ["/about", "About", "परिचय"]];

const SoundControl = () => {
  const { on, vol } = useSound();
  return (
    <div className={`vol${on ? " on" : ""}`}>
      <button className={`snd${on ? " on" : ""}`} onClick={() => setSound(!on)} aria-label="Temple music" aria-pressed={on} title="Temple music" data-testid="sound-toggle-btn">
        <span className="bars"><i /><i /><i /><i /></span>
      </button>
      <input type="range" min="0" max="100" value={Math.round(vol * 100)} style={{ "--p": `${vol * 100}%` }} onChange={(e) => setVolume(+e.target.value / 100)} aria-label="Music volume" data-testid="volume-slider" />
    </div>
  );
};

export const Nav = () => {
  const [menu, setMenu] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hide, setHide] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setMenu(false); }, [pathname]);
  useEffect(() => {
    let ly = 0;
    const f = () => { const y = window.scrollY; setSolid(y > 30); setHide(y > ly && y > 500); ly = y; };
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  return (
    <>
      <header className={`nav${solid ? " solid" : ""}${hide && !menu ? " hide" : ""}${menu ? " menu" : ""}`}>
        <div className="wrap">
          <Link to="/" className="logo" data-testid="nav-logo" aria-label="Divya Murti home">
            <Logo /><div><b>Divya Murti</b><span>दिव्य मूर्ति</span></div>
          </Link>
          <nav aria-label="Primary"><ul>
            <li><Link to="/#craft" data-testid="nav-craft">The Craft</Link></li>
            {links.map(([to, label]) => (
              <li key={to}><NavLink to={to} className={({ isActive }) => (isActive ? "on" : "")} data-testid={`nav-${label.split(" ")[0].toLowerCase()}`}>{label}</NavLink></li>
            ))}
          </ul></nav>
          <div className="navr">
            <Link to="/murtis" className="btn cta" data-testid="nav-explore-btn">Explore Murtis <span className="ar">→</span></Link>
            <SoundControl />
            <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu" data-testid="nav-burger"><i /><i /></button>
          </div>
        </div>
      </header>
      <div className="mmenu">
        {mlinks.map(([to, l, hi]) => <Link key={to} to={to} data-testid={`m-${l.toLowerCase()}`}>{l} <small>{hi}</small></Link>)}
      </div>
    </>
  );
};
