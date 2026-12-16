import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowRight, Check, X } from "lucide-react";
import { EcclesLogo } from "@/components/brand/EcclesLogo";
import { siteMeta } from "@/lib/site-query";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () =>
    siteMeta(
      "Eccles — a sua igreja inteira, organizada em um só lugar",
      "Escalas, finanças, eventos, membros, visitantes e avisos da sua igreja em um só sistema. Crie o espaço da sua igreja em poucos minutos.",
    ),
  component: LandingPage,
});

const brl = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const KEYWORDS = ["Escalas", "Finanças", "Eventos", "Membros", "Visitantes", "Avisos", "Oração"];

function Block({ id, kicker, title, text, flip, children }: { id?: string; kicker: string; title: string; text: string; flip?: boolean; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
      <div className={cn(flip && "md:order-2")}>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">{kicker}</p>
        <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{title}</h2>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">{text}</p>
      </div>
      <div className="rounded-3xl border bg-card p-5 shadow-soft sm:p-6">{children}</div>
    </section>
  );
}

function Pill({ children, tone = "soft" }: { children: ReactNode; tone?: "soft" | "ok" | "warn" }) {
  const t = { soft: "bg-primary-soft text-primary", ok: "bg-emerald-100 text-emerald-700", warn: "bg-amber-100 text-amber-700" }[tone];
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", t)}>{children}</span>;
}

function Row({ initial, title, sub, right }: { initial: string; title: string; sub: string; right: ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-soft font-bold text-primary">{initial}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{title}</p>
        <p className="truncate text-sm text-muted-foreground">{sub}</p>
      </div>
      {right}
    </li>
  );
}

function FinanceDemo() {
  const [items, setItems] = useState<{ desc: string; value: number; type: "in" | "out" }[]>([]);
  const [desc, setDesc] = useState("");
  const [value, setValue] = useState("");
  const [type, setType] = useState<"in" | "out">("in");
  const [error, setError] = useState("");
  const sum = (t: "in" | "out") => items.filter((i) => i.type === t).reduce((a, i) => a + i.value, 0);

  function add() {
    const v = Number(value.replace(",", "."));
    if (!desc.trim() || !(v > 0)) return setError("Escreva uma descrição e um valor válido.");
    setError("");
    setItems((l) => [{ desc: desc.trim(), value: v, type }, ...l].slice(0, 5));
    setDesc("");
    setValue("");
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 text-center">
        {[["Entradas", sum("in")], ["Saídas", sum("out")], ["Saldo", sum("in") - sum("out")]].map(([l, v]) => (
          <div key={l as string} className="rounded-2xl bg-primary-soft p-3">
            <p className="text-xs text-muted-foreground">{l}</p>
            <p className="text-sm font-extrabold sm:text-base">{brl(v as number)}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-[1fr_7rem]">
        <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Descrição (ex.: dízimo de domingo)" aria-label="Descrição" className="rounded-xl border bg-background px-3 py-2 text-sm" />
        <input value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" placeholder="Valor" aria-label="Valor em reais" className="rounded-xl border bg-background px-3 py-2 text-sm" />
      </div>
      <div className="mt-2 flex items-center gap-2">
        {(["in", "out"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setType(t)} aria-pressed={type === t} className={cn("rounded-full border px-4 py-1.5 text-sm font-semibold", type === t && "border-primary bg-primary text-primary-foreground")}>
            {t === "in" ? "Entrada" : "Saída"}
          </button>
        ))}
        <button type="button" onClick={add} className="ml-auto rounded-full bg-ink px-5 py-1.5 text-sm font-semibold text-ink-foreground">Lançar</button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
      <ul className="mt-3 divide-y text-sm">
        {items.length === 0 && <li className="py-3 text-muted-foreground">Experimente: comece pelo dízimo de domingo.</li>}
        {items.map((i, n) => (
          <li key={n} className="flex items-center justify-between py-2">
            <span>{i.desc}</span>
            <span className={cn("font-semibold", i.type === "in" ? "text-emerald-600" : "text-destructive")}>{i.type === "in" ? "+" : "−"}{brl(i.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <style>{`@keyframes eccles-marquee{from{transform:translateX(0)}to{transform:translateX(-50%)}}@media (prefers-reduced-motion:reduce){.eccles-marquee{animation:none!important}}`}</style>

      <header className="absolute inset-x-0 top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/" aria-label="Eccles"><EcclesLogo className="[&_*]:text-ink-foreground" /></Link>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Link to="/auth" className="rounded-full px-4 py-2 text-ink-foreground/80 hover:text-ink-foreground">Já sou cliente · entrar</Link>
            <Link to="/cadastro" className="hidden rounded-full bg-primary px-4 py-2 text-primary-foreground hover:opacity-90 sm:inline-block">Criar minha igreja</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="bg-ink px-4 pb-20 pt-32 text-center text-ink-foreground sm:pb-28 sm:pt-40">
          <h1 className="mx-auto max-w-4xl text-5xl font-extrabold leading-[1.05] sm:text-7xl">
            a sua igreja inteira.<br /><span className="text-primary">em um só lugar.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg opacity-80">{KEYWORDS.join(" · ")}. Tudo o que a sua igreja precisa.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/cadastro" className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground hover:opacity-90">
              Criar minha igreja <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <a href="#um-so-corpo" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-3.5 font-semibold hover:bg-white/10">
              Ver por dentro <ArrowDown className="h-4 w-4" aria-hidden />
            </a>
          </div>
        </section>

        <section id="um-so-corpo" className="mx-auto max-w-5xl scroll-mt-4 px-4 py-20 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Um só corpo</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold sm:text-4xl">tudo o que a sua igreja precisa, agora conectado.</h2>
          <ul className="mt-10 grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["escalas", "o voluntário já sabe onde serve"],
              ["finanças", "cada centavo com registro"],
              ["eventos", "inscrição, ingresso e check-in na porta"],
              ["visitantes", "ninguém esquecido depois do culto"],
              ["membros", "cada pessoa com a sua história"],
              ["avisos", "a palavra chega em todo mundo"],
            ].map(([a, b]) => (
              <li key={a} className="rounded-2xl border bg-card p-5">
                <p className="font-extrabold text-primary">{a}.</p>
                <p className="mt-1 text-muted-foreground">{b}</p>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-xl font-semibold">sozinhas, são ferramentas. juntas, são a sua igreja.</p>
        </section>

        <Block kicker="Comunicação" title="o pastor fala com a igreja inteira." text="Avisos no celular de todos, ou só de um departamento. A palavra chega sem depender de grupo de mensagens.">
          <div className="space-y-3 text-sm">
            <div className="rounded-2xl rounded-tl-sm bg-primary-soft p-4"><p className="text-xs font-bold text-primary">Pastor · toda a igreja</p><p className="mt-1">Domingo teremos batismo às 18h. Vamos celebrar juntos!</p></div>
            <div className="rounded-2xl rounded-tl-sm bg-primary-soft p-4"><p className="text-xs font-bold text-primary">Líder do louvor · equipe</p><p className="mt-1">Ensaio confirmado para quinta, 20h. A escala já está no app.</p></div>
            <div className="ml-auto w-fit rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-primary-foreground">Confirmado!</div>
          </div>
        </Block>

        <Block flip kicker="Dízimos e finanças" title="o controle na sua mão." text="Cada entrada e cada saída registrada, com saldo em tempo real. Experimente lançar um valor ao lado.">
          <FinanceDemo />
        </Block>

        <Block kicker="Voluntários" title="cada voluntário, acompanhado de perto." text="A escala fala com quem serve: confirma presença, pede troca e avisa o líder.">
          <div className="mb-2 grid grid-cols-2 gap-2 text-center"><div className="rounded-2xl bg-primary-soft p-3"><p className="text-2xl font-extrabold">86</p><p className="text-xs text-muted-foreground">voluntários ativos</p></div><div className="rounded-2xl bg-primary-soft p-3"><p className="text-2xl font-extrabold">12</p><p className="text-xs text-muted-foreground">áreas de serviço</p></div></div>
          <ul className="divide-y">
            <Row initial="M" title="Mariana Costa" sub="Louvor · vocal" right={<Pill tone="ok">dom · 18h</Pill>} />
            <Row initial="R" title="Rafael Lima" sub="Mídia · projeção" right={<Pill tone="ok">dom · 9h</Pill>} />
            <Row initial="C" title="Carlos Andrade" sub="Recepção · portaria" right={<Pill tone="warn">pediu troca</Pill>} />
          </ul>
        </Block>

        <Block flip kicker="Eventos e inscrições" title="inscrição, vaga e pagamento resolvidos." text="Sem planilha e sem fila na porta: ingresso com QR Code e check-in pelo celular.">
          <ul className="divide-y">
            <Row initial="R" title="Retiro de Jovens" sub="14–16 de agosto · 148/160 inscritos" right={<Pill tone="warn">12 vagas</Pill>} />
            <Row initial="C" title="Conferência de Mulheres" sub="5 de setembro · 292/300 inscritas" right={<Pill tone="warn">últimas vagas</Pill>} />
            <Row initial="B" title="Batismo nas Águas" sub="domingo · 40/40 confirmados" right={<Pill>esgotado</Pill>} />
          </ul>
        </Block>

        <Block kicker="Membros e visitantes" title="o visitante de hoje, o membro de amanhã." text="Registre quem chegou, acompanhe cada visita e transforme o visitante em parte da família.">
          <p className="mb-2 text-sm"><span className="text-2xl font-extrabold">34</span> <span className="text-muted-foreground">visitantes acompanhados este mês</span></p>
          <ul className="divide-y">
            <Row initial="P" title="Paulo Henrique" sub="1ª visita · domingo" right={<Pill>visitante</Pill>} />
            <Row initial="R" title="Renata Dias" sub="3ª visita · pediu contato" right={<Pill tone="warn">acompanhamento</Pill>} />
            <Row initial="M" title="Marcos Vieira" sub="batizado em junho" right={<Pill tone="ok">membro</Pill>} />
          </ul>
        </Block>

        <Block flip kicker="Oração" title="nenhum pedido fica sem resposta." text="Os pedidos de oração chegam para a liderança, e cada um pode ser acompanhado até o testemunho.">
          <ul className="divide-y">
            <Row initial="A" title="Pela saúde da minha mãe" sub="recebido hoje · intercessores avisados" right={<Pill>novo</Pill>} />
            <Row initial="J" title="Emprego para o meu marido" sub="em oração há 2 semanas" right={<Pill tone="warn">em oração</Pill>} />
            <Row initial="L" title="Gratidão pela cura" sub="testemunho registrado" right={<Pill tone="ok"><Check className="inline h-3 w-3" aria-hidden /> respondido</Pill>} />
          </ul>
        </Block>

        <div className="overflow-hidden bg-ink py-5 text-ink-foreground" aria-hidden>
          <div className="eccles-marquee flex w-max gap-8 whitespace-nowrap text-2xl font-extrabold" style={{ animation: "eccles-marquee 28s linear infinite" }}>
            {Array.from({ length: 8 }).map((_, i) => <span key={i}>a sua igreja inteira <span className="text-primary">✦</span> em um só lugar <span className="text-primary">✦</span></span>)}
          </div>
        </div>

        <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:py-28">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Um lugar só</p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-5xl">não é sobre ter um sistema. é sobre cuidar de gente.</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-muted-foreground">Feito para igrejas que levam o cuidado a sério e querem a liderança livre da burocracia.</p>
          <Link to="/cadastro" className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground shadow-soft hover:opacity-90">
            Criar minha igreja <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <p className="mt-3 text-sm text-muted-foreground">Assinatura mensal ou anual, cancele quando quiser.</p>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <EcclesLogo className="text-base" />
          <nav className="flex gap-5">
            <Link to="/auth" className="hover:text-foreground">Acessar o painel</Link>
            <Link to="/privacidade" className="hover:text-foreground">Privacidade</Link>
          </nav>
          <p>Eccles · {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
