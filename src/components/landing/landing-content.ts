// Textos e estilos da landing da Selaiva (estilos escopados em .lp). Edite os textos em LANDING_HTML.
export const LANDING_CSS = `
@import url("https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap");
.lp{--navy:#2b261c;--pri:#2f6b46;--pri2:#5a9a6e;--sky:#ece3cb;--soft:#f1eadb;--bd:#e3d8bf;--mut:#7b6f58;--ok:#2f6b46;--okb:#e0ecd5;--hov:#1d4ed8;--pad:max(20px,env(safe-area-inset-left,0px));box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
.lp,.lp *{box-sizing:border-box}
.lp{scroll-behavior:smooth}
.lp{margin:0;background:#faf6ea;color:var(--navy);font:400 18px/1.6 'Newsreader',Georgia,serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
.lp a{color:inherit;text-decoration:none}
.lp button{font-family:inherit}
.lp :focus-visible{outline:3px solid var(--pri2);outline-offset:3px}
.lp .w{max-width:1160px;margin:0 auto;padding:0 var(--pad)}
.lp .btn{display:inline-flex;align-items:center;gap:8px;border-radius:6px;padding:13px 24px;font-weight:600;font-size:15px;border:1.5px solid transparent;cursor:pointer;transition:transform .15s,background .2s}

.lp .pri{background:var(--pri);color:#fff}
.lp .pri:hover{background:#245438}
.lp .out{border-color:var(--bd);background:#fffdf7}
.lp .out:hover{background:var(--soft)}
.lp /* nav */
.nav{position:fixed;top:0;left:0;right:0;z-index:40;color:#fff;background:rgba(250,246,234,0);-webkit-backdrop-filter:blur(0);backdrop-filter:blur(0);border-bottom:1px solid transparent}
.lp .nav.sc{color:var(--navy);background:rgba(250,246,234,.38);-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);border-bottom-color:rgba(255,255,255,.4);box-shadow:0 10px 30px -22px rgba(43,38,28,.6)}
.lp .nav:not(.sc) .menu>a:hover,.lp .nav:not(.sc) .dd>button:hover{background:rgba(255,255,255,.16)}
.lp .nav .w{display:flex;align-items:center;height:64px;gap:12px}
.lp .logo img{display:block;height:30px;width:auto}
.lp .nav:not(.sc) .logo img,.lp .logo img.inv{filter:brightness(0) invert(1)}
.lp .logo{display:flex;align-items:center;gap:10px;font-weight:700;font-size:19px}
.lp .menu{display:none;gap:6px;flex:1}
.lp .menu>a,.lp .dd>button{background:none;border:0;font-size:14px;font-weight:500;padding:10px 12px;border-radius:6px;cursor:pointer;color:inherit}
.lp .ch{display:inline-block;width:6px;height:6px;border:solid currentColor;border-width:0 1.5px 1.5px 0;transform:rotate(45deg) translateY(-2px);margin-left:6px}
.lp .menu>a:hover,.lp .dd>button:hover{background:var(--soft)}
.lp .dd{position:relative}
.lp .dd .pn{position:absolute;top:100%;left:0;width:520px;background:#fffdf7;border:1px solid var(--bd);border-radius:8px;padding:18px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;box-shadow:0 24px 50px -20px rgba(43,38,28,.3);opacity:0;visibility:hidden;transform:translateY(6px);transition:.18s}
.lp .dd:hover .pn,.lp .dd.open .pn,.lp .dd:focus-within .pn{opacity:1;visibility:visible;transform:none}
.lp .pn b{display:block;font-size:12px;color:var(--mut);font-weight:600;margin-bottom:6px}
.lp .pn a{display:block;font-size:14px;padding:5px 0}
.lp .pn a:hover{color:var(--pri)}
.lp .na{display:flex;gap:6px;align-items:center;margin-left:auto}
.lp .na .l{font-size:14px;font-weight:500;padding:10px 8px}
.lp .na .btn{padding:10px 14px;font-size:14px}
.lp /* hero */
.hero{position:relative;isolation:isolate;overflow:hidden;color:#fff;display:flex;min-height:100vh;min-height:100svh;background:#1b140c;--hov:#9bbcff}
.lp .hvid,.lp .shade{position:absolute;inset:0;width:100%;height:100%}
.lp .hvid{object-fit:cover;object-position:54% 50%;z-index:0}
.lp .shade{z-index:1;background:linear-gradient(180deg,rgba(24,17,9,.8) 0%,rgba(24,17,9,.42) 36%,rgba(24,17,9,.08) 60%,rgba(24,17,9,.5) 100%)}
.lp .fim,.lp footer{--hov:#bcd8ff}
.lp .hero .w{position:relative;z-index:2;display:flex;flex-direction:column;justify-content:space-between;gap:28px;width:100%;padding-top:92px;padding-bottom:max(24px,env(safe-area-inset-bottom))}
.lp .hero .sk{position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(100deg,#1b140c 30%,#3a2e1e 50%,#1b140c 70%) 0 0/250% 100%;animation:lp-sk 1.4s linear infinite;transition:opacity .3s,visibility .3s}
.lp .hero.pronto .sk{opacity:0;visibility:hidden;animation:none}
@keyframes lp-sk{from{background-position:100% 0}to{background-position:-50% 0}}
@media(prefers-reduced-motion:reduce){.lp .hero .sk{animation:none!important}}
.lp .hero .cw{position:relative;z-index:3;width:min(100%,420px);opacity:0;will-change:transform,opacity}
.lp .hero .jesus{display:block;width:auto;height:auto;max-width:100%;max-height:46svh;margin:0 auto;-webkit-mask-image:linear-gradient(#000 82%,transparent);mask-image:linear-gradient(#000 82%,transparent)}
.lp .hero.done .jesus{animation:lp-fl 6s ease-in-out infinite}
.lp .hero h1{font-size:clamp(36px,8.4vw,76px);line-height:1.04;letter-spacing:-.015em;font-weight:500;margin:0;color:#fff;text-shadow:0 2px 20px rgba(0,0,0,.4)}
.lp .hw{display:inline-block;overflow:hidden;vertical-align:top;padding:0 .06em .14em;margin:0 -.06em -.14em}
.lp .hw>span{display:inline-block;transform:translateY(115%);animation:lp-wr 1s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:calc(var(--k)*100ms + .25s)}
@keyframes lp-wr{to{transform:none}}
.lp .hero p.s{font-size:17px;color:#f6efdf;max-width:34em;margin:20px 0 30px}
.lp .hero .out{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.6);color:#fff}
.lp .hero .out:hover{background:rgba(255,255,255,.24)}
.lp .cta{display:flex;gap:12px;flex-wrap:wrap}
.lp .card{background:#fffdf7;border:1px solid var(--bd);border-radius:8px;padding:18px;box-shadow:0 30px 60px -28px rgba(47,107,70,.45);animation:lp-fl 6s ease-in-out infinite}
@keyframes lp-fl{50%{transform:translateY(-10px)}}
.lp .card h4{margin:0 0 2px;font-size:15px}
.lp .card small{color:var(--mut);font-size:13px}
.lp .rw{display:flex;align-items:center;gap:12px;padding:11px 0;border-top:1px solid var(--bd)}
.lp .rw:first-of-type{border-top:0}
.lp .av{flex:none;width:38px;height:38px;border-radius:6px;background:var(--soft);color:var(--pri);display:grid;place-items:center;font-weight:600}
.lp .rw div{flex:1;min-width:0}
.lp .rw b{display:block;font-size:14px;font-weight:600}
.lp .rw small{font-size:12.5px}
.lp .tg{font-size:12px;font-weight:600;border-radius:4px;padding:3px 9px;background:var(--soft);color:var(--pri)}
.lp .tg.ok{background:var(--okb);color:var(--ok)}
.lp .bar{height:7px;border-radius:2px;background:var(--soft);overflow:hidden;margin-top:6px}
.lp .bar i{display:block;height:100%;width:0;background:var(--pri);transition:width 1.1s cubic-bezier(.2,.7,.2,1)}
.lp /* faixa */
.mq{border-bottom:1px solid var(--bd);padding:22px 0;overflow:hidden;white-space:nowrap}
.lp .mq p{margin:0 0 12px;text-align:center;font-size:13px;color:var(--mut);font-weight:500}
.lp .mq div{display:flex;width:max-content;gap:48px;animation:lp-m 40s linear infinite;color:#85764f;font-weight:500;font-size:22px}
@keyframes lp-m{to{transform:translateX(-50%)}}
.lp /* abas */
.sec{padding:72px 0}
.lp .eb{color:var(--pri);font-weight:600;font-size:14px;margin:0 0 10px}
.lp h2{font-size:clamp(30px,4.2vw,48px);line-height:1.12;letter-spacing:-.02em;font-weight:500;margin:0;max-width:20ch}
.lp .tabs{display:grid;grid-template-columns:1fr;gap:28px;margin-top:36px;align-items:start}
.lp .tb{border:0;border-top:1px solid var(--bd);background:none;width:100%;text-align:left;padding:22px 0;cursor:pointer;position:relative;color:var(--navy)}
.lp .tb h3{margin:0;font-size:20px;font-weight:600;color:var(--mut);transition:color .2s}
.lp .tb[aria-selected=true] h3{color:var(--navy)}
.lp .tb p{margin:10px 0 0;color:var(--mut);max-height:0;overflow:hidden;opacity:0;transition:max-height .4s,opacity .4s}
.lp .tb[aria-selected=true] p{max-height:140px;opacity:1}
.lp .tb::after{content:"";position:absolute;left:0;top:-1px;height:2px;width:0;background:var(--pri)}
.lp .tb[aria-selected=true]::after{animation:lp-pg var(--d,6s) linear forwards}
@keyframes lp-pg{to{width:100%}}
.lp .vis{background:linear-gradient(160deg,var(--sky),#cfdcc0);border-radius:8px;padding:20px;min-height:0;position:relative;overflow:hidden}
.lp .vis::before{content:"";position:absolute;inset:auto -10% -30% -10%;height:60%;background:#fffdf7;opacity:.25;clip-path:polygon(0 100%,18% 40%,32% 70%,52% 10%,72% 60%,86% 35%,100% 100%)}
.lp .vis .card{position:relative;animation:none}
.lp .cnt{display:flex;align-items:center;gap:14px;margin-top:20px;color:var(--mut);font-size:14px;font-weight:500}
.lp .cnt button{width:36px;height:36px;border:1px solid var(--bd);border-radius:6px;background:#fffdf7;cursor:pointer;color:var(--navy)}
.lp /* depoimentos */
.dep{position:relative;height:260vh}
.lp .dep .pin{position:sticky;top:0;height:100vh;display:grid;place-items:center;overflow:hidden}
.lp .dep .bgc{position:absolute;inset:0;background:url(/nuvens.jpg) center/cover no-repeat;will-change:clip-path,transform;clip-path:inset(calc((1 - var(--o,0))*50%) 0 round calc((1 - var(--o,0))*24px));transform:scale(calc(1.14 - .14*var(--o,0)))}
.lp .dep .bgc::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(255,255,255,.18),rgba(20,60,35,.25))}
.lp .dep .dc{position:relative;opacity:clamp(0,calc(var(--o,0)*2.2 - 1.1),1);transform:translateY(calc((1 - var(--o,0))*40px));width:min(860px,calc(100% - 40px));background:rgba(255,253,247,.88);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.6);border-radius:8px;padding:clamp(26px,4.5vw,60px);box-shadow:0 40px 80px -40px rgba(20,60,35,.7)}
.lp .hint{position:absolute;left:0;right:0;bottom:calc(22px + env(safe-area-inset-bottom,0px));display:flex;justify-content:center;opacity:clamp(0,calc(var(--o,0)*2.2 - 1.1),1);pointer-events:none}
.lp .hint span{display:inline-flex;align-items:center;gap:10px;background:rgba(255,253,247,.9);color:var(--navy);font-weight:600;font-size:15px;border-radius:6px;padding:9px 16px;box-shadow:0 14px 30px -16px rgba(20,60,35,.8)}
.lp .hint i{width:9px;height:9px;border:solid var(--pri);border-width:0 2px 2px 0;transform:rotate(45deg);animation:lp-bn 1.6s ease-in-out infinite}
@keyframes lp-bn{0%,100%{transform:rotate(45deg) translate(0,-2px)}50%{transform:rotate(45deg) translate(4px,2px)}}
.lp .dots{display:flex;gap:8px;margin-top:22px}
.lp .dots i{width:28px;height:3px;border-radius:2px;background:var(--bd);transition:width .5s,background .5s}
.lp .dots i.on{width:48px;background:var(--pri)}
.lp .dep .q{font-size:clamp(22px,3vw,32px);line-height:1.35;letter-spacing:-.02em;font-weight:500;max-width:30ch;margin:24px 0;transition:opacity .3s}
.lp .dep .by{display:flex;align-items:center;gap:12px;font-size:14px}
.lp .dep .by b{display:block}
.lp .note{display:inline-block;font-size:12px;font-weight:600;color:var(--pri);background:#fffdf7;border:1px dashed var(--pri2);border-radius:4px;padding:3px 9px}
.lp /* beneficios */
.ben{position:relative;padding:72px 0}
.lp .ben .rd{display:none;position:absolute;left:0;right:0;top:230px;height:140px;width:100%}
.lp .ben .rd path{fill:none;stroke:var(--pri);stroke-width:3;stroke-dasharray:1;stroke-dashoffset:1;stroke-linecap:round;transition:stroke-dashoffset 2.4s cubic-bezier(.5,0,.3,1)}
.lp .ben.in .rd path{stroke-dashoffset:0}
.lp .g3{display:grid;grid-template-columns:1fr;gap:16px;margin-top:36px;position:relative}
.lp .it{background:#fffdf7;border:1px solid var(--bd);border-radius:8px;padding:26px}
.lp .it h3{margin:0 0 8px;font-size:19px}
.lp .it p{margin:0;color:var(--mut);font-size:15px}
.lp .chip{display:none;position:absolute;background:#fffdf7;border:1px solid var(--bd);border-radius:6px;padding:7px 14px;font-size:13px;font-weight:600;box-shadow:0 12px 28px -14px rgba(47,107,70,.5);opacity:0;transform:translateY(12px) scale(.95);transition:.5s}
.lp .ben.in .chip{opacity:1;transform:none;transition-delay:var(--t)}
.lp .chip::before{content:"";display:inline-block;width:8px;height:8px;border-radius:2px;background:var(--pri);margin-right:8px}
.lp /* fim */
.fim{position:relative;background:var(--pri);color:#fff;overflow:hidden;padding:80px 0 76px}
.lp .fim::before{content:"";position:absolute;inset:0;background:radial-gradient(rgba(255,255,255,.32) 1.4px,transparent 1.6px) 0 0/12px 12px;clip-path:polygon(0 100%,0 62%,14% 38%,26% 58%,44% 14%,60% 50%,74% 30%,100% 66%,100% 100%);opacity:.8}
.lp .fim .w{position:relative}
.lp .fim h2{max-width:16ch;color:#fff}
.lp .fim p{max-width:34em;opacity:.9;margin:18px 0 30px;font-size:18px}
.lp .fim .btn{background:#fffdf7;color:var(--pri)}
.lp .fim .btn:hover{background:var(--soft)}
.lp footer{background:#2b261c;color:#d8cdb2;padding:44px 0;font-size:14px}
.lp footer .w{display:flex;flex-wrap:wrap;gap:30px;justify-content:space-between}
.lp footer b{display:block;color:#fff;margin-bottom:8px}
.lp footer a{display:block;padding:3px 0}
.lp footer a:hover{color:#fff}
.lp :where(a,button,.btn,.tg,.rw,.card,.pill,.it,.chip,.vis){transition:color .3s,background-color .3s,border-color .3s,box-shadow .3s,transform .3s}
.lp .big{font-size:clamp(28px,4.4vw,56px);line-height:1.16;letter-spacing:-.02em;font-weight:500;max-width:24em;margin:0}
.lp .wd{transition:color .25s}
.lp .rw small{display:block}
.lp .hv{transition:transform .35s ease,color .35s ease,-webkit-text-stroke-color .35s ease;transform-origin:left center}
.lp .hv:hover{transform:scale(1.04);color:var(--hov)}
.lp .hv:hover .wd{color:var(--hov)!important}
.lp .it:hover{transform:translateY(-6px);box-shadow:0 22px 40px -22px rgba(47,107,70,.5)}
.lp,.lp *,.lp *::before,.lp *::after{transition-duration:.5s!important;transition-timing-function:cubic-bezier(.2,.7,.2,1)!important}
.lp .rv{opacity:0;transition:opacity 1s cubic-bezier(.2,.7,.2,1),transform 1s cubic-bezier(.2,.7,.2,1);transition-delay:calc(var(--i,0)*120ms)}
.lp .rv[data-a=up]{transform:translateY(56px)}
.lp .rv[data-a=left]{transform:translateX(-40px)}
.lp .rv[data-a=right]{transform:translateX(40px)}
.lp .rv[data-a=zoom]{transform:scale(.9)}
.lp .rv.on{opacity:1;transform:none}
.lp .rw{animation:lp-rwin .6s cubic-bezier(.2,.7,.2,1) both}
.lp .rw:nth-child(3){animation-delay:.12s}
.lp .rw:nth-child(4){animation-delay:.24s}
.lp .rw:nth-child(5){animation-delay:.36s}
.lp .rw:nth-child(6){animation-delay:.48s}
@keyframes lp-rwin{from{opacity:0;transform:translateX(-18px)}}
.lp .dd .pn>div{opacity:0;transform:translateY(8px);transition:.35s}
.lp .dd:hover .pn>div,.lp .dd.open .pn>div,.lp .dd:focus-within .pn>div{opacity:1;transform:none}
.lp .dd .pn>div:nth-child(2){transition-delay:.08s}
.lp .dd .pn>div:nth-child(3){transition-delay:.16s}
.lp .nav .w>*{animation:lp-ni .7s cubic-bezier(.2,.7,.2,1) both}
.lp .nav .w>*:nth-child(2){animation-delay:.1s}
.lp .nav .w>*:nth-child(3){animation-delay:.2s}
@keyframes lp-ni{from{opacity:0;transform:translateY(-12px)}}
.lp .mq div span{transition:color .2s}
.lp .mq div span:hover{color:var(--pri)}
@media(min-width:861px){.lp .logo img{height:38px}
.lp .nav .w{height:68px;gap:28px}
.lp .menu{display:flex}
.lp .na{gap:8px}
.lp .na .l{padding:10px 12px}
.lp .na .btn{padding:13px 24px;font-size:15px}
.lp .hero .w{display:grid;grid-template-columns:.95fr 1.05fr;align-items:center;gap:56px;padding-top:120px;padding-bottom:90px}
.lp .hero .cw{grid-column:1;grid-row:1;width:100%;justify-self:center}
.lp .hero .jesus{max-height:min(76svh,680px)}
.lp .hero .tx{grid-column:2;grid-row:1}
.lp .hero .shade{background:linear-gradient(270deg,rgba(24,17,9,.84) 0%,rgba(24,17,9,.46) 40%,rgba(24,17,9,.04) 70%),linear-gradient(0deg,rgba(24,17,9,.5),transparent 40%)}
.lp .hero p.s{font-size:18px}
.lp .sec{padding:104px 0}
.lp .tabs{grid-template-columns:1fr 1.1fr;gap:56px;margin-top:52px}
.lp .vis{padding:34px;min-height:430px}
.lp .dep{height:300vh}
.lp .ben{padding:112px 0}
.lp .ben .rd{display:block}
.lp .chip{display:block}
.lp .g3{grid-template-columns:repeat(3,1fr);gap:28px;margin-top:150px}
.lp .fim{padding:120px 0 110px}
}
.lp .btn:active{transform:scale(.96);transition-duration:.15s!important}
@media(prefers-reduced-motion:reduce){.lp .mq div,.lp .card,.lp .hero.done .jesus,.lp .hint i,.lp .tb::after{animation:none!important}
.lp *,.lp *::before,.lp *::after{transition-duration:1ms!important;transition-delay:0ms!important;animation-duration:1ms!important;animation-delay:0ms!important}
.lp .btn:active{transform:none}
}
`;

export const LANDING_HTML = `
<header class="nav"><div class="w">
  <a class="logo" href="/" data-to="/" aria-label="Selaiva"><img src="/selaiva-logo.png" alt="Selaiva"></a>
  <nav class="menu" aria-label="Principal">
    <div class="dd" id="dd"><button type="button" aria-expanded="false" aria-haspopup="true">Recursos <span class="ch"></span></button>
      <div class="pn"><div><b>Rotina</b><a href="#abas">Escalas</a><a href="#abas">Eventos</a><a href="#abas">Avisos</a></div><div><b>Pessoas</b><a href="#abas">Membros</a><a href="#abas">Visitantes</a><a href="#abas">Oração</a></div><div><b>Gestão</b><a href="#abas">Finanças</a><a href="#abas">Permissões</a><a href="#abas">Relatórios</a></div></div></div>
    <a href="#caminho">Por que o Selaiva</a><a href="#depoimentos">Igrejas</a><a href="#planos">Planos</a>
  </nav>
  <div class="na"><a class="l" href="/auth" data-to="/auth">Entrar</a><a class="btn pri" href="/cadastro" data-to="/cadastro">Criar minha igreja</a></div>
</div></header>

<section class="hero" id="hero">
  <video class="hvid" id="hvid" muted playsinline preload="auto" aria-hidden="true" poster="/tumba-poster.jpg" src="/tumba.mp4"></video><div class="sk" aria-hidden="true"></div>
  <div class="shade"></div>
  <div class="w">
    <div class="tx">
      <h1>Organize a sua igreja de domingo a domingo.</h1>
      <p class="s">Escalas, eventos, finanças e visitantes no mesmo lugar, para a liderança gastar o tempo com as pessoas e não com planilhas.</p>
      <div class="cta"><a class="btn pri" href="/cadastro" data-to="/cadastro">Criar minha igreja</a><a class="btn out" href="#abas">Ver como funciona</a></div>
    </div>
    <div class="cw"><img class="jesus" src="/jesus-selaiva.webp" width="930" height="960" alt="Jesus de óculos escuros mostrando o painel do Selaiva no celular"></div>
  </div>
</section>

<div class="mq"><p>Para todos os ministérios da sua igreja</p><div aria-hidden="true"><span>Louvor</span><span>Recepção</span><span>Mídia</span><span>Jovens</span><span>Casais</span><span>Diaconia</span><span>Infantil</span><span>Intercessão</span><span>Louvor</span><span>Recepção</span><span>Mídia</span><span>Jovens</span><span>Casais</span><span>Diaconia</span><span>Infantil</span><span>Intercessão</span></div></div>

<section class="sec stm"><div class="w"><p class="big" data-dk>Uma igreja organizada tem mais tempo para o que importa: acolher quem chega, acompanhar quem precisa e servir com alegria.</p></div></section>

<section class="sec" id="abas"><div class="w">
  <p class="eb">A rotina inteira da igreja</p><h2>Cada área com o que precisa para funcionar.</h2>
  <div class="tabs">
    <div role="tablist" id="tl"></div>
    <div><div class="vis"><div class="card" id="vc"></div></div>
      <div class="cnt"><button type="button" id="pv" aria-label="Anterior">‹</button><span id="ct">1/3</span><button type="button" id="nx" aria-label="Próximo">›</button></div></div>
  </div>
</div></section>

<section class="dep" id="depoimentos"><div class="pin"><div class="bgc"></div><div class="dc">
  <span class="note">Exemplo: troque pelo depoimento real de uma igreja</span>
  <p class="q" id="dq"></p>
  <div class="by"><span><b id="dn"></b><span id="dr"></span></span></div>
  <div class="cnt"><button type="button" id="dp" aria-label="Anterior">‹</button><span id="dc">1/3</span><button type="button" id="dx" aria-label="Próximo">›</button></div>
  <div class="dots" id="dts" aria-hidden="true"></div>
</div><div class="hint" aria-hidden="true"><span>Continue rolando<i></i></span></div></div></section>

<section class="ben" id="caminho"><div class="w">
  <p class="eb">Menos burocracia, mais cuidado</p><h2>O caminho da igreja fica mais leve.</h2>
  <svg class="rd" viewBox="0 0 1440 140" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 100C200 20 380 150 620 80S1000 10 1200 90 1380 60 1440 40"/></svg>
  <span class="chip" style="left:8%;top:210px;--t:.4s">Escala publicada</span><span class="chip" style="left:34%;top:290px;--t:.9s">Inscrição confirmada</span><span class="chip" style="left:60%;top:200px;--t:1.4s">Aviso enviado</span><span class="chip" style="left:82%;top:280px;--t:1.9s">Visita registrada</span>
  <div class="g3">
    <div class="it"><h3>Domingo sem correria</h3><p>Escalas prontas e confirmadas antes do culto, com aviso automático para cada voluntário.</p></div>
    <div class="it"><h3>Informação sempre em dia</h3><p>Membros, inscrições e lançamentos financeiros atualizados em um único cadastro.</p></div>
    <div class="it"><h3>Mais tempo para as pessoas</h3><p>Menos tempo cobrando planilha e mais tempo acompanhando quem chegou e quem precisa de cuidado.</p></div>
  </div>
</div></section>

<section class="fim" id="planos"><div class="w">
  <h2>Cuide das pessoas. O caminho a gente organiza.</h2>
  <p>Crie o espaço da sua igreja em poucos minutos e convide a equipe para começar.</p>
  <a class="btn" href="/cadastro" data-to="/cadastro">Criar minha igreja</a>
</div></section>

<footer><div class="w">
  <div><a class="logo" href="/" data-to="/" aria-label="Selaiva"><img src="/selaiva-logo.png" alt="Selaiva"></a><p style="margin:10px 0 0;max-width:26ch">Administração de igrejas, sem complicação.</p></div>
  <div><b>Produto</b><a href="#abas">Recursos</a><a href="#planos">Planos</a><a href="/auth" data-to="/auth">Entrar</a></div>
  <div><b>Legal</b><a href="/termos" data-to="/termos">Termos</a><a href="/privacidade" data-to="/privacidade">Privacidade</a></div>
  <div style="align-self:end">© 2026 Selaiva</div>
</div></footer>
`;
