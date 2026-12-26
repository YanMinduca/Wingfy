import { useEffect, useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { LANDING_CSS, LANDING_HTML } from "./landing-content";
import { initLanding } from "./landing-script";

/** Landing de apresentação da Selaiva. Os textos ficam em landing-content.ts. */
export function Landing() {
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const stop = initLanding(root);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a) return;
      const to = a.getAttribute("data-to");
      const href = a.getAttribute("href") ?? "";
      if (to) {
        e.preventDefault();
        navigate({ to: to as "/" });
      } else if (href.startsWith("#") && href.length > 1) {
        e.preventDefault();
        root.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      }
    };
    root.addEventListener("click", onClick);
    return () => {
      stop();
      root.removeEventListener("click", onClick);
    };
  }, [navigate]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: LANDING_CSS }} />
      <div ref={ref} className="lp" dangerouslySetInnerHTML={{ __html: LANDING_HTML }} />
    </>
  );
}
