// @ts-nocheck
// Comportamento da landing (menu, abas, depoimentos, animações de entrada, hover e a abertura com o vídeo da tumba).
// Mesmo código da prévia aprovada; os textos ficam em landing-content.ts.
export function initLanding(root){var L=[];var addEventListener=function(t,f,o){window.addEventListener(t,f,o);L.push([t,f,o])};
var $=function(i){return root.querySelector("#"+i)},RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* menu */
var dd=$("dd"),bt=dd.querySelector("button");
bt.onclick=function(){var o=dd.classList.toggle("open");bt.setAttribute("aria-expanded",o)};
var kd=function(e){if(e.key==="Escape"){dd.classList.remove("open");bt.setAttribute("aria-expanded","false")}};document.addEventListener("keydown",kd);
/* barras */
function fill(root){root.querySelectorAll("[data-w]").forEach(function(b){b.style.width="0";requestAnimationFrame(function(){requestAnimationFrame(function(){b.style.width=b.dataset.w+"%"})})})}
/* abas */
var T=[
{t:"Escalas que se confirmam sozinhas",p:"Monte a escala do mês, avise cada voluntário e acompanhe quem já confirmou presença.",h:"Confirmação por equipe",r:[["L","Louvor","8 de 9",89],["R","Recepção","5 de 7",71],["M","Mídia","3 de 3",100],["D","Diaconia","4 de 6",67]]},
{t:"Eventos com inscrição e ingresso",p:"Abra vagas, receba as inscrições e faça o check-in na porta com QR Code.",h:"Ocupação dos eventos",r:[["A","Acampamento de Jovens","120 de 140",86],["E","Encontro de Casais","96 de 100",96],["C","Culto de Celebração","250 de 250",100],["R","Retiro de Líderes","18 de 40",45]]},
{t:"Visitantes acompanhados de perto",p:"Registre cada visita e veja quem já recebeu contato, quem voltou e quem virou membro.",h:"Caminho do visitante",r:[["1","Primeira visita","28 pessoas",100],["2","Receberam contato","22 pessoas",79],["3","Voltaram ao culto","14 pessoas",50],["4","Viraram membros","7 pessoas",25]]}],
D=6000,cur=0,tm;
var tl=$("tl");
T.forEach(function(x,i){var b=document.createElement("button");b.className="tb";b.setAttribute("role","tab");b.innerHTML="<h3></h3><p></p>";b.querySelector("h3").textContent=x.t;b.querySelector("p").textContent=x.p;b.style.setProperty("--d",D+"ms");b.onclick=function(){go(i,true)};tl.append(b)});
function go(i,manual){cur=(i+T.length)%T.length;
[].forEach.call(tl.children,function(b,k){b.setAttribute("aria-selected",k===cur);b.style.animation="none";void b.offsetWidth;b.style.animation=""});
var x=T[cur],c=$("vc");c.innerHTML="<h4></h4><small>Exemplo de painel</small>";c.querySelector("h4").textContent=x.h;
x.r.forEach(function(r){var d=document.createElement("div");d.className="rw";d.innerHTML='<div><b></b><small></small><div class="bar"><i></i></div></div><span class="tg"></span>';
d.querySelector("b").textContent=r[1];d.querySelector("small").textContent=r[2];d.querySelector("i").dataset.w=r[3];d.querySelector(".tg").textContent=r[3]+"%";c.append(d)});
fill(c);$("ct").textContent=(cur+1)+"/"+T.length;clearTimeout(tm);if(!RM)tm=setTimeout(function(){go(cur+1)},D)}
$("pv").onclick=function(){go(cur-1,true)};$("nx").onclick=function(){go(cur+1,true)};
/* depoimentos */
var Q=[["“Antes a escala vivia em grupo de mensagem. Agora cada voluntário confirma sozinho e a liderança enxerga tudo.”","Nome da pessoa","Cargo · Nome da igreja"],["“A inscrição do retiro, que levava semanas de planilha, ficou resolvida em poucos dias.”","Nome da pessoa","Cargo · Nome da igreja"],["“Pela primeira vez conseguimos acompanhar cada visita até ela se tornar parte da igreja.”","Nome da pessoa","Cargo · Nome da igreja"]],q=0;
function sh(i){q=(i+Q.length)%Q.length;var e=$("dq");e.style.opacity=0;setTimeout(function(){e.textContent=Q[q][0];$("dn").textContent=Q[q][1];$("dr").textContent=Q[q][2];$("dc").textContent=(q+1)+"/"+Q.length;[].forEach.call($("dts").children,function(d,k){d.className=k===q?"on":""});e.style.opacity=1},180)}
Q.forEach(function(){$("dts").append(document.createElement("i"))});var dep=$("depoimentos");
function jump(i){i=(i+Q.length)%Q.length;var r=dep.getBoundingClientRect(),H=dep.offsetHeight-innerHeight;scrollTo({top:scrollY+r.top+H*(i+.5)/Q.length,behavior:"smooth"})}
$("dp").onclick=function(){jump(q-1)};$("dx").onclick=function(){jump(q+1)};
function dsc(){var r=dep.getBoundingClientRect(),vh=innerHeight,H=dep.offsetHeight-vh,a=Math.min(1,Math.max(0,(vh-r.top)/vh)),c=Math.min(1,Math.max(0,r.bottom/vh)),o=Math.min(a,c);o=o*o*(3-2*o);dep.firstElementChild.style.setProperty("--o",o.toFixed(3));if(r.top>vh||r.bottom<0)return;var i=Math.min(Q.length-1,Math.max(0,Math.floor(-r.top/H*Q.length)));if(i!==q)sh(i)}
addEventListener("scroll",dsc,{passive:true});addEventListener("resize",dsc);dsc();sh(0);
var nv=root.querySelector(".nav");function ns(){nv.classList.toggle("sc",scrollY>24)}addEventListener("scroll",ns,{passive:true});ns();
/* estrada ao rolar */
var bn=root.querySelector(".ben");
new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)bn.classList.add("in")})},{threshold:.35}).observe(bn);
/* abas só rodam quando visíveis */
var vis=false;new IntersectionObserver(function(es){vis=es[0].isIntersecting;if(vis)go(cur,false);else clearTimeout(tm)},{threshold:.25}).observe($("abas"));
go(0,true);
var R=[[".hero p.s","up"],[".hero .cta .btn","up"],[".mq>p","up"],[".sec .eb","up"],[".sec h2","up"],[".tb","left"],[".vis","right"],[".sec .cnt","up"],[".dep .note","up"],[".dep .by","up"],[".dep .cnt","up"],[".ben .eb","up"],[".ben h2","up"],[".it","up"],[".fim h2","up"],[".fim p","up"],[".fim .btn","zoom"],["footer .w>div","up"]];
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add("on");io.unobserve(t);setTimeout(function(){t.classList.remove("rv","on");t.style.removeProperty("--i")},1300+(+t.dataset.i||0)*120)}})},{threshold:.15});
R.forEach(function(g,gi){root.querySelectorAll(g[0]).forEach(function(el,i){var k=g[0].indexOf(".hero")===0?gi+2:i;el.classList.add("rv");el.dataset.a=g[1];el.dataset.i=k;el.style.setProperty("--i",k);io.observe(el)})});
/* titulo da abertura: palavras subindo */
var h1=root.querySelector(".hero h1"),ws=h1.textContent.trim().split(/\s+/);h1.setAttribute("aria-label",h1.textContent.trim());h1.textContent="";
ws.forEach(function(w,i){var a=document.createElement("span");a.className="hw";a.setAttribute("aria-hidden","true");var b=document.createElement("span");b.style.setProperty("--k",i);b.textContent=w;a.append(b);h1.append(a);if(i<ws.length-1)h1.append(" ")});
/* hover leve nos textos */
root.querySelectorAll(".hero h1,.hero p.s,h2,.big,.tb h3,.tb p,.it h3,.it p,.eb,.fim p,.dep .q,.rw b,.rw small,.mq>p,footer a,.pn a,.card h4,.by b,.menu>a").forEach(function(el){el.classList.add("hv")});
/* texto que escurece ao rolar */
root.querySelectorAll(".sec h2,.ben h2").forEach(function(e){e.dataset.dk=""});root.querySelectorAll(".fim h2,.fim p").forEach(function(e){e.dataset.dk="inv"});
var DK=[];root.querySelectorAll("[data-dk]").forEach(function(el){var inv=el.dataset.dk==="inv",w=el.textContent.trim().split(/\s+/),sp=[];el.textContent="";
w.forEach(function(x,i){var s=document.createElement("span");s.className="wd";s.textContent=x;el.append(s);if(i<w.length-1)el.append(" ");sp.push(s)});
DK.push({el:el,sp:sp,a:inv?[150,176,158]:[212,201,174],b:inv?[255,255,255]:[43,38,28]})});
function dk(){var vh=innerHeight;DK.forEach(function(o){var r=o.el.getBoundingClientRect(),p=Math.min(1,Math.max(0,(vh*.88-r.top)/(vh*.5+r.height))),n=o.sp.length;
o.sp.forEach(function(s,i){var t=Math.min(1,Math.max(0,p*(n+3)-i));s.style.color="rgb("+o.a.map(function(c,k){return Math.round(c+(o.b[k]-c)*t)}).join(",")+")"})})}
addEventListener("scroll",dk,{passive:true});addEventListener("resize",dk);dk();

/* abertura: vídeo da tumba + imagem que sai de dentro dela */
(function(){
var hero=$("hero"),vd=$("hvid"),cw=hero.querySelector(".cw"),T0=1.9,T1=4,DUR=4,base=null;
var OP=[[1.9,.575,.62],[2.4,.55,.605],[4,.53,.615]];
function cl(x){return Math.min(1,Math.max(0,x))}
function ez(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
function oc(t){for(var i=1;i<OP.length;i++){if(t<=OP[i][0]||i===OP.length-1){var a=OP[i-1],b=OP[i],k=cl((t-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]}}}
function measure(){cw.style.transform="none";var hr=hero.getBoundingClientRect(),r=cw.getBoundingClientRect();base={x:r.left-hr.left+r.width/2,y:r.top-hr.top+r.height/2}}
function frame(t){
 if(!base)measure();
 var hr=hero.getBoundingClientRect(),W=hr.width,H=hr.height,sc=Math.max(W/1280,H/720),ox=(W-1280*sc)*.54,oy=(H-720*sc)*.5,c=oc(Math.max(t,T0));
 var px=ox+c[0]*1280*sc,py=oy+c[1]*720*sc,e=ez(cl((t-T0)/(T1-T0)));
 cw.style.opacity=cl(e*6);
 cw.style.transform="translate3d("+((px-base.x)*(1-e)).toFixed(1)+"px,"+((py-base.y)*(1-e)).toFixed(1)+"px,0) scale("+(.07+.93*e).toFixed(3)+") perspective(1100px) rotateX("+((1-e)*58).toFixed(1)+"deg)"}
function finish(){hero.classList.add("pronto");frame(DUR);hero.classList.add("done");cw.style.opacity=1;cw.style.transform="none"}
function tick(){frame(vd.currentTime);if(!vd.ended&&!vd.paused)requestAnimationFrame(tick)}
// skeleton até o vídeo começar a tocar; se falhar ou demorar 8 s, mostra o pôster
function pronto(){hero.classList.add("pronto")}
vd.addEventListener("playing",pronto);setTimeout(pronto,8000);
vd.addEventListener("play",function(){requestAnimationFrame(tick)});
vd.addEventListener("ended",finish);vd.addEventListener("error",finish);
addEventListener("resize",function(){measure();frame(vd.ended?DUR:vd.currentTime)});
measure();frame(0);
if(RM){vd.autoplay=false;vd.pause();finish()}else{var pr=vd.play();if(pr&&pr.catch)pr.catch(function(){finish()})}
})();

// planos: o card abre e fecha suavemente (pode inverter no meio; sem animação no Reduzir Movimento)
function abrePlano(e){var sm=e.target.closest&&e.target.closest(".pl summary");if(!sm)return;var d=sm.parentNode;if(RM||!d.animate)return;
e.preventDefault();var de=d.offsetHeight,abrir=!d.open||d.classList.contains("fechando");if(d._a)d._a.cancel();d.classList.toggle("fechando",!abrir);
if(abrir)d.open=true;var ate=abrir?d.offsetHeight:sm.offsetHeight+d.clientTop;d.style.overflow="hidden";
d._a=d.animate({height:[de+"px",ate+"px"]},{duration:260,easing:"cubic-bezier(.2,.8,.2,1)"});
d._a.onfinish=function(){if(!abrir)d.open=false;d.classList.remove("fechando");d.style.overflow="";d._a=null};
if(abrir)d.querySelector("ul").animate({opacity:[0,1]},{duration:260})}
root.addEventListener("click",abrePlano);
return function(){root.removeEventListener("click",abrePlano);clearTimeout(tm);L.forEach(function(e){window.removeEventListener(e[0],e[1],e[2])});document.removeEventListener("keydown",kd)}}
