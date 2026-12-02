import axios from "axios";

const BASE = process.env.REACT_APP_BACKEND_URL;

export const api = axios.create({ baseURL: `${BASE}/api`, withCredentials: true });

export const img = (u) => (!u ? "" : u.startsWith("/api/") ? `${BASE}${u}` : u);

export const SITE_URL = "https://divyamurti.com";

const list = (r) => (Array.isArray(r?.data) ? r.data : []);
export const fetchIdols = () => api.get("/idols").then(list);
export const fetchIdol = (slug) => api.get(`/idols/${slug}`).then((r) => r.data);
export const fetchPosts = () => api.get("/posts").then(list);
export const fetchPost = (slug) => api.get(`/posts/${slug}`).then((r) => r.data);

export function apiError(e) {
  const d = e?.response?.data?.detail;
  if (!d) return e?.message || "Something went wrong. Please try again.";
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((x) => x?.msg || JSON.stringify(x)).join(" ");
  return d?.msg || String(d);
}
