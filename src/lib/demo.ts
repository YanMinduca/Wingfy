/** Demonstração dos planos: só existe sem banco conectado. Nada aqui vale em produção. */
import { PLANS, type Feature, type PlanId } from "@/lib/plans";

const KEY = "selaiva:demo-plan:";
export const demoEmail = (plan: PlanId) => `${plan}@demo.selaiva.app`;

export function saveDemoPlan(email: string, plan: PlanId) {
  window.localStorage.setItem(KEY + email.toLowerCase(), plan);
}
export function demoPlanOf(email?: string | null): PlanId {
  if (!email) return "premium";
  const byEmail = PLANS.find((p) => demoEmail(p.id) === email.toLowerCase())?.id;
  const saved = typeof window === "undefined" ? null : window.localStorage.getItem(KEY + email.toLowerCase());
  return byEmail ?? (saved as PlanId | null) ?? "premium";
}

/** Páginas do painel que dependem do plano. */
export const PAGE_FEATURE: Record<string, Feature> = {
  "/painel/oracao": "prayerRequests",
  "/painel/permissoes": "userManagement",
  "/painel/notificacoes": "notifications",
  "/painel/site": "landingPage",
  "/painel/atividades": "activityLog",
  "/painel/lixeira": "trash",
  "/painel/backup": "customerBackup",
  "/painel/relatorio": "basicReports",
};

/** Consumo ilustrativo de cada conta demo (pessoas). */
export const DEMO_PEOPLE: Record<PlanId, number> = { gratuito: 26, essencial: 72, profissional: 241, premium: 610 };
