/** Base de DEMONSTRAÇÃO compartilhada entre o painel do CEO e o das igrejas (só neste navegador). */
import { CHURCHES, TICKETS, type Church } from "@/lib/ceo-demo";

export type Entry = { kind: "receita" | "despesa"; text: string; value: number; date: string };
export type Ticket = { id: number; church: number; subject: string; detail: string; priority: string };
export type State = {
  adjust: Record<number, { value: number; reason: string }>;
  off: Record<number, boolean>; notes: Record<number, string>;
  tickets: Record<number, string>; entries: Entry[]; log: string[];
  signups: Church[]; newTickets: Ticket[];
  edits: Record<number, Partial<Church>>;
  /** Liberação sem pagamento: mês (AAAA-MM) da última confirmação. */
  comp: Record<number, string>;
  notices: { church: number; text: string; date: string }[];
  moves: { church: string; from: string; to: string; date: string }[];
  leads: { name: string; church: string; phone: string; email: string; plan: string; date: string }[];
};
const EMPTY: State = { adjust: {}, off: {}, notes: {}, tickets: {}, entries: [], log: [], signups: [], newTickets: [], edits: {}, comp: {}, notices: [],
  moves: [
    { church: "Igreja Esperança", from: "essencial", to: "profissional", date: "12/11/2026" },
    { church: "Igreja Betel", from: "gratuito", to: "essencial", date: "03/12/2026" },
    { church: "Comunidade Restaurar", from: "premium", to: "profissional", date: "08/10/2026" },
  ],
  leads: [{ name: "Marcos (exemplo)", church: "Igreja Monte Sião", phone: "5500900000900", email: "marcos@exemplo.com", plan: "essencial", date: "20/12/2026" }],
};
const KEY = "selaiva:ceo-demo";

export function load(): State {
  try { return { ...EMPTY, ...JSON.parse(window.localStorage.getItem(KEY) ?? "{}") }; } catch { return EMPTY; }
}
export function save(s: State) {
  try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* sem armazenamento */ }
}
export const month = () => new Date().toISOString().slice(0, 7);
export const notice = (church: number, text: string) => ({ church, text, date: new Date().toLocaleString("pt-BR") });

export const churches = (s: State): Church[] =>
  [...CHURCHES, ...s.signups].map((c) => ({ ...c, ...s.edits[c.id], lateDays: s.comp[c.id] ? 0 : c.lateDays }));
export const tickets = (s: State): Ticket[] => [...s.newTickets, ...TICKETS];

/** Igreja ligada a um login de demonstração. */
export function churchOf(email: string | null | undefined, s: State) {
  const byPlan: Record<string, number> = { gratuito: 6, essencial: 4, profissional: 1, premium: 3 };
  const list = churches(s);
  return [...list].reverse().find((c) => c.email === email) ?? list.find((c) => c.id === (byPlan[email?.split("@")[0] ?? ""] ?? 2))!;
}

export function isValidCpf(value: string) {
  const d = value.replace(/\D/g, "");
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  return [9, 10].every((n) => {
    const sum = [...d.slice(0, n)].reduce((t, x, i) => t + Number(x) * (n + 1 - i), 0);
    return ((sum * 10) % 11) % 10 === Number(d[n]);
  });
}
