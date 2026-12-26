import { cn } from "@/lib/utils";

/** Logo da Selaiva. Use `inverted` para deixá-la toda branca em fundos escuros. */
export function SelaivaLogo({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <img
      src="/selaiva-logo.png"
      alt="Selaiva"
      draggable={false}
      className={cn("h-9 w-auto select-none", inverted && "brightness-0 invert", className)}
    />
  );
}
