import { PasswordInput } from "@/components/PasswordInput";
import { TURNSTILE_KEY, Turnstile } from "@/components/Turnstile";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ResendConfirmation } from "@/components/auth/ResendConfirmation";
import { ForgotPasswordCard } from "@/components/auth/ForgotPasswordCard";
import { PrivacyConsent } from "@/components/auth/PrivacyConsent";
import { privacyConsentMetadata } from "@/lib/privacy";
import { recordSend } from "@/lib/resend-limit";
import { Label } from "@/components/ui/label";
import { demoEmail } from "@/lib/demo";
import { PLANS, type PlanId } from "@/lib/plans";
import { hasBackend } from "@/lib/backend";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/integrations/supabase/demo-client";
import { SelaivaLogo } from "@/components/brand/SelaivaLogo";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { next?: string | undefined; mode?: "up" | undefined } => ({
    next: typeof s['next'] === 'string' && /^\/eventos\/[a-z0-9-]+$/.test(s['next']) ? s['next'] : undefined,
    mode: s['mode'] === 'up' ? 'up' : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Entrar — Selaiva" },
      { name: "description", content: "Acesse o painel da sua igreja no Selaiva." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { next, mode: initialMode } = Route.useSearch();
  const [mode, setMode] = useState<"in" | "up" | "forgot">(initialMode ?? "in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(hasBackend ? "" : DEMO_EMAIL);
  const [password, setPassword] = useState(hasBackend ? "" : DEMO_PASSWORD);
  const [captcha, setCaptcha] = useState("");
  const [attempt, setAttempt] = useState(0); // o token do Turnstile só vale uma vez
  const [loading, setLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  const navigate = useNavigate();
  const redirectTo = typeof window === "undefined" ? "" : window.location.origin + (next ?? "/painel");

  async function enterAs(plan: PlanId) {
    await supabase.auth.signInWithPassword({ email: demoEmail(plan), password: DEMO_PASSWORD });
    window.location.assign("/painel");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (mode === "up" && !accepted) {
      toast.error(
        "Para criar a conta, marque que você leu e concorda com a Política de Privacidade.",
      );
      return;
    }
    setLoading(true);
    try {
      if (TURNSTILE_KEY && hasBackend && !captcha) throw new Error("Confirme que você não é um robô.");
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken: captcha } });
        if (error) throw error;
        navigate({ to: next ?? '/painel' });
      } else {
        const { data: signed, error } = await supabase.auth.signUp({
          email,
          password,
          options: { captchaToken: captcha, emailRedirectTo: window.location.origin + (next ?? "/painel"), data: { full_name: name, ...privacyConsentMetadata() } },
        });
        if (error) throw error;
        if (signed.session && next) {
          toast.success("Conta criada!");
          navigate({ to: next });
          return;
        }
        toast.success("Conta criada! Confira seu e-mail para confirmar o cadastro.");
        recordSend(email, { resend: false });
        setPendingEmail(email);
        setMode("in");
      }
    } catch (err) {
      setCaptcha("");
      setAttempt((n) => n + 1);
      const message = err instanceof Error ? err.message : "Erro ao entrar";
      if (/email not confirmed/i.test(message)) {
        setPendingEmail(email);
        toast.error("Confirme seu e-mail antes de entrar. Enviamos um link para a sua caixa de entrada.");
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  }

  if (mode === "forgot") {
    return (
      <ForgotPasswordCard email={email} onEmailChange={setEmail} onBack={() => setMode("in")} />
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-primary-soft px-4">
      <div className="w-full max-w-sm rounded-3xl border bg-card p-8 shadow-soft">
        <Link to="/" className="font-display text-xl text-foreground">
          <SelaivaLogo />
        </Link>
        <h1 className="mt-6 text-2xl text-foreground">{mode === "in" ? "Entrar" : "Criar conta"}</h1>
        {!hasBackend && (
          <div role="note" className="mt-4 rounded-xl border border-primary/30 bg-primary-soft p-3 text-sm text-foreground">
            <p className="font-semibold">Modo demonstração</p>
            <p className="mt-1 text-muted-foreground">
              O login é de teste: qualquer e-mail e senha entram. Os campos já vêm preenchidos com <span className="font-medium text-foreground">{DEMO_EMAIL}</span>.
            </p>
          </div>
        )}
        {!hasBackend && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {PLANS.map((p) => (
              <Button key={p.id} type="button" variant="outline" onClick={() => enterAs(p.id)}>
                Demo {p.name}
              </Button>
            ))}
          </div>
        )}
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === "up" && (
            <div className="space-y-1.5">
              <Label htmlFor="name">Nome completo</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pw">Senha</Label>
            <PasswordInput id="pw" meter={mode === "up"} minLength={mode === "up" ? 8 : 6} required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div>
            <Turnstile key={`${mode}-${attempt}`} onToken={setCaptcha} />
          </div>
          {mode === "up" && <PrivacyConsent checked={accepted} onCheckedChange={setAccepted} />}
          {mode === "in" && (
            <div className="-mt-1 text-right">
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={() => setMode("forgot")}
              >
                Esqueci minha senha
              </button>
            </div>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Aguarde..." : mode === "in" ? "Entrar" : "Criar conta"}
          </Button>
        </form>
        {/* Conta sem igreja só para quem vem de um evento; os demais criam a igreja em /cadastro. */}
        {next || initialMode === "up" ? (
          <button type="button" className="mt-4 w-full text-center text-sm text-muted-foreground hover:text-foreground" onClick={() => setMode(mode === "in" ? "up" : "in")}>
            {mode === "in" ? "Não tem conta? Criar conta" : "Já tem conta? Entrar"}
          </button>
        ) : (
          <p className="mt-4 text-center text-sm text-muted-foreground">
            Ainda não tem uma igreja?{" "}
            <Link to="/cadastro" className="font-semibold text-primary hover:underline">
              Criar minha igreja
            </Link>
          </p>
        )}
        {pendingEmail && <ResendConfirmation email={pendingEmail} redirectTo={redirectTo} />}
      </div>
    </div>
  );
}
