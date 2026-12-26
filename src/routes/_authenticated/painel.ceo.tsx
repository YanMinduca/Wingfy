import { createFileRoute } from "@tanstack/react-router";
import { Building2, Lock } from "lucide-react";
import { useAccess } from "@/hooks/use-access";
import { siteMeta } from "@/lib/site-query";

export const Route = createFileRoute("/_authenticated/painel/ceo")({
  head: () => siteMeta("Painel do CEO — Selaiva", "Visão geral das igrejas da plataforma."),
  component: CeoPage,
});

function CeoPage() {
  const { isCeo, isLoading } = useAccess();

  if (isLoading) return null;

  if (!isCeo) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-6 text-muted-foreground">
        <Lock className="h-5 w-5" />
        <p>Esta área é exclusiva do CEO da plataforma.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary-soft text-primary">
          <Building2 className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold">Painel do CEO</h1>
          <p className="text-sm text-muted-foreground">Visão geral das igrejas e assinaturas do Selaiva.</p>
        </div>
      </header>
      <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground">
        Em construção: a lista de igrejas, planos e assinaturas aparece aqui quando o banco do Selaiva for conectado.
      </div>
    </div>
  );
}
