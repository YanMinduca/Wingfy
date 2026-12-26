import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/landing/Landing";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Selaiva — administração de igrejas sem complicação" },
      {
        name: "description",
        content:
          "Escalas, eventos, finanças, membros e visitantes da sua igreja em um só lugar. Crie o espaço da sua igreja em poucos minutos.",
      },
    ],
  }),
  component: Landing,
});
