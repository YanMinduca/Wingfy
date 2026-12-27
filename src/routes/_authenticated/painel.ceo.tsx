import { createFileRoute } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { CeoPanel } from "@/components/ceo/CeoPanel";
import { CEO_EMAIL } from "@/lib/ceo-demo";
import { hasBackend } from "@/lib/backend";
import { useAccess } from "@/hooks/use-access";
import { siteMeta } from "@/lib/site-query";

export const Route = createFileRoute("/_authenticated/painel/ceo")({
  head: () => siteMeta("Painel do CEO — Selaiva", "Visão geral das igrejas da plataforma."),
  component: CeoPage,
});

function CeoPage() {
  const { isCeo, isLoading, email } = useAccess();

  if (isLoading) return null;

  if (!isCeo || (!hasBackend && email !== CEO_EMAIL)) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-6 text-muted-foreground">
        <Lock className="h-5 w-5" />
        <p>Esta área é exclusiva do CEO da plataforma.</p>
      </div>
    );
  }

  return hasBackend ? (
    <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground">
      Os números reais aparecem quando o banco tiver as consultas exclusivas do CEO.
    </p>
  ) : (
    <CeoPanel />
  );
}
