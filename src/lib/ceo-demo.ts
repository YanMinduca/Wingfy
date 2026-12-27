/** Dados FICTÍCIOS do painel do CEO. Telefones e CPFs são inválidos de propósito. */
import { getPlan, type Billing, type PlanId } from "@/lib/plans";

export const CEO_EMAIL = "ceo@demo.selaiva.app";

export type Church = {
  id: number; name: string; owner: string; pastor: string; phone: string; email: string; cpf: string; address: string;
  plan: PlanId; billing: Billing; method: string; active: boolean; expiresIn: number; lateDays: number; paid: boolean; members: string[];
};

const make = (id: number, name: string, owner: string, pastor: string, city: string, plan: PlanId, billing: Billing, method: string, active: boolean, expiresIn: number, lateDays = 0, paid = false): Church => ({
  id, name, owner, pastor, plan, billing, method, active, expiresIn, lateDays, paid,
  phone: `5500900000${String(id).padStart(3, "0")}`, email: `responsavel${id}@exemplo.com`, cpf: `000.000.000-${String(id).padStart(2, "0")}`,
  address: `Rua Exemplo, ${id * 100} · ${city}/SP`, members: [owner, pastor, `Membro exemplo ${id}A`, `Membro exemplo ${id}B`],
});

export const CHURCHES: Church[] = [
  make(1, "Igreja Esperança", "Maria Silva", "Pr. Carlos Silva", "Jacareí", "profissional", "mensal", "Pix", true, 18, 0, true),
  make(2, "Comunidade Vida Nova", "João Pereira", "Pr. João Pereira", "São José dos Campos", "essencial", "anual", "Cartão de crédito", true, 212),
  make(3, "Igreja Caminho da Graça", "Ana Souza", "Pr. Marcos Souza", "Taubaté", "premium", "mensal", "Boleto", true, 4),
  make(4, "Igreja Fonte Viva", "Pedro Lima", "Pra. Joana Lima", "Caçapava", "essencial", "mensal", "Boleto", true, -6, 6),
  make(5, "Comunidade Restaurar", "Carla Dias", "Pr. André Dias", "Jacareí", "profissional", "mensal", "Cartão de crédito", false, -41, 41),
  make(6, "Igreja Luz do Vale", "Rafael Nunes", "Pr. Rafael Nunes", "Guararema", "gratuito", "mensal", "Sem cobrança", true, 0),
  make(7, "Igreja Nova Aliança", "Beatriz Rocha", "Pr. Davi Rocha", "Santa Branca", "profissional", "anual", "Pix", true, 27, 0, true),
];

export const TICKETS = [
  { id: 101, church: 4, subject: "Não consigo pagar a mensalidade", detail: "O boleto venceu e o responsável não encontrou como gerar outro. Pede uma nova cobrança sem perder o acesso.", priority: "Alta" },
  { id: 102, church: 1, subject: "Dúvida sobre importar planilha", detail: "A planilha de membros tem colunas com nomes diferentes. Quer saber como preparar o arquivo.", priority: "Média" },
  { id: 103, church: 3, subject: "Erro no check-in de evento", detail: "Ao ler o QR Code na entrada, a tela fica carregando. Acontece em um dos celulares da equipe.", priority: "Alta" },
  { id: 104, church: 7, subject: "Pedido de alteração no sistema", detail: "Quer um módulo de cantina com controle de vendas e estoque dentro do painel.", priority: "Baixa" },
];

/** Novos assinantes e cancelamentos por mês. */
export const GROWTH = [["Jul", 2, 0], ["Ago", 3, 1], ["Set", 2, 0], ["Out", 4, 1], ["Nov", 3, 2], ["Dez", 2, 1]] as const;

export const basePrice = (c: Church) => {
  const p = getPlan(c.plan)!;
  return c.billing === "anual" ? p.yearly : p.monthly;
};
