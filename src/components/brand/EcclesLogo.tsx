import { Church } from "lucide-react";
import { cn } from "@/lib/utils";

/** Marca do Eccles: ícone + nome. Aceita `className` para ajustar cor/tamanho em fundos escuros. */
export function EcclesLogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight", className)}>
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground" aria-hidden="true">
        <Church className="h-4 w-4" />
      </span>
      <span>Eccles</span>
    </span>
  );
}
