import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loadSite, saveSite, slotLabel, type SiteConfig } from "@/lib/site-config";

export function SiteSettings() {
  const [s, set] = useState(loadSite);
  const [slot, setSlot] = useState("");
  const update = (patch: Partial<SiteConfig>) => { const next = { ...s, ...patch }; set(next); saveSite(next); };
  const box = "space-y-2 rounded-2xl border bg-card p-4 text-sm";
  return (
    <>
      <p className="text-sm text-destructive">Sem banco conectado, isto vale apenas neste navegador.</p>
      <div className={box}>
        <h2 className="text-lg">Redes e contato</h2>
        {([["instagram", "Link do Instagram"], ["tiktok", "Link do TikTok"], ["whatsapp", "WhatsApp com DDI e DDD (55...)"], ["email", "E-mail de contato"]] as const).map(([k, l]) => (
          <label key={k} className="block">{l}<Input value={s[k]} onChange={(e) => update({ [k]: e.target.value.trim() })} /></label>
        ))}
      </div>
      <div className={box}>
        <h2 className="text-lg">Horários disponíveis para reunião</h2>
        <div className="flex flex-wrap gap-2">
          <Input type="datetime-local" className="w-64" value={slot} onChange={(e) => setSlot(e.target.value)} />
          <Button onClick={() => { if (slot && !s.slots.includes(slot)) update({ slots: [...s.slots, slot].sort() }); }}>Adicionar</Button>
        </div>
        {s.slots.map((x) => {
          const m = s.meetings.find((y) => y.slot === x);
          return (
            <p key={x} className="flex flex-wrap justify-between gap-2">{slotLabel(x)} {m ? `· pedido por ${m.name} (${m.contact})` : "· livre"}
              <button type="button" className="text-destructive" onClick={() => update({ slots: s.slots.filter((y) => y !== x), meetings: s.meetings.filter((y) => y.slot !== x) })}>remover</button>
            </p>
          );
        })}
      </div>
    </>
  );
}
