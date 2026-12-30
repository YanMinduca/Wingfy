import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Markdown } from "@/components/site/Markdown";
import { publicChurchSite } from "@/lib/church-site";
import { safeLink } from "@/lib/site-content";

export const Route = createFileRoute("/i/$slug")({ component: ChurchPage });

const box = "mx-auto max-w-4xl px-5 py-12";

function ChurchPage() {
  const { slug } = Route.useParams();
  const { data, isLoading } = useQuery({ queryKey: ["church-site", slug], queryFn: () => publicChurchSite(slug) });
  if (isLoading) return <p className={box}>Carregando...</p>;
  if (!data) return <p className={box}>Igreja não encontrada.</p>;
  const c = data.content;
  const links = [["WhatsApp", c.whatsappUrl], ["Instagram", c.instagramUrl], ["Facebook", c.facebookUrl], ["YouTube", c.youtubeUrl]] as const;
  const head = c.template === "claro" ? "bg-muted text-foreground text-center" : c.template === "escuro" ? "bg-neutral-950 text-white" : "bg-primary text-primary-foreground";
  const nav = [["inicio", c.navHome, true], ["sobre", c.navAbout, !!c.aboutText], ["cultos", c.navServices, c.schedule.length > 0], ["oracao", c.navPrayer, true],
    ["contribuicao", c.navContribution, true], ["contato", c.navContact, true]] as const;
  return (
    <main className={`min-h-screen bg-background text-foreground ${c.template === "escuro" ? "dark" : ""}`}>
      <nav className="flex flex-wrap justify-center gap-4 border-b p-3 text-sm">
        {nav.map(([id, label, show]) => show && <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>
      <header id="inicio" className={head}>
        <div className={`${box} space-y-4 py-24`}>
          <p className="text-sm tracking-widest">{c.heroEyebrow}</p>
          <h1 className="text-4xl font-bold md:text-6xl">{c.heroTitle}</h1>
          <p className="text-xl">{c.tagline}</p>
          <Markdown>{c.heroText}</Markdown>
          <a href={`/eventos?igreja=${data.slug}`} className="inline-block rounded-full bg-background px-5 py-3 text-foreground">Ver eventos</a>
        </div>
      </header>
      {c.aboutText && <section id="sobre" className={box}><h2 className="mb-3 text-2xl font-semibold">{c.aboutTitle}</h2><Markdown>{c.aboutText}</Markdown></section>}
      {c.photos.length > 0 && (
        <section className={`${box} grid gap-4 sm:grid-cols-2`}>
          {c.photos.map((p) => <figure key={p.url}><img src={p.url} alt={p.caption} loading="lazy" className="w-full rounded-2xl" /><figcaption>{p.caption}</figcaption></figure>)}
        </section>
      )}
      {c.schedule.length > 0 && (
        <section id="cultos" className={box}><h2 className="mb-3 text-2xl font-semibold">{c.servicesTitle}</h2>
          <ul className="space-y-2">{c.schedule.map((s, i) => <li key={i} className="rounded-xl border p-4"><b>{s.day} · {s.time}</b> — {s.name}</li>)}</ul>
        </section>
      )}
      <section id="oracao" className={`${box} space-y-3`}>
        <h2 className="text-2xl font-semibold">{c.prayerTitle}</h2>
        <Markdown>{c.prayerText}</Markdown>
        <Link to="/auth" className="inline-block rounded-full bg-primary px-5 py-3 text-primary-foreground">{c.prayerCta}</Link>
        <p className="text-sm text-muted-foreground">{c.prayerPrivacy}</p>
      </section>
      <section id="contribuicao" className={`${box} space-y-3`}>
        <h2 className="text-2xl font-semibold">{c.contributionTitle}</h2>
        <Markdown>{c.contributionText}</Markdown>
        {c.pixKeys.length > 0 && <h3 className="font-semibold">{c.pixTitle}</h3>}
        {c.pixKeys.map((p) => <div key={p.key} className="break-all">{p.label}: <b>{p.key}</b> ({p.recipient}){p.qrCode && <img src={p.qrCode} alt={`QR Code Pix ${p.label}`} className="w-48" />}</div>)}
        {c.methods.length > 0 && <h3 className="font-semibold">{c.methodsTitle}</h3>}
        {c.methods.map((m, i) => <div key={i} className="rounded-xl border p-4"><b>{m.title}</b><Markdown>{m.details}</Markdown>{safeLink(m.url) && <a href={safeLink(m.url)} className="underline">Abrir</a>}</div>)}
        {c.pixKeys.length + c.methods.length === 0 && <p>{c.contributionEmpty}</p>}
      </section>
      <footer id="contato" className={`${box} space-y-2 border-t`}>
        <p>{[c.address, c.city, c.phone, c.email].filter(Boolean).join(" · ")}</p>
        <p className="flex gap-4">{links.map(([n, u]) => safeLink(u) && <a key={n} href={safeLink(u)} className="underline">{n}</a>)}</p>
        <Link to="/auth" className="underline">{c.navPanel}</Link>
      </footer>
    </main>
  );
}
