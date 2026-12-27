import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";

export function PasswordInput({ meter, ...props }: ComponentProps<typeof Input> & { meter?: boolean }) {
  const [show, setShow] = useState(false);
  const v = String(props.value ?? "");
  const score = [v.length >= 8, v.length >= 12, /[a-z]/.test(v) && /[A-Z]/.test(v), /\d/.test(v), /[^A-Za-z0-9]/.test(v)].filter(Boolean).length;
  return (
    <>
      <div className="relative">
        <Input {...props} type={show ? "text" : "password"} className="pr-10" />
        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-label={show ? "Ocultar" : "Exibir"} onClick={() => setShow(!show)}>
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {meter && v && (
        <p className="text-xs text-muted-foreground" aria-live="polite">
          <progress className="mr-2 h-1.5 w-28" max={5} value={score} />
          Força: {v.length < 8 || score < 3 ? "fraca" : score < 4 ? "média" : "forte"}
        </p>
      )}
    </>
  );
}
