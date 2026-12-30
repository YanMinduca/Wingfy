import { BlockGate } from "@/components/site/ChurchExtras";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Users,
  UserRoundPlus,
  Wallet,
  HandCoins,
  ShieldCheck,
  LogOut,
  UserCircle,
  Heart,
  Settings,
  Network,
  CalendarDays,
  Bell,
  CalendarClock,
  Building2,
  ScrollText,
  Trash2,
  DatabaseBackup,
} from "lucide-react";
import { LifeBuoy, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAccess } from "@/hooks/use-access";
import { useDeptAccess } from "@/hooks/use-departments";
import { ROLE_LABELS } from "@/lib/church";
import { purgeStorageTrash } from "@/lib/storage-trash";
import { forgetPushDevice, syncPush } from "@/lib/push";
import { PushPrompt } from "@/components/push/PushPrompt";
import { InstallPrompt } from "@/components/pwa/InstallApp";
import { Navigate, useRouterState } from "@tanstack/react-router";
import { DemoLocked, DemoPlanBar } from "@/components/demo/DemoPlanBar";
import { PAGE_FEATURE, demoPlanOf } from "@/lib/demo";
import { hasFeature } from "@/lib/plans";
import { SupportCommit } from "@/components/ceo/SupportCommit";
import { actingId } from "@/lib/acting";
import { churchOf, churches, load } from "@/lib/platform-demo";
import { CEO_EMAIL } from "@/lib/ceo-demo";
import { hasBackend } from "@/lib/backend";
import { SelaivaLogo } from "@/components/brand/SelaivaLogo";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [{ title: "Painel — Selaiva" }, { name: "robots", content: "noindex" }],
  }),
  component: PanelLayout,
});

function PanelLayout() {
  const { can, isFullAccess, isCeo, roles, email } = useAccess();
  const { canViewPage: canViewDepartments } = useDeptAccess();
  const qc = useQueryClient();
  const navigate = useNavigate();

  // Arquivos de coisas apagadas (comprovantes, fotos trocadas...) saem de verdade do armazenamento
  useEffect(() => {
    void purgeStorageTrash();
    const t = setInterval(() => void purgeStorageTrash(), 3 * 60 * 1000);
    return () => clearInterval(t);
  }, []);

  // Mostra "Escalas" no menu só para quem participa de algum departamento (voluntário, líder ou liderança)
  const shiftDepts = useQuery({
    queryKey: ["shift-departments"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("shift_departments");
      if (error) throw error;
      return data ?? [];
    },
  });

  // Aparelho que já aceitou notificações: renova o registro (e passa para quem está logado agora)
  useEffect(() => {
    void syncPush().catch(() => undefined);
  }, []);

  const items = [
    { to: "/painel", label: "Visão geral", icon: LayoutDashboard, show: true },
    { to: "/painel/ceo", label: "Painel do CEO", icon: Building2, show: isCeo },
    { to: "/painel/meu-cadastro", label: "Meu cadastro", icon: UserCircle, show: true },
    {
      to: "/painel/oracao",
      label: "Pedidos de oração",
      icon: Heart,
      show: can("view_prayer_requests"),
    },
    { to: "/painel/membros", label: "Membros", icon: Users, show: can("view_members") },
    { to: "/painel/visitantes", label: "Visitantes", icon: UserRoundPlus, show: can("view_members") },
    { to: "/painel/departamentos", label: "Departamentos", icon: Network, show: canViewDepartments },
    { to: "/painel/eventos", label: "Eventos", icon: CalendarDays, show: can("manage_events") || can("verify_event_payments") || can("checkin_events") || can("issue_event_invites") },
    { to: "/painel/financeiro", label: "Financeiro", icon: Wallet, show: can("view_finance") },
    {
      to: "/painel/permissoes",
      label: "Usuários e permissões",
      icon: ShieldCheck,
      show: isFullAccess || can("manage_permissions"),
    },
    { to: "/painel/escalas", label: "Escalas", icon: CalendarClock, show: (shiftDepts.data?.length ?? 0) > 0 },
    { to: "/painel/notificacoes", label: "Avisos (notificações)", icon: Bell, show: can("send_push") },
    { to: "/painel/site", label: "Editar site", icon: Settings, show: can("edit_site") },
    { to: "/painel/atividades", label: "Registro de atividades", icon: ScrollText, show: isCeo },
    { to: "/painel/lixeira", label: "Lixeira", icon: Trash2, show: isFullAccess || roles.includes("admin") },
    { to: "/painel/backup", label: "Backup", icon: DatabaseBackup, show: isFullAccess || roles.includes("admin") },
  ] as const;

  const path = useRouterState({ select: (s) => s.location.pathname });
  const acting = !hasBackend && email === CEO_EMAIL ? actingId() : 0;
  const ceoMode = hasBackend ? isCeo : email === CEO_EMAIL && !acting;
  const platform = hasBackend ? null : load();
  const demoPlan = !platform || ceoMode ? null : acting ? churches(platform).find((c) => c.id === acting)!.plan : demoPlanOf(email);
  const latest = platform && !ceoMode && !acting ? platform.notices.find((n) => n.church === 0 || n.church === churchOf(email, platform).id) : undefined;
  const allowed = (to: string) => !demoPlan || !PAGE_FEATURE[to] || hasFeature(demoPlan, PAGE_FEATURE[to]);

  const hash = useRouterState({ select: (s) => s.location.hash });

  // Troca a animação só quando a tela nova já carregou
  const page = useRouterState({ select: (s) => (s.resolvedLocation ?? s.location).pathname });

  // No celular o menu rola para o lado: mantém o item aberto à vista
  const menu = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = menu.current;
    const item = nav?.querySelector<HTMLElement>('[data-ativo="true"]') ?? nav?.querySelector<HTMLElement>('a[data-status="active"]');
    if (nav && item) nav.scrollTo?.({ left: item.offsetLeft - (nav.clientWidth - item.offsetWidth) / 2 });
  }, [path, hash, ceoMode, shiftDepts.data]);

  async function signOut() {
    await qc.cancelQueries();
    // Antes de sair: este aparelho deixa de receber os avisos desta conta
    await forgetPushDevice().catch(() => undefined);
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-secondary/40 md:flex print:bg-background">
      <aside className="print:hidden border-b bg-sidebar md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r">
        <div className="flex h-full flex-col p-5">
          <Link to="/painel" className="font-display text-lg font-extrabold text-foreground">
            <SelaivaLogo />
          </Link>
          <nav ref={menu} aria-label="Painel" className="relative mt-4 flex gap-1 max-md:-mx-5 max-md:overflow-x-auto max-md:scroll-smooth max-md:px-5 max-md:[scrollbar-width:none] max-md:[&>a]:shrink-0 max-md:[&>a]:whitespace-nowrap max-md:[&::-webkit-scrollbar]:hidden md:mt-6 md:flex-col">
            {!ceoMode && !acting && <Link to="/painel/suporte" className="flex min-w-0 max-md:min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground"><LifeBuoy className="h-4 w-4 max-md:hidden" />Suporte e avisos</Link>}
            {ceoMode && (
              <>
                {([["geral", "Dashboard"], ["igrejas", "Igrejas"], ["financeiro", "Financeiro"], ["assinaturas", "Assinaturas"], ["suporte", "Suporte"], ["usuarios", "Usuários"], ["site", "Site e agenda"]] as const).map(([h, l]) => (
                  <Link key={h} to="/painel/ceo" hash={h} data-ativo={path === "/painel/ceo" && (hash || "geral") === h} className={`flex items-center transition-colors min-w-0 max-md:min-h-11 rounded-lg px-3 py-2 text-sm ${path === "/painel/ceo" && (hash || "geral") === h ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground" : "text-muted-foreground"}`}>{l}</Link>
                ))}
                <Link to="/painel/backup" className="flex items-center min-w-0 max-md:min-h-11 rounded-lg px-3 py-2 text-sm text-muted-foreground">Backup</Link>
              </>
            )}
            {items
              .filter((i) => !ceoMode && i.show && !(demoPlan && i.to === "/painel/ceo"))
              .map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  activeOptions={{ exact: true }}
                  className="flex min-w-0 max-md:min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
                  activeProps={{
                    className: "bg-sidebar-accent text-sidebar-accent-foreground font-semibold",
                  }}
                >
                  <Icon className="h-4 w-4 max-md:hidden" />
                  {label}
                  {!allowed(to) && <Lock className="ml-auto h-3 w-3 shrink-0 opacity-40" aria-label="Não incluído no plano" />}
                </Link>
              ))}
          </nav>
          <div className="mt-auto hidden space-y-3 pt-6 text-sm md:block">
            <div>
              <p className="truncate text-foreground">{email}</p>
              <p className="text-xs text-muted-foreground">
                {roles.map((r) => ROLE_LABELS[r]).join(", ")}
              </p>
            </div>
            <button
              onClick={signOut}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4" /> Sair
            </button>
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-x-clip p-4 md:p-10">
        {!hasBackend && (
          <p role="status" className="mb-6 rounded-lg border border-primary/30 bg-primary-soft px-4 py-2 text-sm text-foreground print:hidden">
            <strong>Modo demonstração:</strong> dados de exemplo, sem banco de dados. O que você criar ou alterar vale só até recarregar a página.
          </p>
        )}
        <InstallPrompt />
        <PushPrompt />
        {acting > 0 && <SupportCommit churchId={acting} />}
        {latest && <Link to="/painel/suporte" className="mb-4 block rounded-xl border border-primary bg-primary-soft p-3 text-sm">{latest.text}</Link>}
        {demoPlan && !acting && <DemoPlanBar planId={demoPlan} />}
        {ceoMode && path !== "/painel/ceo" && path !== "/painel/backup" ? (
          <Navigate to="/painel/ceo" replace />
        ) : demoPlan && ((!acting && !allowed(path)) || path === "/painel/ceo") ? (
          <DemoLocked planId={demoPlan} />
        ) : (
          <div key={page} className="pagina">
            <BlockGate><Outlet /></BlockGate>
          </div>
        )}
        <button
          onClick={signOut}
          className="mt-10 flex items-center gap-2 text-sm text-muted-foreground md:hidden"
        >
          <LogOut className="h-4 w-4" /> Sair
        </button>
      </main>
    </div>
  );
}
