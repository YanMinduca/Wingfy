/** 404 animada: Jesus chibi pastoreia, uma ovelha foge, ele dá de ombros. */
const HAIR = "#7a5540", SKIN = "#f8d5b8", ROBE = "#fffaf0", SASH = "#6fa8bd", LINE = "#5b3f30";

const Sheep = ({ x, y, flip }: { x: number; y: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} stroke={LINE} strokeWidth="1.5">
    <path d="M-12 12v9M10 12v9" strokeWidth="3" />
    <path d="M-20 4c-9-6-3-18 7-14 3-9 18-9 21-2 10-4 18 7 9 13 5 9-6 17-14 12-6 7-18 5-19-1-6 2-10-3-4-8z" fill="#fffdf4" />
    <ellipse cx="18" cy="0" rx="10" ry="11" fill={SKIN} />
    <ellipse cx="11" cy="-7" rx="7" ry="4" fill="#fffdf4" />
    <path d="M17-1h.1M24-1h.1" strokeWidth="3.5" strokeLinecap="round" />
  </g>
);

const Body = ({ back }: { back?: boolean }) => (
  <g stroke={LINE} strokeWidth="2" strokeLinejoin="round">
    <path d="M-16 218h12M4 218h12" stroke="#8a5a36" strokeWidth="7" strokeLinecap="round" />
    <path d="M-22 150q22-10 44 0l10 64q-32 9-64 0z" fill={ROBE} />
    {back ? <path d="M-22 150l8-3 38 36-3 11z" fill={SASH} /> : <path d="M-26 176h52l2 9h-56z" fill={SASH} />}
  </g>
);

const Arm = ({ d, hx, hy }: { d: string; hx: number; hy: number }) => (
  <g>
    <path d={d} fill="none" stroke={LINE} strokeWidth="15" strokeLinecap="round" />
    <path d={d} fill="none" stroke={ROBE} strokeWidth="11" strokeLinecap="round" />
    <circle cx={hx} cy={hy} r="6.5" fill={SKIN} stroke={LINE} strokeWidth="1.5" />
  </g>
);

const Front = () => (
  <g>
    <path d="M-46 112c-6-78 98-78 92 0 8 22-6 38-14 34h-64c-8 4-22-12-14-34z" fill={HAIR} stroke={LINE} strokeWidth="2" />
    <ellipse cx="0" cy="108" rx="34" ry="36" fill={SKIN} />
    <path d="M-34 108c2 46 66 46 68 0-4 14-12 18-20 15q-14-7-28 0c-8 3-16-1-20-15z" fill={HAIR} />
    <path d="M-36 104c0-42 30-40 36-30 6-10 36-12 36 30-8-18-22-22-36-28-14 6-28 10-36 28z" fill={HAIR} />
    {[-14, 14].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy="105" rx="6" ry="8" fill="#3d2618" /><circle cx={x + 2} cy="101" r="2.4" fill="#fff" />
        <ellipse cx={x * 1.55} cy="119" rx="6" ry="3.5" fill="#f29b8c" opacity=".7" />
      </g>
    ))}
    <path d="M-7 128q7 7 14 0" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </g>
);

const css = `
.nf svg *{transform-box:view-box}
.nf .a{animation:6s forwards}
.nf .back{animation-name:nf-back}.nf .wave{animation-name:nf-wave}.nf .shrug{animation-name:nf-shrug;transform-origin:0 200px}
.nf .run{animation-name:nf-run;animation-timing-function:linear}
.nf .hand{animation:.45s ease-in-out 1.6s 4 alternate nf-hand;transform-origin:22px 158px}
.nf .q{animation-name:nf-q}
.nf .end{animation:.6s 5.6s both nf-end}
@keyframes nf-back{0%,22%{opacity:1}23%,56%{opacity:0}57%,78%{opacity:1}79%,100%{opacity:0}}
@keyframes nf-wave{0%,22%{opacity:0}23%,56%{opacity:1}57%,100%{opacity:0}}
@keyframes nf-shrug{0%,78%{opacity:0;transform:translateY(8px)}79%{opacity:1;transform:translateY(8px)}88%,100%{opacity:1;transform:none}}
@keyframes nf-run{0%,26%{transform:none}30%{transform:translate(12px,-18px)}36%{transform:translate(60px,0)}42%{transform:translate(110px,-18px)}55%,100%{transform:translate(260px,0)}}
@keyframes nf-hand{to{transform:rotate(22deg)}}
@keyframes nf-q{0%,62%{opacity:0}66%,100%{opacity:1}}
@keyframes nf-end{from{opacity:0;transform:scale(.7);visibility:hidden}to{opacity:1;transform:none;visibility:visible}}
@media (prefers-reduced-motion:reduce){.nf .a,.nf .end,.nf .hand{animation-duration:1ms;animation-delay:-1ms;animation-iteration-count:1;animation-fill-mode:forwards}.nf .a{animation-delay:-1ms}}
`;

export function NotFoundScene({ children }: { children: React.ReactNode }) {
  return (
    <div className="nf flex min-h-screen flex-col items-center justify-center gap-4 px-4 md:flex-row" style={{ background: "#faf6ea" }}>
      <style>{css}</style>
      <svg viewBox="-200 40 420 200" className="w-full max-w-xl" role="img" aria-label="Jesus procurando uma ovelha que fugiu">
        <Sheep x={-140} y={196} flip /><Sheep x={-100} y={190} /><Sheep x={-62} y={200} />
        <g className="a run"><Sheep x={75} y={196} /></g>
        <g transform="translate(10 0)">
          <g className="a back">
            <Body back /><Arm d="M-20 158l-10 30" hx={-31} hy={192} /><Arm d="M20 158l10 30" hx={31} hy={192} />
            <path d="M-46 112c-6-78 98-78 92 0 10 24-4 40-16 36q-8 12-18 3-12 12-24 0-10 9-18-3c-12 4-26-12-16-36z" fill={HAIR} stroke={LINE} strokeWidth="2" />
            <path d="M0 68q-16 30-8 70M14 74q16 26 8 60" fill="none" stroke={LINE} strokeWidth="1.5" opacity=".5" />
          </g>
          <g className="a wave" opacity="0">
            <Body /><Arm d="M-20 158l-10 30" hx={-31} hy={192} /><Front />
            <g className="hand"><Arm d="M22 160l24-8 6-22" hx={53} hy={124} /></g>
          </g>
          <g className="a shrug" opacity="0">
            <Body /><Arm d="M-20 152l-18 24-22-12" hx={-64} hy={159} /><Arm d="M20 152l18 24 22-12" hx={64} hy={159} /><Front />
          </g>
          <text className="a q" opacity="0" x="48" y="72" fontSize="48" fontWeight="800" fill="#f2b51d" stroke={LINE} strokeWidth="1.5">?</text>
        </g>
      </svg>
      <div className="end text-center">
        <p className="text-8xl font-bold text-primary">404</p>
        <p className="mb-4 text-lg" style={{ color: "#4a3524" }}>Essa página se perdeu.</p>
        {children}
      </div>
    </div>
  );
}
