import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/public/PublicPage";

/** MINUTA: revisar com advogado antes de publicar. */
const T = [
  ["Serviço", "Sistema online de gestão para igrejas, contratado por plano, com os limites indicados na página de planos."],
  ["Conta", "Quem cadastra a igreja declara ter autorização para isso e é responsável pelos acessos que criar."],
  ["Pagamento", "Planos pagos são cobrados por mês ou por ano. Condições de cobrança e reembolso serão informadas antes da contratação."],
  ["Dados", "A igreja é responsável pelos dados de membros que cadastra e deve ter base legal para tratá-los, conforme a LGPD."],
  ["Suporte", "A equipe de suporte pode acessar o painel da igreja para atender um pedido, registrando o que alterou e o motivo."],
  ["Cancelamento", "O cancelamento pode ser pedido a qualquer momento. Os dados ficam disponíveis para exportação conforme o plano."],
];
export const Route = createFileRoute("/termos")({
  component: () => <PublicPage title="Termos de uso">{T.map(([h, p]) => <section key={h}><h2 className="text-xl">{h}</h2><p>{p}</p></section>)}</PublicPage>,
});
