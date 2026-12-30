import { DEMO_PEOPLE } from "@/lib/demo";
import { getPlan, hasFeature, usageStatus, type PlanId } from "@/lib/plans";

export function DemoPlanBar({ planId }: { planId: PlanId }) {
  const plan = getPlan(planId)!;
  const used = DEMO_PEOPLE[planId];
  const limit = plan.limits.people!;
  return (
    <section className="mb-6 space-y-3 print:hidden">
      <div className="rounded-xl border bg-card p-4 text-sm">
        <p className="font-semibold">Plano {plan.name}</p>
        <p className="text-muted-foreground">Pessoas (consumo ilustrativo): {used} de {limit}</p>
        <progress className="mt-2 h-2 w-full" value={used} max={limit} />
        {usageStatus(planId, "people", used) === "perto" && <p className="mt-1 text-destructive">Você está perto do limite.</p>}
        <p className="mt-2 text-muted-foreground max-md:hidden">Inclui: {plan.features.join(" · ")}</p>
      </div>
      {!hasFeature(planId, "noAds") && (
        <div className="rounded-xl border border-dashed p-3 text-center text-xs text-muted-foreground">Espaço de anúncio (demonstração)</div>
      )}
    </section>
  );
}

export function DemoLocked({ planId }: { planId: PlanId }) {
  return (
    <div className="rounded-2xl border bg-card p-8 text-center">
      <h1 className="text-xl text-foreground">Recurso não incluído no plano {getPlan(planId)!.name}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Saia e entre com a conta demo de um plano superior para ver esta tela.</p>
    </div>
  );
}
