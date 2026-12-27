/** Suporte (CEO) usando o painel de uma igreja: quem está aberta e o que foi alterado. Só demonstração. */
const ID = "selaiva:acting";
const PENDING = "selaiva:pending";
const LABEL: Record<string, string> = { members: "membro", departments: "departamento", events: "evento", financial_transactions: "lançamento", financial_goals: "meta", recurring_bills: "conta recorrente", department_members: "equipe", prayer_requests: "pedido de oração" };

export const actingId = () => (typeof window === "undefined" ? 0 : Number(window.sessionStorage.getItem(ID) ?? 0));
export function openChurch(id: number) {
  window.sessionStorage.setItem(ID, String(id));
  window.location.assign("/painel");
}
export function leaveChurch() {
  window.sessionStorage.removeItem(ID);
  window.location.assign("/painel/ceo#igrejas");
}
export const pending = (): string[] => JSON.parse((typeof window !== "undefined" && window.sessionStorage.getItem(`${PENDING}:${actingId()}`)) || "[]");
export function setPending(list: string[]) {
  window.sessionStorage.setItem(`${PENDING}:${actingId()}`, JSON.stringify(list));
  window.dispatchEvent(new Event("selaiva:pending"));
}
export function track(op: string, table: string, row?: Record<string, unknown>) {
  if (!actingId() || !LABEL[table]) return;
  const verb = op === "delete" ? "Removeu" : op === "insert" ? "Adicionou" : "Editou";
  const name = String(row?.["full_name"] ?? row?.["name"] ?? row?.["title"] ?? row?.["description"] ?? "");
  setPending([...pending(), `${verb} ${LABEL[table]}${name ? `: ${name}` : ""}`]);
}
