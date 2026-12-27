/**
 * Fonte única dos planos (preços, limites e recursos).
 * ATENÇÃO: estas regras no navegador só orientam a interface. A trava de verdade precisa ser
 * repetida no banco (RLS/gatilhos) quando houver separação por igreja.
 */
export type Billing = "mensal" | "anual";
export type PlanId = "gratuito" | "essencial" | "profissional" | "premium";

/** Limites de itens ATIVOS ao mesmo tempo (eventos: por mês). `null` = sem limite. */
export type Resource =
  | "people" | "visitors" | "volunteers" | "departments" | "schedulesPerDepartment"
  | "eventsPerMonth" | "ticketsPerEvent" | "financialGoals" | "recurringBills";

const ORDER: PlanId[] = ["gratuito", "essencial", "profissional", "premium"];

/** Plano mínimo de cada recurso. Segurança e backup interno não entram aqui: valem para todos. */
export const FEATURE_MIN_PLAN = {
  memberDetails: "essencial", profilePhotos: "essencial", importSpreadsheet: "essencial",
  exportExcel: "essencial", eventRegistration: "essencial", checkIn: "essencial",
  financeCategories: "essencial", paymentTypes: "essencial", memberTransactions: "essencial",
  receipts: "essencial", basicReports: "essencial", userManagement: "essencial",
  delegation: "essencial", notifications: "essencial", activityLog: "essencial",
  trash: "essencial", customerBackup: "essencial", noAds: "essencial",
  prayerRequests: "profissional", assistedMigration: "profissional", advancedReports: "profissional",
  customPermissions: "profissional", detailedActivityLog: "profissional",
  landingPage: "profissional", advancedNotifications: "profissional",
  priorityMigration: "premium", priorityWhatsapp: "premium", extendedBackupRetention: "premium",
} as const satisfies Record<string, PlanId>;
export type Feature = keyof typeof FEATURE_MIN_PLAN;

const unlimited = {
  visitors: null, volunteers: null, departments: null, schedulesPerDepartment: null,
  eventsPerMonth: null, ticketsPerEvent: null, financialGoals: null, recurringBills: null,
};

export type Plan = {
  id: PlanId;
  name: string;
  description: string;
  monthly: number;
  /** Anual = 10 mensalidades (dois meses grátis). */
  yearly: number;
  members: string;
  features: string[];
  highlight?: boolean;
  limits: Record<Resource, number | null>;
};

export const PLANS: Plan[] = [
  {
    id: "gratuito", name: "Gratuito", description: "Para começar a organizar a igreja.",
    monthly: 0, yearly: 0, members: "Até 30 pessoas",
    features: ["Cadastro simples", "Até 3 departamentos", "1 evento por mês (só convites)", "Receitas e despesas", "Central de ajuda", "Com anúncios discretos"],
    limits: { people: 30, visitors: 10, volunteers: 15, departments: 3, schedulesPerDepartment: 10, eventsPerMonth: 1, ticketsPerEvent: 50, financialGoals: 3, recurringBills: 3 },
  },
  {
    id: "essencial", name: "Essencial", description: "Para igrejas pequenas que estão crescendo.",
    monthly: 49.9, yearly: 499, members: "Até 100 pessoas",
    features: ["Cadastro completo com fotos", "Importar e exportar planilhas", "Inscrições e check-in", "Financeiro com comprovantes", "Suporte por e-mail", "Sem anúncios"],
    limits: { people: 100, ...unlimited },
  },
  {
    id: "profissional", name: "Profissional", description: "Para igrejas que precisam de mais controle.",
    monthly: 99.9, yearly: 999, members: "Até 300 pessoas", highlight: true,
    features: ["Tudo do Essencial", "Pedidos de oração", "Relatórios avançados", "Permissões por função", "Landing page", "Suporte via WhatsApp"],
    limits: { people: 300, ...unlimited },
  },
  {
    id: "premium", name: "Premium", description: "Para igrejas grandes.",
    monthly: 199.9, yearly: 1999, members: "Até 1.000 pessoas",
    features: ["Tudo do Profissional", "Migração prioritária", "Backup com retenção maior", "Suporte prioritário via WhatsApp", "Várias congregações (em breve)"],
    limits: { people: 1000, ...unlimited },
  },
];

/** Ids antigos que já podem estar gravados em cadastros. */
const LEGACY: Record<string, PlanId> = { crescimento: "profissional", completo: "premium" };

export const getPlan = (id: string) => PLANS.find((p) => p.id === (LEGACY[id] ?? id));
export const priceOf = (plan: Plan, billing: Billing) => (billing === "anual" ? plan.yearly : plan.monthly);
export const yearlySavings = (plan: Plan) => Math.round((plan.monthly * 12 - plan.yearly) * 100) / 100;
export const yearlyPerMonth = (plan: Plan) => plan.yearly / 12;

export const hasFeature = (planId: PlanId, feature: Feature) =>
  ORDER.indexOf(planId) >= ORDER.indexOf(FEATURE_MIN_PLAN[feature]);

/** Pode criar mais `adding` itens? Quem já passou do limite mantém os dados, só não cria novos. */
export function canAdd(planId: PlanId, resource: Resource, current: number, adding = 1) {
  const limit = getPlan(planId)!.limits[resource];
  return limit === null || current + adding <= limit;
}

/** Situação do limite: aviso a partir de 80%. */
export function usageStatus(planId: PlanId, resource: Resource, current: number) {
  const limit = getPlan(planId)!.limits[resource];
  if (limit === null) return "ok";
  if (current > limit) return "excedido";
  if (current === limit) return "cheio";
  return current >= limit * 0.8 ? "perto" : "ok";
}

export const TRIAL_DAYS = 14;

/**
 * Plano que vale agora. Deve ser calculado com dados e hora do SERVIDOR.
 * No teste liberamos o Profissional (decisão a confirmar). Sem assinatura paga ativa, vale o Gratuito.
 */
export function effectivePlanId(
  sub: { plan: string; status: "teste" | "ativa" | "pendente" | "cancelada"; trialStartedAt?: string | null },
  now = new Date(),
): PlanId {
  if (sub.status === "ativa") return getPlan(sub.plan)?.id ?? "gratuito";
  if (sub.status === "teste" && sub.trialStartedAt) {
    const end = new Date(sub.trialStartedAt).getTime() + TRIAL_DAYS * 864e5;
    if (now.getTime() < end) return "profissional";
  }
  return "gratuito";
}
