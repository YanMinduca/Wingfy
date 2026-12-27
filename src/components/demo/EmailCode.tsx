import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Confirmação de e-mail SIMULADA: nada é enviado, o código aparece na tela. */
export function EmailCode({ email, onOk }: { email: string; onOk: () => void }) {
  const [code] = useState(() => String(Math.floor(100000 + Math.random() * 900000)));
  const [typed, setTyped] = useState("");
  const [wrong, setWrong] = useState(false);
  return (
    <div className="mx-auto max-w-sm space-y-3 text-center">
      <h1 className="text-2xl">Confirme seu e-mail</h1>
      <p className="text-sm text-muted-foreground">Demonstração: o código para {email} é <b>{code}</b>.</p>
      <Input inputMode="numeric" maxLength={6} aria-label="Código" value={typed} onChange={(e) => setTyped(e.target.value)} />
      {wrong && <p role="alert" className="text-sm text-destructive">Código incorreto.</p>}
      <Button className="w-full" onClick={() => (typed === code ? onOk() : setWrong(true))}>Confirmar</Button>
    </div>
  );
}
