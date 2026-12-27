import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { loadSite, waLink } from "@/lib/site-config";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAccess } from "@/hooks/use-access";
import { hasBackend } from "@/lib/backend";
import { basePrice } from "@/lib/ceo-demo";
import { brl } from "@/lib/church";
import { churchOf, load, save, tickets } from "@/lib/platform-demo";

export const Route = createFileRoute("/_authenticated/painel/suporte")({ component: SupportPage });

function SupportPage() {
  const { email } = useAccess();
  const [s, setS] = useState(load);
  const [subject, setSubject] = useState("");
  const [detail, setDetail] = useState("");
  if (hasBackend) return <p className="text-muted-foreground">O suporte pelo painel ainda não está ligado ao banco.</p>;

  const church = churchOf(email, s);
  const adj = s.adjust[church.id];
  const notices = s.notices.filter((n) => n.church === church.id || n.church === 0);
  const send = () => {
    if (!subject.trim() || !detail.trim()) return;
    const current = load();
    const next = { ...current, newTickets: [{ id: 200 + current.newTickets.length, church: church.id, subject, detail, priority: "Média" }, ...current.newTickets] };
    save(next); setS(next); setSubject(""); setDetail("");
  };
  const box = "space-y-2 rounded-2xl border bg-card p-4 text-sm";
  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Suporte e avisos</h1>
      {loadSite().whatsapp ? (
        <Button asChild><a href={waLink(loadSite().whatsapp, `Olá! Sou da ${church.name} e preciso de ajuda.`)} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />Chamar no WhatsApp</a></Button>
      ) : <p className="text-sm text-muted-foreground">O WhatsApp de suporte ainda não foi configurado.</p>}
      <div className={box}>
        <h2 className="text-lg">Sua assinatura · {church.name}</h2>
        <p>{s.comp[church.id] ? "Liberada sem pagamento pela equipe." : `Valor: ${brl(Math.max(0, basePrice(church) + (adj?.value ?? 0)))} (${church.billing})`}</p>
        {adj && <p>Alteração de preço: {brl(adj.value)}. Motivo: {adj.reason}</p>}
      </div>
      <div className={box}>
        <h2 className="text-lg">Alterações e novidades</h2>
        {notices.length ? notices.map((n, i) => <p key={i}>{n.date} · {n.text}</p>) : <p className="text-muted-foreground">Nenhuma novidade.</p>}
        {(church.members.length > 4) && <p>Membros importados pelo suporte: {church.members.slice(4).join(", ")}</p>}
      </div>
      <div className={box}>
        <h2 className="text-lg">Abrir chamado</h2>
        <Input placeholder="Assunto" value={subject} onChange={(e) => setSubject(e.target.value)} />
        <Textarea placeholder="Explique com detalhes" value={detail} onChange={(e) => setDetail(e.target.value)} />
        <Button onClick={send}>Enviar</Button>
      </div>
      <div className={box}>
        <h2 className="text-lg">Meus chamados</h2>
        {tickets(s).filter((t) => t.church === church.id).map((t) => <p key={t.id}>#{t.id} · {t.subject} · <b>{s.tickets[t.id] ?? "Aberto"}</b></p>)}
      </div>
    </div>
  );
}
