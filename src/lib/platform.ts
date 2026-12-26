import { hasBackend } from "@/lib/backend";
import { supabase } from "@/integrations/supabase/client";

/** Endereços que não podem virar o "slug" de uma igreja (rotas do app e nomes de sistema). */
const RESERVED_SLUGS = new Set([
  "admin", "api", "app", "auth", "cadastro", "convite", "eventos", "login", "painel", "privacidade",
  "redefinir-senha", "suporte", "www", "selaiva", "wingfy", "ceo", "ajuda", "contato", "planos",
]);

export function isReservedSlug(slug: string) {
  return RESERVED_SLUGS.has(slug.trim().toLowerCase());
}

/**
 * Diz se o endereço da igreja está livre. Sem banco conectado (modo demonstração) só vale a lista de reservados.
 * Com banco, pergunta à função `church_slug_available`; se ela ainda não existir ou falhar, devolve `true`
 * e deixa a restrição de unicidade do banco resolver o conflito na hora de criar a igreja.
 */
export async function isChurchSlugAvailable(slug: string): Promise<boolean> {
  if (isReservedSlug(slug)) return false;
  if (!hasBackend) return true;
  try {
    const rpc = supabase.rpc as unknown as (
      fn: string,
      args: Record<string, unknown>,
    ) => Promise<{ data: unknown; error: { message: string } | null }>;
    const { data, error } = await rpc.call(supabase, "church_slug_available", { _slug: slug });
    if (error || typeof data !== "boolean") return true;
    return data;
  } catch {
    return true;
  }
}
