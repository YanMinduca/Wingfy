import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/public/PublicPage";

const QA = [
  ["Existe plano gratuito?", "Sim, para até 30 pessoas, com recursos limitados e anúncios discretos."],
  ["Posso mudar de plano?", "Sim. Ao descer de plano, seus dados não são apagados; novos cadastros ficam limitados."],
  ["Como funciona o plano anual?", "Você paga o equivalente a 10 meses e usa 12."],
  ["Consigo trazer meus membros?", "A partir do Essencial, por planilha CSV ou Excel. No Profissional e no Premium há migração assistida, após avaliação."],
  ["Como peço ajuda?", "Pela central de ajuda ou pela página de contato. O canal de suporte depende do plano."],
];
export const Route = createFileRoute("/faq")({
  component: () => (
    <PublicPage title="Perguntas frequentes">
      {QA.map(([q, a]) => <details key={q} className="rounded-xl border bg-card p-4"><summary className="font-semibold">{q}</summary><p className="mt-2">{a}</p></details>)}
    </PublicPage>
  ),
});
