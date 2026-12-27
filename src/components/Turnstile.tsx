import { useEffect, useRef } from "react";
import { hasBackend } from "@/lib/backend";

/** Chave de TESTE do Cloudflare (sempre aprova), usada só na demonstração. */
export const TURNSTILE_KEY: string = import.meta.env["VITE_TURNSTILE_SITE_KEY"] || (hasBackend ? "" : "1x00000000000000000000AA");
type Api = { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void };

export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!TURNSTILE_KEY) return;
    let id: string | undefined;
    const api = () => (window as unknown as { turnstile?: Api }).turnstile;
    if (!document.getElementById("cf-turnstile")) {
      const s = document.createElement("script");
      s.id = "cf-turnstile"; s.async = true;
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      document.head.appendChild(s);
    }
    const timer = window.setInterval(() => {
      if (!api() || !box.current) return;
      window.clearInterval(timer);
      id = api()!.render(box.current, { sitekey: TURNSTILE_KEY, callback: onToken, "expired-callback": () => onToken("") });
    }, 200);
    return () => { window.clearInterval(timer); if (id) api()?.remove(id); };
  }, []);
  return <div ref={box} />;
}
