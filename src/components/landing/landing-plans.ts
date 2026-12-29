import { PLANS, yearlySavings } from "@/lib/plans";

const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** [grupo, recurso, Gratuito, Essencial, Profissional, Premium] — false = não tem. */
type Row = [string, ...(string | boolean)[]];
const GROUPS: [string, Row[]][] = [
  ["Pessoas", [
    ["Pessoas cadastradas", "Até 30", "Até 100", "Até 300", "Até 1.000"],
    ["Visitantes", "10, só o nome", "Gestão de visitantes", "Gestão completa", "Gestão completa"],
    ["Voluntários e líderes", "Até 15", true, true, true],
    ["Ficha completa e foto", false, true, true, true],
    ["Importar e exportar planilhas", false, true, true, true],
    ["Migração de outra plataforma", false, false, "Assistida", "Prioritária"],
    ["Pedidos de oração", false, false, true, true],
  ]],
  ["Departamentos e eventos", [
    ["Departamentos", "Até 3", "Sem o limite de 3", "Sem o limite de 3", "Sem o limite de 3"],
    ["Escalas", "10 por departamento", "Sem o limite de 10", "Gestão avançada", "Gestão avançada"],
    ["Eventos", "1 por mês, só convite", "Com inscrições", "Gestão completa", "Ferramentas avançadas"],
    ["Check-in", false, "Básico", "Completo", "Completo"],
  ]],
  ["Financeiro", [
    ["Receitas e despesas", true, true, true, true],
    ["Metas e contas recorrentes ativas", "3 de cada", "Sem o limite de 3", "Sem o limite de 3", "Sem o limite de 3"],
    ["Comprovantes, categorias e vínculo a membros", false, true, true, true],
    ["Relatórios", false, "Básicos", "Avançados", "Completos"],
  ]],
  ["Equipe e suporte", [
    ["Usuários com permissões", false, "Básicas", "Por função", "Acesso avançado"],
    ["Página personalizada da igreja", false, false, true, true],
    ["Notificações", false, "Básicas", "Avançadas", "Avançadas"],
    ["Lixeira e backup pelo painel", false, true, true, "Retenção maior"],
    ["Suporte", "Central de ajuda", "E-mail", "WhatsApp", "WhatsApp prioritário"],
    ["Sem anúncios", false, true, true, true],
  ]],
];

const PITCH = [
  "Para dar o primeiro passo. Quando passar de 30 pessoas, você precisará subir de plano.",
  "Sai do improviso: fichas completas, planilhas, inscrições e comprovantes.",
  "Para cuidar melhor: oração, relatórios avançados, permissões por função e página da igreja.",
  "Para igrejas grandes: até 1.000 pessoas e atendimento prioritário.",
];

const card = (i: number) => {
  const p = PLANS[i]!;
  const groups = GROUPS.map(([title, rows]) => `<details><summary>${title}</summary><ul>${rows.map((r) => {
    const v = r[i + 1];
    return v === false
      ? `<li class="no"><span>–</span><span>${r[0]}<em> (não incluído)</em></span></li>`
      : `<li><span>✓</span><span>${r[0]}${typeof v === "string" ? `: <b>${v}</b>` : ""}</span></li>`;
  }).join("")}</ul></details>`).join("");
  return `<article class="pl${p.highlight ? " hi" : ""}">
    ${p.highlight ? '<span class="tag">Recomendado</span>' : ""}
    <h3>${p.name}</h3><p>${PITCH[i]}</p>
    <div class="pr">${brl(p.monthly)}<small>/mês</small></div>
    <p class="an">${p.monthly ? `ou ${brl(p.yearly)} por ano (economize ${brl(yearlySavings(p))})` : "Sem cobrança"}</p>
    <a class="btn ${p.highlight ? "pri" : "out"}" href="/cadastro" data-to="/cadastro" data-plan="${p.id}">${p.monthly ? `Escolher ${p.name}` : "Começar grátis"}</a>
    ${groups}</article>`;
};

export const PLANS_HTML = `<section class="sec pls" id="planos"><div class="w">
  <h2>Escolha o plano que acompanha a sua igreja.</h2>
  <p>No anual, você paga o equivalente a 10 meses e usa 12.</p>
  <div class="grid">${PLANS.map((_, i) => card(i)).join("")}</div>
  <p class="an">Várias congregações: recurso futuro do Premium. A segurança básica é a mesma em todos os planos.</p>
</div></section>`;

export const PLANS_CSS = `
.lp .nav .dd{display:none}
@media(max-width:480px){.lp .nav .w{gap:8px;padding-inline:12px}.lp .nav .logo img{height:24px}.lp .nav .w a.btn{font-size:13px;padding:8px 10px}.lp .mm summary{padding:5px 9px}}
.lp .nav .logo{flex:none}
.lp .nav .logo img{width:auto;max-width:none;object-fit:contain}
.lp .nav .menu>a,.lp .nav .dd>button{white-space:nowrap;padding:10px 6px}
.lp .nav .w a.btn{white-space:nowrap}
.lp .mm{display:none;margin-left:auto;position:relative}
.lp .mm summary{cursor:pointer;list-style:none;border:1px solid currentColor;border-radius:6px;padding:6px 14px}
.lp .mm div{position:absolute;left:0;top:44px;display:flex;flex-direction:column;min-width:180px;background:#fffdf7;color:#2b261c;border:1px solid #e3d8bf;border-radius:8px;padding:8px;z-index:50}
.lp .mm div a{padding:9px 10px}
@media(max-width:1199px){.lp .nav .menu{display:none}.lp .mm{display:block}}
.lp .pls .grid{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));margin:32px 0 18px}
.lp .pl{position:relative;display:flex;flex-direction:column;background:#fffdf7;border:1px solid var(--bd);border-radius:8px;padding:24px 20px}
.lp .pl.hi{border:2px solid var(--pri);box-shadow:0 30px 60px -28px rgba(47,107,70,.45)}
.lp .pl .tag{position:absolute;top:-13px;left:20px;background:var(--pri);color:#fff;font-size:13px;padding:2px 12px;border-radius:6px}
.lp .pl h3{margin:0;font-size:24px}.lp .pl p{font-size:15px;color:var(--mut)}
.lp .pl .pr{font-size:34px;font-weight:600}.lp .pl small{font-size:14px;color:var(--mut)}
.lp .pl .btn{justify-content:center;margin:6px 0 10px}
.lp .pl details{border-top:1px solid var(--bd)}
.lp .pl summary{display:flex;justify-content:space-between;cursor:pointer;padding:12px 0;font-weight:600;color:var(--pri);list-style:none}
.lp .pl summary::-webkit-details-marker{display:none}
.lp .pl summary::after{content:"+";font-size:20px;line-height:1}
.lp .pl details[open] summary::after{content:"−"}
.lp .pl details.fechando summary::after{content:"+"}
.lp .pl ul{list-style:none;margin:0;padding:0;font-size:15px;line-height:1.4}
.lp .pl li{display:flex;gap:8px;margin:6px 0}.lp .pl li.no{color:var(--mut);opacity:.75}.lp .pl em{font-size:12px}
`;
