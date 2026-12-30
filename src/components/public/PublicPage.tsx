import type { ReactNode } from "react";

const LINKS = [["/#planos", "Planos"], ["/faq", "Perguntas"], ["/sobre", "Sobre nós"], ["/contato", "Fale conosco"]];
const LEGAL = [["/termos", "Termos"], ["/privacidade", "Privacidade"]];
const Links = ({ items = LINKS }) => <>{items.map(([h, l]) => <a key={h} href={h} className="hover:underline">{l}</a>)}</>;

export function PublicPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="text-white" style={{ background: "#1f3d2b" }}>
        <div className="mx-auto max-w-5xl px-4">
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4 text-sm">
            <a href="/" className="mr-auto"><img src="/selaiva-logo.png" alt="Selaiva" className="h-7 brightness-0 invert" /></a>
            <Links />
            <a href="/auth">Entrar</a>
            <a href="/cadastro" className="rounded-md bg-primary px-4 py-2 font-semibold">Criar minha igreja</a>
          </nav>
          <h1 className="py-12 text-4xl md:text-5xl" style={{ color: "#fff" }}>{title}</h1>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-10 text-lg leading-relaxed [&_details]:shadow-sm [&_section]:rounded-xl [&_section]:border [&_section]:bg-card [&_section]:p-5 [&_section]:shadow-sm [&>p]:rounded-xl [&>p]:border [&>p]:bg-card [&>p]:p-5">{children}</main>
      <footer className="flex flex-wrap justify-center gap-5 border-t p-6 text-sm text-muted-foreground"><Links items={[...LINKS, ...LEGAL]} /></footer>
    </div>
  );
}
