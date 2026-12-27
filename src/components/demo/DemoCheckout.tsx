import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { load, save } from "@/lib/platform-demo";
import { brl } from "@/lib/church";
import { priceOf, type Billing, type Plan } from "@/lib/plans";

/** Pagamento FICTÍCIO: não pede nem envia dados. Trocar pelo provedor real depois. */
export function DemoCheckout({ plan, billing, onApproved, lead }: { plan: Plan; billing: Billing; onApproved: () => void; lead: { name: string; church: string; phone: string; email: string } }) {
  const [refused, setRefused] = useState(false);
  const others = () => load().leads.filter((l) => l.email !== lead.email);
  // Quem chega aqui conta como desistência até o pagamento ser aprovado.
  useEffect(() => {
    save({ ...load(), leads: [{ ...lead, plan: plan.id, date: new Date().toLocaleDateString("pt-BR") }, ...others()] });
  }, []);
  const approve = () => {
    save({ ...load(), leads: others() });
    onApproved();
  };
  return (
    <div className="mx-auto max-w-sm space-y-4 text-center">
      <h1 className="text-2xl text-foreground">Pagamento de demonstração</h1>
      <div className="rounded-2xl border bg-muted/40 p-4 text-sm">
        <p className="font-semibold">Plano {plan.name} · {billing}</p>
        <p className="text-2xl font-bold">{brl(priceOf(plan, billing))}</p>
        <p className="mt-2 text-muted-foreground">Cartão fictício •••• 0000. Nenhuma cobrança é feita.</p>
      </div>
      {refused && <p role="alert" className="text-sm text-destructive">Pagamento recusado (simulação). Tente de novo.</p>}
      <Button className="w-full" onClick={approve}>Simular pagamento aprovado</Button>
      <Button variant="ghost" className="w-full" onClick={() => setRefused(true)}>Simular recusa</Button>
    </div>
  );
}
