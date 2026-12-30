import { useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GROWTH, basePrice, type Church } from "@/lib/ceo-demo";
import { churches, load, month, notice, save, tickets, type Entry, type State } from "@/lib/platform-demo";
import { brl } from "@/lib/church";
import { downloadXls } from "@/lib/export";
import { SiteSettings } from "@/components/ceo/SiteSettings";
import { openChurch } from "@/lib/acting";
import { PLANS, getPlan, type PlanId } from "@/lib/plans";

function useCeoState() {
  const [s, set] = useState<State>(load);
  useEffect(() => save(s), [s]);
  const update = (patch: Partial<State>, action: string, church?: number, message?: string) =>
    set((o) => ({
      ...o, ...patch,
      log: [`${new Date().toLocaleString("pt-BR")} · ${action}`, ...o.log].slice(0, 30),
      notices: church === undefined ? o.notices : [notice(church, message ?? action), ...o.notices],
    }));
  return { s, set, update };
}
type Ctx = ReturnType<typeof useCeoState>;

const wa = (phone: string, text: string) => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
const price = (c: Church, s: State) => s.comp[c.id] ? 0 : Math.max(0, basePrice(c) + (s.adjust[c.id]?.value ?? 0));
const isActive = (c: Church, s: State) => c.active && !s.off[c.id];
const due = (c: Church) => (c.plan === "gratuito" ? "Sem vencimento" : c.expiresIn < 0 ? `Vencida há ${-c.expiresIn} dias` : `Vence em ${c.expiresIn} dias`);
const total = (list: Church[], s: State) => list.reduce((t, c) => t + price(c, s), 0);

const Card = ({ children }: { children: ReactNode }) => <div className="min-w-0 space-y-2 rounded-2xl border bg-card p-4 text-sm">{children}</div>;
const Stats = ({ items }: { items: [string, string | number][] }) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {items.map(([l, v]) => <Card key={l}><p className="text-muted-foreground">{l}</p><p className="text-2xl font-semibold">{v}</p></Card>)}
  </div>
);
const Fields = ({ items }: { items: [string, string][] }) => (
  <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
    {items.map(([k, v]) => <div key={k} className="break-words"><dt className="inline text-muted-foreground">{k}: </dt><dd className="inline">{v}</dd></div>)}
  </dl>
);
const WhatsApp = ({ c, text, label = "Chamar no WhatsApp" }: { c: Church; text: string; label?: string }) => (
  <Button asChild size="sm" variant="outline"><a href={wa(c.phone, text)} target="_blank" rel="noreferrer">{label}</a></Button>
);

function Overview({ s, update }: Ctx) {
  const active = churches(s).filter((c) => isActive(c, s));
  const paying = active.filter((c) => c.plan !== "gratuito" && !c.lateDays);
  const mrr = paying.reduce((t, c) => t + (c.billing === "anual" ? price(c, s) / 12 : price(c, s)), 0);
  const soon = active.filter((c) => c.plan !== "gratuito" && c.expiresIn >= 0 && c.expiresIn <= 7);
  const pending = churches(s).filter((c) => s.comp[c.id] && s.comp[c.id] !== month());
  const [news, setNews] = useState("");
  return (
    <>
      {pending.map((c) => (
        <Card key={c.id}>
          <p className="font-semibold">Continuar liberando {c.name} sem pagamento neste mês?</p>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => update({ comp: { ...s.comp, [c.id]: month() } }, `Manteve a liberação de ${c.name}`, c.id, "Liberação sem pagamento renovada neste mês.")}>Sim</Button>
            <Button size="sm" variant="outline" onClick={() => { const comp = { ...s.comp }; delete comp[c.id]; update({ comp }, `Encerrou a liberação de ${c.name}`, c.id, "A liberação sem pagamento foi encerrada."); }}>Não</Button>
          </div>
        </Card>
      ))}
      <Card>
        <h2 className="text-lg">Publicar atualização para todas as igrejas</h2>
        <Input placeholder="O que mudou no site?" value={news} onChange={(e) => setNews(e.target.value)} />
        <Button size="sm" onClick={() => { if (news.trim()) { update({}, `Publicou: ${news}`, 0, `Atualização do site: ${news}`); setNews(""); } }}>Publicar</Button>
      </Card>
      <Stats items={[["Igrejas ativas", active.length], ["Desativadas", churches(s).length - active.length], ["Devendo", churches(s).filter((c) => c.lateDays).length], ["Chamados abertos", tickets(s).filter((t) => !["Resolvido", "Não será feito"].includes(s.tickets[t.id] ?? "")).length],
        ["Receita mensal recorrente", brl(mrr)], ["Ticket médio", brl(paying.length ? mrr / paying.length : 0)], ["Cancelamentos no mês", GROWTH.at(-1)![2]], ["Vencem em 7 dias", soon.length]]} />
      <Card>
        <h2 className="text-lg">Precisa da sua atenção</h2>
        {[...churches(s).filter((c) => c.lateDays), ...soon].map((c) => <p key={c.id}>{c.name}: {due(c)}</p>)}
      </Card>
      <Card>
        <h2 className="text-lg">Histórico das suas ações</h2>
        {s.log.length ? s.log.map((l, i) => <p key={i} className="text-muted-foreground">{l}</p>) : <p className="text-muted-foreground">Nenhuma ação ainda.</p>}
      </Card>
    </>
  );
}

function Churches({ s, update, set }: Ctx) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("todas");
  const [open, setOpen] = useState<number | null>(null);
  const list = churches(s).filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) && (filter === "todas" || (filter === "devedoras" ? c.lateDays > 0 : isActive(c, s) === (filter === "ativas"))));
  return (
    <>
      <Input placeholder="Buscar igreja" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {["todas", "ativas", "desativadas", "devedoras"].map((f) => <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>{f}</Button>)}
      </div>
      {list.map((c) => (
        <Card key={c.id}>
          <button type="button" className="flex w-full flex-wrap justify-between gap-2 text-left" onClick={() => setOpen(open === c.id ? null : c.id)}>
            <span className="font-semibold">{c.name}</span>
            <span className={c.lateDays ? "text-destructive" : "text-muted-foreground"}>{isActive(c, s) ? "Ativa" : "Desativada"}{c.lateDays ? ` · deve ${brl(price(c, s))} há ${c.lateDays} dias` : ""}</span>
          </button>
          {open === c.id && (
            <>
              <Fields items={[["Endereço", c.address], ["Responsável", c.owner], ["Pastor", c.pastor], ["Plano", getPlan(c.plan)!.name]]} />
              <p className="font-semibold">Painel da igreja (somente leitura, amostra)</p>
              <Manage c={c} s={s} update={update} set={set} />
              <Input placeholder="Anotação interna" value={s.notes[c.id] ?? ""} onChange={(e) => set({ ...s, notes: { ...s.notes, [c.id]: e.target.value } })} />
              <div className="flex flex-wrap gap-2">
                <WhatsApp c={c} text={`Olá, ${c.owner}! Sobre a ${c.name}:`} />
                {c.active && <Button size="sm" variant="outline" onClick={() => confirm(`${s.off[c.id] ? "Reativar" : "Desativar"} ${c.name}?`) && update({ off: { ...s.off, [c.id]: !s.off[c.id] } }, `${s.off[c.id] ? "Reativou" : "Desativou"} ${c.name}`)}>{s.off[c.id] ? "Reativar" : "Desativar"}</Button>}
              </div>
            </>
          )}
        </Card>
      ))}
    </>
  );
}

function Manage({ c, s, update }: Ctx & { c: Church }) {
  const [form, setForm] = useState({ address: c.address, owner: c.owner, pastor: c.pastor });
  const edit = (patch: Partial<Church>) => ({ ...s.edits, [c.id]: { ...s.edits[c.id], ...patch } });
  const changePlan = (plan: PlanId) => {
    const why = prompt(`Por que mudar ${c.name} para ${getPlan(plan)!.name}?`);
    if (!why?.trim()) return;
    update({ edits: edit({ plan }), moves: [{ church: c.name, from: c.plan, to: plan, date: new Date().toLocaleDateString("pt-BR") }, ...s.moves] }, `${c.name}: plano ${c.plan} → ${plan}`, c.id, `A equipe de suporte mudou o plano para ${getPlan(plan)!.name}. Motivo: ${why}`);
  };
  const free = () => confirm(`Liberar ${c.name} sem pagamento neste mês?`) &&
    update({ comp: { ...s.comp, [c.id]: month() }, off: { ...s.off, [c.id]: false }, edits: edit({ active: true }) }, `Liberou ${c.name} sem pagamento`, c.id, "A equipe de suporte liberou o acesso sem pagamento neste mês.");
  return (
    <>
      <Button onClick={() => openChurch(c.id)}>Abrir o painel desta igreja</Button>
      {(["address", "owner", "pastor"] as const).map((k) => (
        <Input key={k} aria-label={k} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
      ))}
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => update({ edits: edit(form) }, `${c.name}: alterou dados`, c.id, "A equipe de suporte alterou os dados da igreja (endereço, responsável ou pastor).")}>Salvar dados</Button>
        <select aria-label="Plano" className="rounded-md border bg-card px-2" value={c.plan} onChange={(e) => changePlan(e.target.value as PlanId)}>
          {PLANS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <Button size="sm" variant="outline" onClick={free}>Ativar sem pagamento</Button>
      </div>
    </>
  );
}

function Conversion({ s }: Ctx) {
  const rank = (id: string) => PLANS.findIndex((p) => p.id === id);
  const up = s.moves.filter((m) => rank(m.to) > rank(m.from));
  return (
    <>
      <Card>
        <h2 className="text-lg">Conversão de clientes</h2>
        <p>Subiram de plano: <b>{up.length}</b> (saíram do Gratuito: <b>{up.filter((m) => m.from === "gratuito").length}</b>) · Desceram: <b>{s.moves.length - up.length}</b></p>
        {s.moves.map((m, i) => <p key={i}>{m.date} · {m.church}: {getPlan(m.from)!.name} → {getPlan(m.to)!.name} <span className={rank(m.to) > rank(m.from) ? "text-primary" : "text-destructive"}>({rank(m.to) > rank(m.from) ? "subiu" : "desceu"})</span></p>)}
      </Card>
      <Card>
        <h2 className="text-lg">Desistências no pagamento ({s.leads.length})</h2>
        {s.leads.map((l) => (
          <p key={l.email} className="break-words">{l.date} · {l.church} · {l.name} · {l.email} · plano {getPlan(l.plan)!.name}{" "}
            <a className="text-primary underline" target="_blank" rel="noreferrer" href={wa(l.phone, `Olá, ${l.name}! Vi que o cadastro da ${l.church} parou no pagamento. Posso ajudar?`)}>WhatsApp</a>
          </p>
        ))}
      </Card>
    </>
  );
}

function Finance({ s, update }: Ctx) {
  const [f, setF] = useState<{ kind: Entry["kind"]; text: string; value: string }>({ kind: "despesa", text: "", value: "" });
  const sum = (k: Entry["kind"]) => s.entries.filter((e) => e.kind === k).reduce((t, e) => t + e.value, 0);
  const received = total(churches(s).filter((c) => c.paid), s);
  const late = churches(s).filter((c) => c.lateDays);
  const forecast = total(churches(s).filter((c) => isActive(c, s) && !c.paid && !c.lateDays && c.expiresIn <= 30), s);
  const max = Math.max(...GROWTH.flatMap((g) => [g[1], g[2]]));
  const add = () => {
    const value = Number(f.value.replace(",", "."));
    if (!f.text.trim() || !(value > 0)) return;
    update({ entries: [{ ...f, value, date: new Date().toLocaleDateString("pt-BR") }, ...s.entries] }, `Lançou ${f.kind}: ${f.text}`);
    setF({ ...f, text: "", value: "" });
  };
  const report = () => downloadXls("financeiro", [["Data", "Tipo", "Descrição", "Valor"], ...s.entries.map((e) => [e.date, e.kind, e.text, e.value]), ...churches(s).map((c) => ["", c.lateDays ? "atrasada" : c.paid ? "paga" : "a vencer", c.name, price(c, s)])], "Financeiro");
  return (
    <>
      <Stats items={[["Recebido (assinaturas)", brl(received)], ["Previsto em 30 dias", brl(forecast)], ["Em atraso", brl(total(late, s))], ["Saldo do mês", brl(received + sum("receita") - sum("despesa"))]]} />
      <Card>
        <h2 className="text-lg">Lançar despesa ou receita extra</h2>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Tipo" className="rounded-md border bg-card px-2" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as Entry["kind"] })}><option value="despesa">Despesa</option><option value="receita">Receita extra</option></select>
          <Input className="w-56" placeholder="Descrição" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} />
          <Input className="w-32" inputMode="decimal" placeholder="Valor" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
          <Button onClick={add}>Lançar</Button>
          <Button variant="outline" onClick={report}>Baixar relatório</Button>
        </div>
        {s.entries.map((e, i) => <p key={i}>{e.date} · {e.kind} · {e.text} · {brl(e.value)}</p>)}
      </Card>
      <Card><h2 className="text-lg">Igrejas atrasadas</h2>{late.map((c) => <p key={c.id}>{c.name} · {brl(price(c, s))} · {c.lateDays} dias</p>)}</Card>
      <Card>
        <h2 className="text-lg">Novos assinantes e cancelamentos</h2>
        <div className="flex items-end gap-3">
          {GROWTH.map(([m, n, out]) => (
            <div key={m} className="flex-1 text-center">
              <div className="flex h-32 items-end justify-center gap-1">
                <div className="w-3 bg-primary" style={{ height: `${(n / max) * 100}%` }} title={`${n} novos`} />
                <div className="w-3 bg-destructive" style={{ height: `${(out / max) * 100}%` }} title={`${out} cancelados`} />
              </div>
              <p>{m}</p><p className="text-xs text-muted-foreground">+{n} / −{out}</p>
            </div>
          ))}
        </div>
        <p className="text-muted-foreground">Verde: novos. Vermelho: cancelados.</p>
      </Card>
    </>
  );
}

function Subscription({ c, s, update }: Ctx & { c: Church }) {
  const [value, setValue] = useState("");
  const [reason, setReason] = useState("");
  const save = () => {
    const v = Number(value.replace(",", "."));
    if (!Number.isFinite(v) || !reason.trim()) return;
    update({ adjust: { ...s.adjust, [c.id]: { value: v, reason } } }, `Ajustou ${c.name} em ${brl(v)}: ${reason}`, c.id, `A equipe de suporte alterou o preço em ${brl(v)}. Motivo: ${reason}`);
  };
  return (
    <Card>
      <p className="font-semibold">{c.name}</p>
      <Fields items={[["Plano", `${getPlan(c.plan)!.name} (${c.billing})`], ["Pagamento", c.method], ["Responsável", c.owner], ["Telefone", c.phone], ["Próximo pagamento", due(c)], ["Valor", brl(price(c, s))], ...(s.adjust[c.id] ? [["Ajuste", `${brl(s.adjust[c.id]!.value)} · ${s.adjust[c.id]!.reason}`] as [string, string]] : [])]} />
      {c.plan !== "gratuito" && (
        <div className="flex flex-wrap gap-2">
          <Input className="w-40" placeholder="Ajuste (-10 ou 25)" value={value} onChange={(e) => setValue(e.target.value)} />
          <Input className="w-56" placeholder="Motivo (obrigatório)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <Button size="sm" onClick={save}>Aplicar</Button>
          <WhatsApp c={c} label="Cobrar no WhatsApp" text={`Olá, ${c.owner}! A assinatura da ${c.name} é de ${brl(price(c, s))}. ${due(c)}.`} />
        </div>
      )}
    </Card>
  );
}

function Support({ s, update }: Ctx) {
  const actions = [["Resolvido", "o problema foi resolvido."], ["Precisa de mais tempo", "vamos precisar de mais tempo para resolver."], ["Não será feito", "infelizmente não conseguiremos atender a este pedido."]] as const;
  return (
    <>
      {tickets(s).map((t) => {
        const c = churches(s).find((x) => x.id === t.church)!;
        return (
          <Card key={t.id}>
            <p className="font-semibold">#{t.id} · {t.subject}</p>
            <Fields items={[["Igreja", c.name], ["Quem pediu", c.owner], ["Prioridade", t.priority], ["Situação", s.tickets[t.id] ?? "Aberto"]]} />
            <p>{t.detail}</p>
            <div className="flex flex-wrap gap-2">
              <WhatsApp c={c} text={`Olá, ${c.owner}! Sobre o chamado #${t.id} (${t.subject}):`} />
              {actions.map(([status, msg]) => (
                <Button key={status} size="sm" variant="outline" onClick={() => {
                  window.open(wa(c.phone, `Olá, ${c.owner}! Sobre o chamado #${t.id} (${t.subject}): ${msg}`), "_blank", "noopener");
                  update({ tickets: { ...s.tickets, [t.id]: status } }, `Chamado #${t.id}: ${status}`, c.id);
                }}>{status} e avisar</Button>
              ))}
            </div>
          </Card>
        );
      })}
    </>
  );
}

function Users({ s }: Ctx) {
  const [shown, setShown] = useState<number | null>(null);
  return (
    <>
      {churches(s).map((c) => (
        <Card key={c.id}>
          <p className="font-semibold">{c.owner}</p>
          <Fields items={[["Igreja", c.name], ["Telefone", c.phone], ["E-mail", c.email], ["CPF", shown === c.id ? c.cpf : "•••.•••.•••-••"]]} />
          <Button size="sm" variant="ghost" onClick={() => setShown(shown === c.id ? null : c.id)}>{shown === c.id ? "Ocultar CPF" : "Mostrar CPF"}</Button>
        </Card>
      ))}
    </>
  );
}

const TITLES: Record<string, string> = { geral: "Dashboard", igrejas: "Igrejas", financeiro: "Financeiro", assinaturas: "Assinaturas", suporte: "Suporte", usuarios: "Usuários", site: "Site e agenda" };

export function CeoPanel() {
  const hash = useRouterState({ select: (r) => r.location.hash });
  const section = TITLES[hash] ? hash : "geral";
  const ctx = useCeoState();
  return (
    <div key={section} className="pagina space-y-4">
      <div><h1 className="text-3xl">{TITLES[section]}</h1><p className="text-sm text-muted-foreground">Dados fictícios de demonstração.</p></div>
      {section === "geral" && <Overview {...ctx} />}
      {section === "igrejas" && <Churches {...ctx} />}
      {section === "financeiro" && <><Finance {...ctx} /><Conversion {...ctx} /></>}
      {section === "assinaturas" && [...churches(ctx.s)].sort((a, b) => a.expiresIn - b.expiresIn).map((c) => <Subscription key={c.id} c={c} {...ctx} />)}
      {section === "suporte" && <Support {...ctx} />}
      {section === "usuarios" && <Users {...ctx} />}
      {section === "site" && <SiteSettings />}
    </div>
  );
}
