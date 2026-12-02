import { useState } from "react";
import { toast } from "sonner";
import { api, apiError } from "@/lib/api";
import { Diya } from "./Icons";

const SIZES = ["Not sure yet", "Under 12 in", "12–24 in", "24–48 in", "Above 48 in (temple)"];

const Field = ({ id, label, as = "input", ...p }) => {
  const C = as;
  return <div className="fld"><C id={id} placeholder=" " {...p} /><label htmlFor={id}>{label}</label></div>;
};

export const EnquiryForm = ({ k, idolSlug = "", size = "" }) => {
  const [f, setF] = useState({ name: "", phone: "", email: "", city: "", size: size || SIZES[0], message: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (f.name.trim().length < 2 || f.phone.trim().length < 6) { toast.error("Please share your name and a valid phone number."); return; }
    setBusy(true);
    try {
      await api.post("/enquiries", { ...f, email: f.email.trim() || null, idol_slug: idolSlug, source: k });
      setSent(true);
    } catch (err) { toast.error(apiError(err)); }
    setBusy(false);
  };

  if (sent) return (
    <div className="ok" style={{ display: "block" }} data-testid={`${k}-success`}>
      <Diya /><h4>Dhanyavaad <span className="deva">धन्यवाद</span></h4>
      <p className="lede" style={{ margin: ".6rem auto 0" }}>Your enquiry has reached our karigars. We'll call you within one working day.</p>
    </div>
  );

  return (
    <form className="f" onSubmit={submit} noValidate data-testid={`${k}-enquiry-form`}>
      <div className="two">
        <Field id={`${k}n`} label="Full name" value={f.name} onChange={set("name")} required data-testid={`${k}-name-input`} />
        <Field id={`${k}p`} label="Phone / WhatsApp" type="tel" value={f.phone} onChange={set("phone")} required data-testid={`${k}-phone-input`} />
      </div>
      <Field id={`${k}e`} label="Email" type="email" value={f.email} onChange={set("email")} data-testid={`${k}-email-input`} />
      <div className="two">
        <Field id={`${k}c`} label="City, Country" value={f.city} onChange={set("city")} data-testid={`${k}-city-input`} />
        <div className="fld">
          <select id={`${k}s`} value={f.size} onChange={set("size")} data-testid={`${k}-size-select`}>
            {[...new Set([f.size, ...SIZES])].map((s) => <option key={s}>{s}</option>)}
          </select>
          <label htmlFor={`${k}s`}>Preferred size</label>
        </div>
      </div>
      <Field as="textarea" id={`${k}m`} label="Anything else? (finish, timeline, occasion)" value={f.message} onChange={set("message")} data-testid={`${k}-message-input`} />
      <button className="btn" type="submit" disabled={busy} data-testid={`${k}-submit-btn`}>{busy ? "Sending…" : "Send enquiry"} <span className="ar">→</span></button>
      <p className="note">We reply within one working day. Your details are never shared.</p>
    </form>
  );
};
