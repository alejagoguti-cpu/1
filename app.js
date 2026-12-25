/* Cada escena es un render o foto real con su mapa de profundidad (img/x.webp + img/x-d.webp).
   Para cambiar textos, enlaces o puntos de paso, edita PROJECTS y SHOTS. Coordenadas de puntos: 0 a 1 desde arriba a la izquierda. */
const WEB = 'https://alejagoguti-cpu.github.io/';
const SHOTS = {
  barrio:{n:'El barrio',go:[['aerea',.52,.42,'Acercarse al hotel']]},
  aerea:{n:'Desde el aire',go:[['plaza',.56,.66,'Bajar a la plaza'],['corte',.3,.3,'Ver por dentro']]},
  plaza:{n:'La plaza',go:[['sala',.565,.6,'Entrar al hotel']]},
  corte:{n:'El piso abierto',go:[['suite',.83,.55,'Entrar a la suite'],['doble',.45,.24,'Habitación doble']]},
  sala:{n:'La sala',go:[['suite',.9,.42,'Pasar a la suite']]},
  suite:{n:'La suite',go:[['sala',.5,.46,'Ir a la sala'],['bano',.95,.45,'Ver el baño']]},
  doble:{n:'Habitación doble',go:[['bano',.93,.3,'Ver el baño']]},
  bano:{n:'El baño',go:[['doble',.6,.32,'Volver a la habitación']]},
  'namay-conjunto':{n:'La finca hoy',go:[['namay-dia',.45,.77,'Entrar a la habitación']]},
  'namay-dia':{n:'Antes y proyecto',vs:'namay-hoy',go:[]},
  'namay-noche':{n:'De noche',go:[['namay-escritorio',.93,.55,'Ver el escritorio']]},
  'namay-escritorio':{n:'El escritorio',go:[['namay-noche',.28,.55,'Volver a la habitación']]},
  rivers:{n:'La terraza',go:[['pano',.8,.62,'Pararse en la plaza']]},
  pano:{n:'La plaza en 360°',pano:1,go:[]},
  kennedy:{n:'Kennedy',go:[]}, tierra:{n:'La isla',go:[]}, torre:{n:'Torre Suites',go:[]},
};
const PROJECTS = [
  {id:'inicio',shots:['plaza'],h:'Entra a los lugares que diseño',p:'Soy Alejandra, arquitecta. Mueve la mirada, acércate y pasa de un espacio a otro.',start:1},
  {id:'fontana',nav:'La Fontana',h:'Hotel La Fontana',where:'Bogotá. Con BACO Studio',p:'Del barrio a la habitación: el hotel completo en un modelo digital. Sigue los círculos para recorrerlo.',shots:['aerea','barrio','plaza','corte','sala','suite','doble','bano'],acts:[['Caminar el Salón VIP','hlf-salon-vip/'],['Cambiar materiales','hlf-piso2/']]},
  {id:'namay',nav:'Hacienda Namay',h:'Hacienda Namay',where:'Albán, Cundinamarca',p:'Remodelación de una finca de descanso. Desliza la línea para comparar la habitación de hoy con el proyecto.',shots:['namay-dia','namay-noche','namay-escritorio','namay-conjunto'],acts:[['Ver la presentación','hacienda-namay-presentacion/']]},
  {id:'rivers',nav:'Rivers Mall',h:'Rivers Mall',where:'Cúcuta',p:'Terrazas y espacio público para el clima de la ciudad. En la plaza puedes girar en todas las direcciones.',shots:['rivers','pano'],acts:[['Volar sobre el lote','rivers-cucuta/']]},
  {id:'kennedy',nav:'Kennedy',h:'Simulador Kennedy',where:'Bogotá. Con Ana Sofía Casas y Juan José Trujillo',p:'¿Qué pasaría si…? Seis simulaciones de la localidad a quince años, con y sin propuesta.',shots:['kennedy'],acts:[['Abrir el simulador','simulador-kennedy/'],['Ver el video','simulador-kennedy-video/']]},
  {id:'tierrabomba',nav:'Tierra Bomba',h:'Tierra Bomba',where:'Tesis de grado. Con Ana Casas',p:'Cómo adaptar una isla que pierde su costa, con escenarios de erosión a 10, 20 y 30 años.',shots:['tierra'],acts:[['Explorar la tesis','tierra-bomba-interactivo/']]},
  {id:'mas',nav:'Más trabajo',h:'Más trabajo',shots:['torre'],list:[
    ['Torre Suites','Propuesta BIM, con BACO Studio','BACOHLF-2/','torre'],['Biblioteca BIM','Familias de Revit','HLF-familias-MEP/','bano'],['Bavaria Común','Un territorio, dos futuros','bavaria-comun/','kennedy'],
    ['La ciudad como sistema','Sistemas sociotécnicos','ciudad-sistema-sociotecnico/'],['Análisis territorial','Modelación urbana','analisis-territorial-urbano/']]},
];
const $ = id => document.getElementById(id), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (t,p={},...k) => { const e = Object.assign(document.createElement(t),p); e.append(...k); return e; };
const clamp = (v,a,b) => Math.min(b,Math.max(a,v)), small = Math.min(innerWidth,innerHeight)*(devicePixelRatio||1) < 1000 && innerWidth < 1000;
const file = k => `img/${k}${small && k!=='pano' ? '-m' : ''}.webp`;
let P = 0, cur = null, prev = null, wipe = .5;

/* ---------- imágenes en la GPU ---------- */
const c = $('c'), gl = c.getContext('webgl2',{antialias:false,powerPreference:'high-performance'});
const cache = {};
const load = src => new Promise((ok,no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
function upload(im){ const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); return t; }
let blank;
function get(k){ return cache[k] ??= (async () => { const s = SHOTS[k]||{}; const [a,b] = await Promise.all([load(file(k)), s.pano ? null : load(`img/${k}-d.webp`)]);
  let px = null; if (b) { const q = el('canvas',{width:96,height:64}), g = q.getContext('2d',{willReadFrequently:true}); g.drawImage(b,0,0,96,64); px = g.getImageData(0,0,96,64).data; }
  return {k, img:upload(a), dep:b?upload(b):blank, asp:a.width/a.height, pano:s.pano?1:0, at:(x,y)=>px?px[(clamp(y*64|0,0,63)*96+clamp(x*96|0,0,95))*4]/255:.5}; })(); }

/* ---------- sombreador: camina por la profundidad de la foto ---------- */
const FS = `#version 300 es
precision highp float; precision highp sampler2D;
uniform sampler2D Ai,Ad,Bi,Bd,Vi,Vd; uniform vec2 r,m,pan; uniform vec3 a,b; uniform vec4 za,zb; uniform float mix_,wipe,vs,va; uniform vec3 look;
out vec4 o;
vec2 cover(float s){ float w=r.x/r.y; return w>s?vec2(1.,s/w):vec2(w/s,1.); }
vec3 shot(sampler2D I,sampler2D D,vec2 u,float asp,vec4 z){
  vec2 S=cover(asp)/1.07, C=.5+pan*(1.-S)*.5; vec2 q=u-.5, f=z.xy; float d=1.,st=1./36.,last=0.; vec2 p=q,pl=q;
  for(int i=0;i<37;i++){ p=f+(q-f)/(1.+z.z*(.75+.6*d))-m*(d-.35); float h=texture(D,p*S+C).r;
    if(h>=d){ float e=h-d, k=e/max(e+last,1e-4); p=mix(p,pl,i>0?k:0.); break; } last=d-h; pl=p; d-=st; }
  return texture(I,p*S+C).rgb; }
vec3 pano(sampler2D I,vec2 u){ vec2 q=(u*2.-1.)*vec2(r.x/r.y,1.)*look.z; vec3 v=normalize(vec3(q,-1.)); float c=cos(look.y),s=sin(look.y); v.yz=mat2(c,s,-s,c)*v.yz; float yaw=atan(v.x,-v.z)+look.x;
  return textureLod(I,vec2(fract(yaw/6.28318),asin(clamp(v.y,-1.,1.))/3.14159+.5),0.).rgb; }
void main(){ vec2 u=gl_FragCoord.xy/r; vec3 A=vec3(0),B=vec3(0);
  if(mix_<1.) A=a.y>.5?pano(Ai,u):shot(Ai,Ad,u,a.x,za);
  if(mix_>0.) B=b.y>.5?pano(Bi,u):shot(Bi,Bd,u,b.x,zb);
  if(vs>.5&&u.x<wipe) B=shot(Vi,Vd,u,va,zb);
  vec3 k=mix(A,B,mix_); k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.; o=vec4(k,1); }`;
const U = {}; let ready = false;
function initGL(){ const p = gl.createProgram(); for (const [t,s] of [[gl.VERTEX_SHADER,`#version 300 es\nin vec2 p;void main(){gl_Position=vec4(p,0,1);}`],[gl.FRAGMENT_SHADER,FS]]) { const h = gl.createShader(t); gl.shaderSource(h,s); gl.compileShader(h); if (!gl.getShaderParameter(h,gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p,h); }
  gl.bindAttribLocation(p,0,'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p,gl.LINK_STATUS)) return false; gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  for (const n of ['Ai','Ad','Bi','Bd','Vi','Vd','r','m','pan','a','b','za','zb','mix_','wipe','vs','va','look']) U[n] = gl.getUniformLocation(p,n);
  ['Ai','Ad','Bi','Bd','Vi','Vd'].forEach((n,i)=>gl.uniform1i(U[n],i));
  blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,blank); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([90,90,90,255])); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); return true; }

/* ---------- moverse ---------- */
let t0 = -1e9, ticket = 0, versus = null, zoom = 0, zoomTo = 0; const focus=[0,0], leave=[0,0], m=[0,0], mt=[0,0], pan=[0,0], pt=[0,0], look=[0,0,.72], lt=[0,0,.72];
async function show(k, from){ const my = ++ticket; let n, v = null; markFilm(k);
  try { [n,v] = await Promise.all([get(k), SHOTS[k].vs ? get(SHOTS[k].vs) : null]); } catch { return; }
  if (my !== ticket) return;
  if (cur && cur.k === k) return;
  prev = cur; cur = n; versus = v; leave[0] = from ? from[0] : focus[0]; leave[1] = from ? from[1] : focus[1]; if (!from) { leave[0]*=.3; leave[1]*=.3; }
  zoomLeave = zoom; zoom = zoomTo = 0; focus[0]=focus[1]=0; pt[0]=pt[1]=0; if (n.pano) { look[0]=lt[0]=2.9; look[1]=lt[1]=0; }
  t0 = performance.now(); drawSpots(); $('wipe').hidden = !v; if (v) setWipe(.5);
  if (!ready) { ready = true; requestAnimationFrame(frame); } if (still) requestAnimationFrame(frame);
  PROJECTS[P].shots.concat(SHOTS[k].go.map(g=>g[0])).slice(0,9).forEach((s,i)=>setTimeout(()=>get(s).catch(()=>{}),900+i*350)); }
let zoomLeave = 0;
const ease = x => x<.5 ? 4*x*x*x : 1-(-2*x+2)**3/2;
let spots = [];
function drawSpots(){ spots = SHOTS[cur.k].go.map(([k,x,y,label])=>{ const b = el('button',{onclick:()=>{ enter(k,b.q); }}, el('i'), label); return {b,x,y}; }); $('spots').replaceChildren(...(P===0?[]:spots.map(s=>s.b))); if (P===0) spots=[]; }
function enter(k,q){ const p = PROJECTS.findIndex(p=>p.id!=='inicio'&&p.shots.includes(k)); if (p!==P && p>0) { P = p; panel(); } show(k,q); }
function setWipe(v){ wipe = clamp(v,.03,.97); $('wipe').style.setProperty('--x',wipe*100+'%'); $('grip').setAttribute('aria-valuenow',Math.round(wipe*100)); if (still) requestAnimationFrame(frame); }

function go(i, quiet){ P = clamp(i,0,PROJECTS.length-1); if (!quiet) history.replaceState(null,'','#'+PROJECTS[P].id); panel(); if (cur && cur.k===PROJECTS[P].shots[0]) { drawSpots(); markFilm(cur.k); } else show(PROJECTS[P].shots[0]); }
function step(d){ const s = PROJECTS[P].shots, i = s.indexOf(cur?.k)+d; if (i>=0 && i<s.length) show(s[i]); else if (d>0 && P<PROJECTS.length-1) go(P+1); else if (d<0 && P>0) go(P-1); }

/* ---------- texto ---------- */
function open_(title,url){ $('vt').textContent = title; $('vo').href = url; $('vb').replaceChildren(el('iframe',{src:url,title,allow:'fullscreen; autoplay'})); $('viewer').showModal(); }
$('vc').onclick = () => $('viewer').close(); $('viewer').onclose = () => $('vb').replaceChildren();
function panel(){ const p = PROJECTS[P], out = []; if (p.where) out.push(el('p',{className:'where',textContent:p.where})); out.push(el(P?'h2':'h1',{textContent:p.h})); if (p.p) out.push(el('p',{textContent:p.p}));
  if (p.list) out.push(el('div',{className:'list'},...p.list.map(([a,b,u,k])=>el('button',{onclick:()=>open_(a,WEB+u),onpointerenter:e=>{ if (k&&e.pointerType==='mouse') show(k); },onfocus:()=>k&&show(k)},el('b',{textContent:a}),el('span',{textContent:b})))));
  const acts = el('div',{className:'acts'}); if (p.start) acts.append(el('button',{textContent:'Empezar el recorrido',onclick:()=>go(1)}));
  (p.acts||[]).forEach(([a,u])=>acts.append(el('button',{textContent:a,onclick:()=>open_(p.h,WEB+u)}))); if (p.list) acts.append(el('a',{href:'https://github.com/alejagoguti-cpu',textContent:'Ver mi GitHub'})); out.push(acts);
  $('info').replaceChildren(...out); [...$('nav').children].forEach((b,i)=>b.setAttribute('aria-current',i+1===P));
  $('film').replaceChildren(...(p.shots.length>1 ? p.shots.map(k=>{ const b = el('button',{title:SHOTS[k].n,onclick:()=>show(k)},el('img',{src:`img/${k}-s.webp`,alt:SHOTS[k].n})); b.dataset.k = k; return b; }) : [])); }
function markFilm(k){ [...$('film').children].forEach(b=>b.setAttribute('aria-current',b.dataset.k===k)); }
$('nav').append(...PROJECTS.slice(1).map((p,i)=>el('button',{textContent:p.nav,onclick:()=>go(i+1)}))); $('home').onclick = () => go(0);

/* ---------- entrada ---------- */
let down = null, moved = 0, lastMove = -1e9;
c.addEventListener('pointerdown',e=>{ down=[e.clientX,e.clientY]; moved=0; c.setPointerCapture(e.pointerId); c.classList.add('drag'); });
c.addEventListener('pointermove',e=>{ const W=innerWidth,H=innerHeight; lastMove=performance.now(); if (e.pointerType==='mouse'||down) { mt[0]=(e.clientX/W-.5)*2; mt[1]=(.5-e.clientY/H)*2; }
  if (down) { const dx=e.clientX-down[0], dy=e.clientY-down[1]; down=[e.clientX,e.clientY]; moved+=Math.abs(dx)+Math.abs(dy); if (cur?.pano) { lt[0]-=dx/H*1.5; lt[1]=clamp(lt[1]+dy/H*1.2,-.75,.75); } else { pt[0]=clamp(pt[0]-dx/W*2.6,-1,1); pt[1]=clamp(pt[1]+dy/H*2.6,-1,1); } }
  if (still) requestAnimationFrame(frame); });
const up = e => { c.classList.remove('drag'); if (down && moved<7 && e.type==='pointerup' && cur) { if (cur.pano) lt[2]=lt[2]>.5?.4:.72; else if (zoomTo>0) zoomTo=0; else { focus[0]=e.clientX/innerWidth-.5; focus[1]=.5-e.clientY/innerHeight; zoomTo=.5; } } down=null; if (still) { zoom=zoomTo; requestAnimationFrame(frame); } };
c.addEventListener('pointerup',up); c.addEventListener('pointercancel',up);
let wAt = 0; addEventListener('wheel',e=>{ if ($('viewer').open||e.ctrlKey||Math.abs(e.deltaY)<10||e.target.closest('#film,#info')) return; const n=performance.now(); if (n-wAt>1300) { wAt=n; step(Math.sign(e.deltaY)); } },{passive:true});
addEventListener('keydown',e=>{ if ($('viewer').open||e.target===$('grip')) return; if (e.key==='ArrowRight') step(1); if (e.key==='ArrowLeft') step(-1); });
$('grip').addEventListener('pointerdown',e=>$('grip').setPointerCapture(e.pointerId)); $('grip').addEventListener('pointermove',e=>{ if ($('grip').hasPointerCapture(e.pointerId)) setWipe(e.clientX/innerWidth); });
$('grip').addEventListener('keydown',e=>{ if (e.key==='ArrowRight') setWipe(wipe+.04); if (e.key==='ArrowLeft') setWipe(wipe-.04); });
addEventListener('hashchange',()=>{ const i=PROJECTS.findIndex(p=>p.id===location.hash.slice(1)); if (i>=0&&i!==P) go(i,true); });
addEventListener('resize',()=>still&&requestAnimationFrame(frame));

/* ---------- cuadro ---------- */
function frame(ms){ if (!still) requestAnimationFrame(frame); if ($('viewer').open||document.hidden) return;
  const W=innerWidth,H=innerHeight,q=Math.min(devicePixelRatio||1,1.6),w=Math.round(W*q),h=Math.round(H*q); if (c.width!==w||c.height!==h) { c.width=w; c.height=h; gl.viewport(0,0,w,h); }
  const T=still||!prev?1:clamp((performance.now()-t0)/1500,0,1), E=ease(T), k=still?1:.06, tt=ms/1000;
  if (!still && performance.now()-lastMove>2500 && !down) { mt[0]=Math.sin(tt*.42)*.75; mt[1]=Math.cos(tt*.31)*.5; if (W<760&&!cur.pano) pt[0]=Math.sin(tt*.16)*.6; if (cur.pano) lt[0]+=.0009; }
  for (let i=0;i<2;i++){ m[i]+=(mt[i]-m[i])*k; pan[i]+=(pt[i]-pan[i])*k; look[i]+=(lt[i]-look[i])*(still?1:.12); } look[2]+=(lt[2]-look[2])*k; zoom+=(zoomTo-zoom)*(still?1:.045);
  const amp=.026, A=prev||cur, B=cur, za=[leave[0],leave[1],zoomLeave+E*1.1,0], zb=[focus[0],focus[1],zoom-(1-E)*.16,0];
  const tex=(u,t)=>{ gl.activeTexture(gl.TEXTURE0+u); gl.bindTexture(gl.TEXTURE_2D,t); }; tex(0,A.img); tex(1,A.dep); tex(2,B.img); tex(3,B.dep); tex(4,(versus||B).img); tex(5,(versus||B).dep);
  gl.uniform2f(U.r,w,h); gl.uniform2f(U.m,m[0]*amp,m[1]*amp*.8); gl.uniform2f(U.pan,pan[0],pan[1]); gl.uniform3f(U.a,A.asp,A.pano,0); gl.uniform3f(U.b,B.asp,B.pano,0); gl.uniform4fv(U.za,za); gl.uniform4fv(U.zb,zb);
  gl.uniform1f(U.mix_,clamp((T-.3)/.5,0,1)); gl.uniform1f(U.wipe,wipe); gl.uniform1f(U.vs,versus?1:0); gl.uniform1f(U.va,versus?versus.asp:1); gl.uniform3fv(U.look,look); gl.drawArrays(gl.TRIANGLES,0,3);
  const wa=W/H, Sx=(wa>B.asp?1:wa/B.asp)/1.07, Sy=(wa>B.asp?B.asp/wa:1)/1.07;
  const low = W<1000 ? $('info').offsetTop-26 : H-40;
  for (const s of spots){ const d=B.at(s.x,s.y), px=(s.x-.5-pan[0]*(1-Sx)*.5)/Sx, py=(.5-s.y-pan[1]*(1-Sy)*.5)/Sy, g=1+zb[2]*(.75+.6*d); const x=(px+m[0]*amp*(d-.35)-zb[0])*g+zb[0], y=(py+m[1]*amp*.8*(d-.35)-zb[1])*g+zb[1];
    s.b.q=[x,y]; const sx=(x+.5)*W, right=sx>W-210; s.b.style.flexDirection=right?'row-reverse':'row'; s.b.style.transform=`translate(${clamp(sx,24,W-24)}px,${clamp((.5-y)*H,110,low)}px) translate(${right?'calc(-100% + 19px)':'-19px'},-50%)`; s.b.style.opacity=clamp((T-.7)*4,0,1); } }

if (gl && initGL()) { go(Math.max(0,PROJECTS.findIndex(p=>p.id===location.hash.slice(1))),true); }
else { c.remove(); show = async k => { cur = {k}; $('flat').src = `img/${k}-m.webp`; markFilm(k); }; go(0,true); }
