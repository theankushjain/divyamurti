import { useEffect, useRef } from "react";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Quote, Pilcrow } from "lucide-react";

const TOOLS = [
  [Heading2, "Heading", () => document.execCommand("formatBlock", false, "h2")],
  [Heading3, "Sub-heading", () => document.execCommand("formatBlock", false, "h3")],
  [Pilcrow, "Paragraph", () => document.execCommand("formatBlock", false, "p")],
  [Bold, "Bold", () => document.execCommand("bold")],
  [Italic, "Italic", () => document.execCommand("italic")],
  [List, "Bullet list", () => document.execCommand("insertUnorderedList")],
  [ListOrdered, "Numbered list", () => document.execCommand("insertOrderedList")],
  [Quote, "Quote", () => document.execCommand("formatBlock", false, "blockquote")],
  [Link2, "Link", () => { const u = window.prompt("Link URL (https://…)"); if (u) document.execCommand("createLink", false, u); }],
];

export const RichEditor = ({ value, onChange }) => {
  const ref = useRef(null);
  useEffect(() => { if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value || "<p></p>"; }, [value]);
  const emit = () => onChange(ref.current.innerHTML);
  return (
    <div className="adm-rte">
      <div className="adm-rte-bar">
        {TOOLS.map(([I, l, fn]) => <button key={l} type="button" title={l} aria-label={l} onMouseDown={(e) => { e.preventDefault(); fn(); emit(); }} data-testid={`rte-${l.toLowerCase().replace(/\s+/g, "-")}`}><I size={16} /></button>)}
      </div>
      <div ref={ref} className="prose adm-rte-body" contentEditable suppressContentEditableWarning onInput={emit} onBlur={emit} data-testid="rte-body" />
    </div>
  );
};
