/** 404 animada (vídeo da referência, sem grama, no fundo da landing). Termina congelada com o "404". */
import { useEffect, useRef, useState } from "react";

export function NotFoundScene({ children }: { children: React.ReactNode }) {
  const video = useRef<HTMLVideoElement>(null);
  const [end, setEnd] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (v.ended) return setEnd(true);
    v.muted = true;
    v.play()?.catch(() => setEnd(true)); // autoplay bloqueado: mostra o texto na hora
  }, []);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4" style={{ background: "#faf6ea" }}>
      <video
        ref={video}
        className="w-full max-w-3xl mix-blend-multiply"
        style={{ aspectRatio: "1280 / 620" }}
        src="/404.mp4"
        poster="/404-poster.jpg"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={() => setEnd(true)}
        onError={() => setEnd(true)}
        aria-label="Jesus pastoreando, uma ovelha foge e ele dá de ombros"
      />
      <div className={`text-center transition duration-500 ${end ? "opacity-100" : "invisible scale-75 opacity-0"}`}>
        <p className="text-8xl font-bold text-primary">404</p>
        <p className="mb-4 text-lg" style={{ color: "#4a3524" }}>Essa página se perdeu.</p>
        {children}
      </div>
    </div>
  );
}
