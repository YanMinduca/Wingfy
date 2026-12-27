import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { leaveChurch, pending, setPending } from "@/lib/acting";
import { churches, load, notice, save } from "@/lib/platform-demo";
import { getPlan } from "@/lib/plans";

export function SupportCommit({ churchId }: { churchId: number }) {
  const [changes, setChanges] = useState(pending);
  const [what, setWhat] = useState("");
  const [why, setWhy] = useState("");
  const church = churches(load()).find((c) => c.id === churchId);
  useEffect(() => {
    const sync = () => setChanges(pending());
    window.addEventListener("selaiva:pending", sync);
    return () => window.removeEventListener("selaiva:pending", sync);
  }, []);
  if (!church) return null;

  const importFile = async (file?: File) => {
    if (!file) return;
    const XLSX = await import("xlsx");
    const book = XLSX.read(await file.arrayBuffer());
    const rows = XLSX.utils.sheet_to_json<unknown[]>(book.Sheets[book.SheetNames[0]!]!, { header: 1 });
    const names = rows.slice(1).map((r) => String(r[0] ?? "").trim()).filter(Boolean);
    const { data } = await supabase.from("members").select("id");
    const room = (getPlan(church.plan)!.limits.people ?? Infinity) - (data?.length ?? 0);
    if (names.length > room) return alert(`Há ${Math.max(0, room)} vagas no plano e o arquivo traz ${names.length} nomes. Nada foi importado.`);
    for (const full_name of names) await supabase.from("members").insert({ full_name, status: "membro_ativo", approval_status: "aprovado" });
    window.location.reload();
  };
  const send = () => {
    if (!what.trim() || !why.trim()) return;
    const s = load();
    save({ ...s, notices: [notice(churchId, `A equipe de suporte alterou: ${what}. Motivo: ${why}. Itens: ${changes.join("; ")}`), ...s.notices], log: [`${new Date().toLocaleString("pt-BR")} · ${church.name}: ${what}`, ...s.log] });
    setPending([]); setWhat(""); setWhy("");
  };

  return (
    <section className="mb-6 space-y-2 rounded-xl border-2 border-primary bg-card p-4 text-sm print:hidden">
      <p className="font-semibold">Você está no painel de {church.name} como Equipe de suporte</p>
      <label className="block">Importar membros (CSV ou Excel, nomes na 1ª coluna, com cabeçalho): <input type="file" accept=".csv,.xlsx,.xls" onChange={(e) => void importFile(e.target.files?.[0])} /></label>
      {changes.length > 0 && (
        <div className="space-y-2 rounded-lg border p-3">
          <p className="font-semibold">{changes.length} alteração(ões) para enviar</p>
          <ul className="max-h-32 overflow-y-auto text-muted-foreground">{changes.map((c, i) => <li key={i}>{c}</li>)}</ul>
          <Input placeholder="O que você alterou?" value={what} onChange={(e) => setWhat(e.target.value)} />
          <Textarea placeholder="Por que alterou?" value={why} onChange={(e) => setWhy(e.target.value)} />
          <Button size="sm" onClick={send}>Enviar para a igreja</Button>
        </div>
      )}
      <Button size="sm" variant="outline" disabled={changes.length > 0} onClick={leaveChurch}>Voltar ao painel do CEO</Button>
    </section>
  );
}
