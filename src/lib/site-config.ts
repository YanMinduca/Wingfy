/** Contatos, redes e agenda do site. Sem banco, ficam só neste navegador: para publicar, preencha DEFAULTS. */
export type SiteConfig = { instagram: string; tiktok: string; whatsapp: string; email: string; slots: string[]; meetings: { slot: string; name: string; contact: string }[] };
export const DEFAULTS: SiteConfig = { instagram: "", tiktok: "", whatsapp: "", email: "", slots: [], meetings: [] };
const KEY = "selaiva:site";
export function loadSite(): SiteConfig {
  try { return { ...DEFAULTS, ...JSON.parse(window.localStorage.getItem(KEY) ?? "{}") }; } catch { return DEFAULTS; }
}
export function saveSite(c: SiteConfig) {
  try { window.localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* sem armazenamento */ }
}
export const waLink = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
export const slotLabel = (s: string) => new Date(s).toLocaleString("pt-BR", { dateStyle: "full", timeStyle: "short" });
