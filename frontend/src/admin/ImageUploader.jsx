import { useRef, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, X, Star } from "lucide-react";
import { api, apiError, img } from "@/lib/api";

export const ImageUploader = ({ value = [], onChange, multiple = true, testid = "image" }) => {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);

  const upload = async (files) => {
    setBusy(true);
    const urls = [];
    for (const file of files) {
      const fd = new FormData(); fd.append("file", file);
      try { const { data } = await api.post("/admin/upload", fd); if (data?.url) urls.push(data.url); }
      catch (e) { toast.error(`${file.name}: ${apiError(e)}`); }
    }
    onChange(multiple ? [...value, ...urls] : urls.slice(0, 1));
    setBusy(false);
    if (input.current) input.current.value = "";
  };

  const remove = (i) => onChange(value.filter((_, j) => j !== i));
  const cover = (i) => onChange([value[i], ...value.filter((_, j) => j !== i)]);

  return (
    <div className="adm-imgs">
      {value.map((u, i) => (
        <div key={u + i} className="adm-img">
          <img src={img(u)} alt="" />
          {i === 0 && multiple && <span className="adm-cover">Cover</span>}
          <div className="adm-img-act">
            {multiple && i > 0 && <button type="button" onClick={() => cover(i)} aria-label="Make cover" data-testid={`${testid}-cover-${i}`}><Star size={14} /></button>}
            <button type="button" onClick={() => remove(i)} aria-label="Remove image" data-testid={`${testid}-remove-${i}`}><X size={14} /></button>
          </div>
        </div>
      ))}
      {(multiple || value.length === 0) && (
        <button type="button" className="adm-add" onClick={() => input.current?.click()} disabled={busy} data-testid={`${testid}-upload-btn`}>
          <ImagePlus size={22} /><span>{busy ? "Uploading…" : "Add image"}</span>
        </button>
      )}
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} hidden onChange={(e) => e.target.files?.length && upload([...e.target.files])} data-testid={`${testid}-file-input`} />
    </div>
  );
};
