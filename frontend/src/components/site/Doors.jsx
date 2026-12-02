import { useEffect, useState } from "react";
import { bell, setSound } from "@/lib/sound";

export const Doors = ({ onOpen }) => {
  const [state, setState] = useState("closed");

  const open = (withSound) => {
    if (state !== "closed") return;
    if (withSound) { setSound(true); bell(392, 0.75); }
    sessionStorage.setItem("dm_entered", "1");
    setState("open");
    setTimeout(() => onOpen(), 650);
    setTimeout(() => setState("gone"), 1600);
  };

  useEffect(() => {
    const t = setTimeout(() => open(false), 9000);
    return () => clearTimeout(t);
  });

  if (state === "gone") return null;
  return (
    <div id="doors" className={state === "open" ? "open" : ""} data-testid="temple-doors">
      <div className="door l" /><div className="door r" />
      <div className="seal">
        <div className="om">ॐ</div>
        <small>Divya Murti · <span style={{ letterSpacing: 0, fontFamily: "var(--deva)", fontSize: "1rem", textTransform: "none" }}>दिव्य मूर्ति</span></small>
        <div className="enter">
          <button onClick={() => open(true)} data-testid="enter-with-sound-btn"><span className="flame" />Enter the temple</button>
          <button className="q" onClick={() => open(false)} data-testid="enter-quietly-btn">Enter quietly</button>
        </div>
        <p className="hint">Best experienced with sound</p>
      </div>
    </div>
  );
};
