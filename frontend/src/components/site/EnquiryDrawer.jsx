import { useEffect } from "react";
import { img } from "@/lib/api";
import { EnquiryForm } from "./EnquiryForm";

export const EnquiryDrawer = ({ open, onClose, idol, size }) => {
  useEffect(() => {
    document.body.classList.toggle("dopen", open);
    if (open) window.__lenis?.stop(); else window.__lenis?.start();
    const esc = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); document.body.classList.remove("dopen"); window.__lenis?.start(); };
  }, [open, onClose]);

  return (
    <>
      <div className="scrim" onClick={onClose} data-testid="drawer-scrim" />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="dr-h" data-testid="enquiry-drawer">
        <div className="hd"><h3 id="dr-h">Enquire for this murti</h3><button className="x" onClick={onClose} aria-label="Close" data-testid="enquiry-drawer-close">✕</button></div>
        <div className="bd" data-lenis-prevent>
          <div className="dsum">
            {idol.images?.[0] && <img src={img(idol.images[0])} alt="" />}
            <div><b>{idol.name}</b><small>{[size, idol.finish].filter(Boolean).join(" · ")}</small></div>
          </div>
          {open && <EnquiryForm key={`${idol.slug}-${size}`} k="drawer" idolSlug={idol.slug} size={size} />}
        </div>
      </aside>
    </>
  );
};
