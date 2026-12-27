import { createFileRoute } from "@tanstack/react-router";
import { PublicPage } from "@/components/public/PublicPage";

export const Route = createFileRoute("/sobre")({
  component: () => (
    <PublicPage title="Sobre nós">
      <p>O Selaiva é um sistema de gestão feito para igrejas brasileiras: pessoas, departamentos, escalas, eventos e finanças no mesmo lugar.</p>
      <p>Nosso objetivo é diminuir o trabalho administrativo para que a liderança tenha mais tempo para cuidar das pessoas.</p>
    </PublicPage>
  ),
});
