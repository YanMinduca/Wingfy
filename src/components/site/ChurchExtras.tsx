import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/** Funções novas ainda não estão nos tipos gerados do Supabase. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export const TEMPLATES = { classico: "Clássico", claro: "Claro", escuro: "Escuro" } as const;

export function PublicPageBar({ template, onChange }: { template: string; onChange: (t: string) => void }) {
  const { data: slug } = useQuery({ queryKey: ["my-slug"], queryFn: async () => ((await db.rpc("my_church")).data?.[0]?.slug ?? null) as string | null });
  const url = slug && typeof window !== "undefined" ? `${window.location.origin}/i/${slug}` : "";
  const btn = "rounded-lg border px-3 py-2 text-sm";
  return (
    <div className="my-4 flex flex-wrap items-center gap-2 rounded-xl border p-3">
      <label className="text-sm">Modelo{" "}
        <select className={`${btn} bg-background`} value={template} onChange={(e) => onChange(e.target.value)}>
          {Object.entries(TEMPLATES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      {url && <>
        <span className="min-w-0 break-all text-sm text-muted-foreground">{url}</span>
        <a className={btn} href={url} target="_blank" rel="noreferrer">Abrir página</a>
        <button type="button" className={btn} onClick={() => void navigator.clipboard.writeText(url)}>Copiar link</button>
      </>}
      <span className="text-xs text-muted-foreground">Salve para publicar a troca de modelo.</span>
    </div>
  );
}

export function BlockGate({ children }: { children: ReactNode }) {
  const { data: blocked } = useQuery({ queryKey: ["church-blocked"], queryFn: async () => (await db.rpc("my_church_blocked")).data === true, refetchInterval: 60_000 });
  if (!blocked) return <>{children}</>;
  return <div role="alert" className="rounded-xl border p-6"><h1 className="text-xl font-semibold">Acesso suspenso</h1><p>O acesso desta igreja está bloqueado. Fale com o suporte do Selaiva.</p></div>;
}
