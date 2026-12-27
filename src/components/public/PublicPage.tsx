import type { ReactNode } from "react";

const LINKS = [["/", "Início"], ["/faq", "Perguntas"], ["/sobre", "Sobre nós"], ["/contato", "Contato"], ["/termos", "Termos"], ["/privacidade", "Privacidade"]];
export function PublicPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="mx-auto min-h-screen max-w-2xl space-y-5 px-4 py-10">
      <nav className="flex flex-wrap gap-4 text-sm text-primary">{LINKS.map(([h, l]) => <a key={h} href={h}>{l}</a>)}</nav>
      <h1 className="text-4xl">{title}</h1>
      {children}
    </main>
  );
}
