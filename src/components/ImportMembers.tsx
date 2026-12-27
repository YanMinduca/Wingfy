import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { downloadXls } from "@/lib/export";

const HEAD = ["Nome completo", "Telefone", "E-mail"];
const SAMPLE = [["Maria da Silva", "(12) 90000-0001", "maria@exemplo.com"], ["José Santos", "(12) 90000-0002", ""]];

export function ImportMembers({ limit, onDone }: { limit: number | null; onDone: () => void }) {
  const [msg, setMsg] = useState("");
  const send = async (file?: File) => {
    if (!file) return;
    try {
      const XLSX = await import("xlsx");
      const book = XLSX.read(await file.arrayBuffer(), { raw: true, codepage: 65001 });
      const rows = XLSX.utils.sheet_to_json<unknown[]>(book.Sheets[book.SheetNames[0]!]!, { header: 1 }).slice(1)
        .map((r) => ({ full_name: String(r[0] ?? "").trim(), phone: String(r[1] ?? "").trim() || null, email: String(r[2] ?? "").trim() || null, status: "membro_ativo", approval_status: "aprovado" }))
        .filter((r) => r.full_name);
      if (!rows.length) return setMsg("Nenhum nome encontrado. Confira o modelo.");
      const { data } = await supabase.from("members").select("id");
      if (limit !== null && (data?.length ?? 0) + rows.length > limit) return setMsg("O arquivo ultrapassa o limite do plano. Nada foi importado.");
      const { error } = await supabase.from("members").insert(rows as never);
      if (error) throw error;
      setMsg(`${rows.length} membros importados.`);
      onDone();
    } catch { setMsg("Não foi possível importar. Confira o arquivo e tente de novo."); }
  };
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="outline">Importar membros</Button></DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Importar membros</DialogTitle></DialogHeader>
        <ol className="list-decimal pl-5 text-sm"><li>Baixe o modelo.</li><li>Preencha uma pessoa por linha, sem mudar a ordem das colunas. Só o nome é obrigatório.</li><li>Apague os exemplos, salve em Excel ou CSV e envie.</li></ol>
        <div className="overflow-x-auto"><table className="w-full border text-xs"><tbody>{[HEAD, ...SAMPLE].map((r, i) => <tr key={i} className={i ? "" : "font-semibold"}>{r.map((c, j) => <td key={j} className="border p-1">{c}</td>)}</tr>)}</tbody></table></div>
        <Button variant="secondary" onClick={() => downloadXls("modelo-membros", [HEAD, ...SAMPLE], "Membros")}>Baixar modelo</Button>
        <input type="file" accept=".csv,.xlsx,.xls" aria-label="Arquivo" onChange={(e) => { void send(e.target.files?.[0]); e.target.value = ""; }} />
        <p role="status" className="text-sm">{msg}</p>
      </DialogContent>
    </Dialog>
  );
}
