import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/public/PublicPage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DEFAULTS, loadSite, saveSite, slotLabel, waLink } from "@/lib/site-config";

export const Route = createFileRoute("/contato")({ component: Contact });

function Contact() {
  const [site, setSite] = useState(DEFAULTS);
  const [f, setF] = useState({ slot: "", name: "", contact: "" });
  useEffect(() => setSite(loadSite()), []);
  const free = site.slots.filter((s) => new Date(s) > new Date() && !site.meetings.some((m) => m.slot === s));
  const message = `Olá! Sou ${f.name} (${f.contact}) e gostaria de uma reunião em ${f.slot ? slotLabel(f.slot) : ""}.`;
  const ready = f.slot && f.name.trim() && f.contact.trim() && (site.whatsapp || site.email);
  const book = () => {
    const next = { ...loadSite(), meetings: [...loadSite().meetings, f] };
    saveSite(next); setSite(next);
    window.open(site.whatsapp ? waLink(site.whatsapp, message) : `mailto:${site.email}?subject=Reunião&body=${encodeURIComponent(message)}`, "_blank", "noopener");
  };
  return (
    <PublicPage title="Contato">
      <div className="flex flex-wrap gap-2">
        {site.whatsapp && <Button asChild><a href={waLink(site.whatsapp, "Olá! Quero saber mais.")} target="_blank" rel="noreferrer">WhatsApp</a></Button>}
        {site.email && <Button asChild variant="outline"><a href={`mailto:${site.email}`}>Mandar e-mail</a></Button>}
      </div>
      <h2 className="text-2xl">Agendar reunião</h2>
      {free.length ? (
        <div className="space-y-2">
          <select aria-label="Horário" className="w-full rounded-md border bg-card p-2" value={f.slot} onChange={(e) => setF({ ...f, slot: e.target.value })}>
            <option value="">Escolha um horário</option>
            {free.map((s) => <option key={s} value={s}>{slotLabel(s)}</option>)}
          </select>
          <Input placeholder="Seu nome" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <Input placeholder="Seu telefone ou e-mail" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} />
          <Button disabled={!ready} onClick={book}>Pedir este horário</Button>
          <p className="text-sm text-muted-foreground">O pedido abre uma mensagem para você enviar. A reunião vale após a nossa confirmação.</p>
        </div>
      ) : <p className="text-muted-foreground">Nenhum horário disponível no momento.</p>}
    </PublicPage>
  );
}
