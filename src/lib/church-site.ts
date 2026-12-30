import { supabase } from "@/integrations/supabase/client";
import { mergeContent, type SiteContent } from "./site-content";

/** Tabelas e funções novas ainda não estão nos tipos gerados do Supabase. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

/** Textos iniciais de uma igreja nova, sem herdar o conteúdo da plataforma. */
export function churchContent(name: string, city: string, saved: unknown): SiteContent {
  const base = { ...mergeContent({}), name, heroTitle: name, city, heroText: "Um lugar para encontrar esperança e caminhar junto.", aboutText: "", schedule: [] };
  return { ...base, ...((saved as Partial<SiteContent>) ?? {}) };
}
export async function publicChurchSite(slug: string) {
  const { data, error } = await db.rpc("public_church_site", { _slug: slug });
  if (error) throw error;
  return data ? { slug: data.slug as string, content: churchContent(data.name, data.city ?? "", data.content) } : null;
}
export async function myChurchSite() {
  const { data: church, error } = await db.rpc("my_church");
  if (error) throw error;
  const mine = church?.[0];
  if (!mine) throw new Error("Sua conta não é dona de nenhuma igreja.");
  const saved = await db.from("church_sites").select("content").eq("church_id", mine.id).maybeSingle();
  if (saved.error) throw saved.error;
  return churchContent(mine.name, "", saved.data?.content);
}
