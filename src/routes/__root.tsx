import { NotFoundScene } from "@/components/public/NotFoundScene";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";
import "@/lib/pwa";
import { installStaleChunkGuard, isChunkLoadError, reloadForNewVersion } from "@/lib/stale-chunk";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

installStaleChunkGuard();

function NotFoundComponent() {
  return (
    <NotFoundScene>
      <Link to="/" className="inline-block rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground">Voltar</Link>
    </NotFoundScene>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  // Versão antiga do site aberta (arquivo que saiu do servidor num deploy): recarrega sozinho uma vez.
  const stale = isChunkLoadError(error);
  useEffect(() => {
    if (stale) {
      reloadForNewVersion();
      return;
    }
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error, stale]);
  if (stale) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md text-center">
          <h1 className="text-xl font-semibold text-foreground">Nova versão do site</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            O site foi atualizado enquanto esta página estava aberta. Atualizando para a versão nova…
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Atualizar agora
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-foreground">Esta página não carregou</h1>
        <p className="mt-2 text-sm text-muted-foreground">Algo deu errado. Tente novamente.</p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Tentar novamente
        </button>
      </div>
    </div>
  );
}

const SUPABASE_ORIGIN = (import.meta.env['VITE_SUPABASE_URL'] as string | undefined) ?? "";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Selaiva" },
      { name: "description", content: "Selaiva — plataforma de administração para igrejas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#2f5bd8" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Selaiva" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
    ],
    links: [
      { rel: "manifest", href: "/manifest.webmanifest" },
      // Abre a conexão com o Supabase (API e fotos) enquanto o JavaScript ainda carrega.
      ...(SUPABASE_ORIGIN ? [{ rel: "preconnect", href: SUPABASE_ORIGIN, crossOrigin: "anonymous" as const }] : []),
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400&family=Allura&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "icon", href: "/favicon.ico", sizes: "any" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <OrigemDoToque />
      <Toaster />
    </QueryClientProvider>
  );
}

/** Guarda onde foi o último toque, para os diálogos nascerem dali. */
function OrigemDoToque() {
  useEffect(() => {
    const guarda = (e: PointerEvent) => {
      const st = document.documentElement.style;
      st.setProperty("--toque-x", `${e.clientX - window.innerWidth / 2}px`);
      st.setProperty("--toque-y", `${e.clientY - window.innerHeight / 2}px`);
    };
    window.addEventListener("pointerdown", guarda, true);
    return () => window.removeEventListener("pointerdown", guarda, true);
  }, []);
  return null;
}
