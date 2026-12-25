import * as T from './vendor/three.module.min.js';

const WEB = 'https://alejagoguti-cpu.github.io/';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);

/* ---------- contenido ---------- */
const MORE = [
  ['Torre Suites','Propuesta BIM, con BACO Studio','BACOHLF-2/'],
  ['Biblioteca BIM','Familias de Revit','HLF-familias-MEP/'],
  ['Rivers Mall','Contexto 3D, Cúcuta','rivers-cucuta/'],
  ['Bavaria Común','Dos futuros posibles','bavaria-comun/'],
  ['Ciudad como sistema','Sistemas sociotécnicos','ciudad-sistema-sociotecnico/'],
  ['Análisis territorial','Modelación urbana','analisis-territorial-urbano/'],
  ['Vitrina de efectos','Seis animaciones','1/efectos/'],
];
const ST = [
  {id:'inicio', nav:'Inicio', c:[0,0,0], dist:76, pitch:.62, yaw:.65, hint:'Arrastra para girar. Toca una maqueta para acercarte.'},
  {id:'namay', nav:'Hacienda Namay', c:[-11,0,-11], dist:29, pitch:.6, yaw:.6, where:'Albán, Cundinamarca',
   text:'Remodelación de una finca de descanso, pensada desde el clima, el paisaje y quienes la habitan.',
   ctl:['Hora del día',6,18,.1,9.5,v=>`${Math.floor(v)}:${String(Math.floor(v%1*60)).padStart(2,'0')}`], hint:'Mueve el sol con la hora. Toca un techo para levantarlo.',
   acts:[['Entrar al proyecto','hacienda-namay-presentacion/']], pics:['namay-habitacion.jpg','namay-escritorio.jpg']},
  {id:'fontana', nav:'Hotel La Fontana', c:[11,0,-11], dist:38, pitch:.38, yaw:.7, where:'Bogotá. Con BACO Studio',
   text:'Modelo digital del hotel, desde el edificio completo hasta los materiales de cada habitación.',
   ctl:['Separar los pisos',0,1,.01,0,v=>Math.round(v*100)+' %'], hint:'Separa los pisos. Toca uno para sacarlo del edificio.',
   acts:[['Caminar el Salón VIP','hlf-salon-vip/'],['Habitaciones','hlf-piso2/'],['Edificio','HLF/']], pics:['fontana-terraza.webp','fontana-visor.webp']},
  {id:'kennedy', nav:'Simulador Kennedy', c:[-11,0,11], dist:29, pitch:.66, yaw:.5, where:'Bogotá. Con Ana Sofía Casas y Juan José Trujillo',
   text:'¿Qué pasaría si…? Seis simulaciones de la localidad a quince años, con y sin propuesta.',
   ctl:['Años de propuesta',0,15,.1,3,v=>Math.round(v)+' años'], hint:'Pasa por encima y la ciudad responde. Avanza los años para que crezca el verde.',
   acts:[['Abrir el simulador','simulador-kennedy/'],['Ver el video','simulador-kennedy-video/']], pics:['kennedy.webp']},
  {id:'tierrabomba', nav:'Tierra Bomba', c:[11,0,11], dist:28, pitch:.5, yaw:.8, where:'Tesis de grado. Con Ana Casas',
   text:'Adaptación territorial frente a la pérdida de suelo costero, con escenarios a 10, 20 y 30 años.',
   ctl:['Años de erosión',0,30,.2,0,v=>Math.round(v)+' años'], hint:'Avanza los años y mira retroceder la costa. Toca el mar para hacer olas.',
   acts:[['Explorar la tesis','tierra-bomba-interactivo/']], pics:['tierra-bomba.jpg']},
  {id:'mas', nav:'Más trabajo', c:[0,0,0], dist:20, pitch:.5, yaw:.65, hint:'Cada torre es un proyecto. Toca una para abrirlo.'},
];
const byId = Object.fromEntries(ST.map((s,i)=>[s.id,i]));
let cur = 0, val = Object.fromEntries(ST.filter(s=>s.ctl).map(s=>[s.id,s.ctl[4]])), hotTower = -1;

/* ---------- panel ---------- */
const el = (tag, props={}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
function openWork(title, url, img){
  $('vt').textContent = title; $('vo').href = url;
  $('vb').replaceChildren(img ? el('img',{src:url,alt:title}) : el('iframe',{src:url,title,allow:'fullscreen; autoplay'}));
  $('viewer').showModal();
}
$('vc').onclick = () => $('viewer').close();
$('viewer').onclose = () => $('vb').replaceChildren();

function drawPanel(){
  const s = ST[cur], out = [];
  if (s.id==='inicio') out.push(el('h1',{textContent:'Recorre mis proyectos en maqueta'}), el('p',{textContent:'Soy Alejandra, arquitecta. Trabajo con BIM, recorridos 3D y simulación de ciudad. Gira, abre y cambia cada maqueta.'}),
    el('div',{className:'acts'}, el('button',{className:'pill main',textContent:'Empezar el recorrido',onclick:()=>go(1)})));
  else if (s.id==='mas') {
    out.push(el('h2',{textContent:'Más trabajo'}));
    out.push(el('div',{className:'list'}, ...MORE.map((m,i)=>el('button',{onclick:()=>openWork(m[0],WEB+m[2]),onpointerenter:()=>setHot(i),onpointerleave:()=>setHot(-1),onfocus:()=>setHot(i)}, el('b',{textContent:m[0]}), el('span',{textContent:m[1]})))));
    out.push(el('div',{className:'acts',style:'margin-top:12px'}, el('a',{className:'pill main',href:'https://github.com/alejagoguti-cpu',textContent:'Ver mi GitHub',style:'text-decoration:none'})));
  } else {
    const [name,min,max,step,,fmt] = s.ctl, shown = el('span',{textContent:fmt(val[s.id])});
    const range = el('input',{type:'range',id:'range'}); Object.assign(range,{min,max,step}); range.value = val[s.id];
    range.oninput = () => { val[s.id] = +range.value; shown.textContent = fmt(+range.value); };
    const lab = el('label',{htmlFor:'range'}, name, shown);
    out.push(el('p',{className:'where',textContent:s.where}), el('h2',{textContent:s.nav}), el('p',{textContent:s.text}),
      el('div',{className:'ctl'}, lab, range, el('small',{textContent:'Maqueta ilustrativa. El modelo real está dentro.'})),
      el('div',{className:'pics'}, ...s.pics.map(p=>el('button',{title:'Ampliar imagen',onclick:()=>openWork(s.nav,'img/'+p,true)}, el('img',{src:'img/'+p,alt:'Imagen de '+s.nav})))),
      el('div',{className:'acts'}, ...s.acts.map((a,i)=>el('button',{className:'pill'+(i?'':' main'),textContent:a[0],onclick:()=>openWork(s.nav,WEB+a[1])}))));
  }
  $('panel').replaceChildren(...out);
  $('hint').textContent = s.hint;
  $('labels').hidden = cur!==0;
  [...$('nav').children].forEach((b,i)=>b.setAttribute('aria-current', i===cur));
}
function setHot(i){ hotTower = i; document.querySelectorAll('.list button').forEach((b,j)=>b.classList.toggle('on',i===j)); }
$('nav').append(...ST.map((s,i)=>el('button',{textContent:s.nav,title:s.nav,onclick:()=>go(i)})));
$('home').onclick = () => go(0);

const view = {yaw:.65,pitch:.62,dist:95,c:new T.Vector3()}, want = {yaw:.65,pitch:.62,dist:76,c:new T.Vector3()};
let touched = 0;
function go(i, quiet){
  cur = (i+ST.length)%ST.length; const s = ST[cur];
  want.c.set(s.c[0], s.id==='fontana'?3.6:.8, s.c[2]); want.dist = s.dist; want.pitch = s.pitch;
  want.yaw = s.yaw + Math.round((want.yaw-s.yaw)/(Math.PI*2))*Math.PI*2; touched = 0;
  if (!quiet) history.replaceState(null,'','#'+s.id);
  drawPanel();
}
addEventListener('hashchange',()=>{ const i = byId[location.hash.slice(1)]; if (i!=null && i!==cur) go(i,true); });
addEventListener('keydown',e=>{ if ($('viewer').open || e.target.type==='range') return;
  if (e.key==='ArrowRight'||e.key==='ArrowDown') go(cur+1); if (e.key==='ArrowLeft'||e.key==='ArrowUp') go(cur-1); });

/* ---------- escena ---------- */
const canvas = $('c'); let R;
try { R = new T.WebGLRenderer({canvas, antialias:true, alpha:true}); } catch { document.body.classList.add('flat'); }
go(byId[location.hash.slice(1)] ?? 0, true);
if (R) start();

function start(){
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 200);
  const hemi = new T.HemisphereLight('#ffffff','#a8b0b0',1.7), sun = new T.DirectionalLight('#fff1dc',3.2);
  sun.castShadow = true; sun.shadow.mapSize.set(2048,2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
  Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:5,far:110});
  scene.add(hemi, sun, sun.target);
  const mat = (color, o={}) => new T.MeshStandardMaterial({color, roughness:.85, ...o});
  const box = (w,h,d,m,x=0,y=0,z=0) => { const b = new T.Mesh(new T.BoxGeometry(w,h,d), m); b.position.set(x,y,z); b.castShadow = b.receiveShadow = true; return b; };
  const rnd = (s => () => (s = (s*16807)%2147483647)/2147483647)(77);
  const ground = new T.Mesh(new T.PlaneGeometry(200,200), new T.ShadowMaterial({opacity:.2})); ground.rotation.x = -Math.PI/2; ground.position.y = -.6; ground.receiveShadow = true; scene.add(ground);
  const glow = new T.MeshStandardMaterial({color:'#33434d', emissive:'#ffb75e', emissiveIntensity:0, roughness:.25});
  const base = mat('#f4f2ed'), wood = mat('#a98258'), leaf = mat('#5f8f55');
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), SC = new T.Vector3();
  const put = (im,i,x,y,z,sx,sy,sz) => im.setMatrixAt(i, M4.compose(V.set(x,y,z), Q, SC.set(sx,sy,sz)));
  const inst = (geo,m,n) => { const im = new T.InstancedMesh(geo,m,n); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im; };
  const unit = new T.BoxGeometry(1,1,1).translate(0,.5,0), ball = new T.IcosahedronGeometry(.5,1).translate(0,.5,0);
  const pick = [], plats = {}, ticks = [];
  const plat = id => { const s = ST[byId[id]], g = new T.Group(); g.position.set(...s.c); const b = box(12.4,.6,12.4,base,0,-.3,0); b.userData = {id}; g.add(b); scene.add(g); plats[id] = g; g.userData.s = 1; pick.push(b); return g; };
  const pickable = (m, id, act) => { m.userData = {id, act}; pick.push(m); return m; };
  const ease = (a,b,k) => still ? b : a+(b-a)*k;

  /* Hacienda Namay: casa en C sobre pilotes, patio circular y piscina */
  { const g = plat('namay'), roofM = mat('#d9785f'), wallM = mat('#c99b3f'), glassM = glow; 
    g.add(box(11.6,.16,11.6,mat('#7fa05f'),0,.08,0));
    const patio = new T.Mesh(new T.CylinderGeometry(2.1,2.1,.1,48),mat('#cfc6b6')); patio.position.y=.2; patio.receiveShadow=true; g.add(patio);
    const pool = box(3.4,.12,1.5,mat('#2aa7c4',{roughness:.12}),3.6,.2,3.9); g.add(pool);
    g.add(box(3.9,.1,2,wood,3.6,.17,3.9));
    const roofs = [];
    for (let i=0;i<7;i++){ const a = Math.PI*.62+i*.62, s = new T.Group(); s.rotation.y = -a; g.add(s);
      const m = new T.Group(); m.position.x = 3.7; s.add(m);
      for (const x of [-.9,.9]) for (const z of [-.9,.9]) m.add(box(.09,.8,.09,wood,x,.5,z));
      m.add(box(2.3,.12,2.35,wood,0,.72,0), box(1.7,1,2.1,wallM,.2,1.28,0), box(.06,.72,1.6,glassM,-.68,1.25,0), box(.06,.5,1.1,glassM,1.07,1.35,0), box(.7,.24,1.1,mat('#efe6d8'),.3,1.9,0));
      const r = box(2.9,.13,2.75,roofM,0,0,0); r.position.set(.1,2.12,0); r.rotation.z = i%2?.13:.2; m.add(r);
      const o = {r,up:0,on:false}; roofs.push(o); pickable(r,'namay',()=>o.on=!o.on); }
    const tr = inst(ball,leaf,34); let n=0; while(n<34){ const x=(rnd()-.5)*11,z=(rnd()-.5)*11,d=Math.hypot(x,z); if(d<5.3||(x>1.2&&z>2.4&&x<6&&z<5.4)) continue; const h=.6+rnd()*.9; put(tr,n++,x,.12,z,h,h*1.25,h); } g.add(tr);
    ticks.push((t)=>{ roofs.forEach((o,i)=>{ o.up = ease(o.up,o.on?1:0,.09); o.r.position.y = 2.12+o.up*1.9+(o.on&&!still?Math.sin(t*2+i)*.06:0); });
      pool.material.color.setHSL(.53+Math.sin(t)*.012,.65,.46+Math.sin(t*1.7)*.03); }); }

  /* Hotel La Fontana: ladrillo, cubiertas de teja y pisos que se separan */
  { const g = plat('fontana'), brick = mat('#a5583f'), slab = mat('#e5dccf'), tile = mat('#8c4030');
    g.add(box(11.6,.12,11.6,mat('#b9b2a6'),0,.06,0));
    const wings = [[-3,-1.6,3,6.4],[0,-3.4,3.4,2.8],[3,-1.6,3,6.4]], floors = [];
    for (let f=0;f<6;f++){ const G = new T.Group(); const o = {G,out:0,on:false}; const win=[];
      wings.forEach(([x,z,w,d])=>{ const b = box(w,.72,d,brick,x,.4,z); pickable(b,'fontana',()=>o.on=!o.on); G.add(b, box(w+.12,.07,d+.12,slab,x,.03,z));
        for(let k=0;k<Math.floor(d/.8);k++) for(const s of [-1,1]) win.push([x+s*w/2, z-d/2+.45+k*.8, .06,.42]);
        for(let k=0;k<Math.floor(w/.8);k++) for(const s of [-1,1]) win.push([x-w/2+.45+k*.8, z+s*d/2, .42,.06]); });
      const im = inst(unit,glow,win.length); win.forEach((q,i)=>put(im,i,q[0],.2,q[1],q[2],.42,q[3])); G.add(im); g.add(G); floors.push(o); }
    const top = new T.Group(); wings.forEach(([x,z,w,d])=>{ const sh = new T.Shape([new T.Vector2(-w/2-.2,0),new T.Vector2(w/2+.2,0),new T.Vector2(0,1)]);
      const r = new T.Mesh(new T.ExtrudeGeometry(sh,{depth:d+.3,bevelEnabled:false}),tile); r.position.set(x,0,z-d/2-.15); r.castShadow = r.receiveShadow = true; top.add(r); }); g.add(top);
    const tr = inst(ball,leaf,22); for(let i=0;i<22;i++){ const h=.7+rnd()*.7; put(tr,i,-5+(i%11),.1,i<11?3.6+rnd():5+rnd()*.5,h,h*1.4,h); } g.add(tr);
    let sep = 0; ticks.push(()=>{ sep = ease(sep,val.fontana,.1); floors.forEach((o,f)=>{ o.out = ease(o.out,o.on?1:0,.09); o.G.position.set(0,.12+f*(.78+sep*.85),o.out*4.2); }); top.position.y = .12+6*(.78+sep*.85); }); }

  /* Kennedy: ciudad que responde al cursor, humedal y verde que crece */
  const hover = new T.Vector3(99,0,99);
  { const g = plat('kennedy'), N = 17, cells = [], trees = [];
    g.add(box(11.8,.1,11.8,mat('#c6cbc9'),0,.05,0));
    const wet = (x,z) => Math.hypot((x-.8)/2.7,(z+.4)/1.7)+Math.sin(x*2.2+z)*.12;
    for(let i=0;i<N;i++) for(let j=0;j<N;j++){ const x=(i-8)*.67, z=(j-8)*.67, w=wet(x,z);
      if (w>1.25 && i%5!==2 && j%6!==3) cells.push({x,z,h:.35+rnd()**3*2.5,y:0,s:.42+rnd()*.12}); if (w>.98) trees.push({x:x+.33,z:z+.33,at:rnd()*13,h:.32+rnd()*.35,w}); }
    const pts = [...Array(60)].map((_,k)=>{ const a=k/60*6.283; let r=.2; while(wet(.8+Math.cos(a)*r,-.4+Math.sin(a)*r)<1) r+=.03; return new T.Vector2(.8+Math.cos(a)*r, .4-Math.sin(a)*r); });
    const water = new T.Mesh(new T.ShapeGeometry(new T.Shape(pts)),mat('#2b93a8',{roughness:.1})); water.rotation.x=-Math.PI/2; water.position.y=.13; water.receiveShadow=true; g.add(water);
    const im = inst(unit,mat('#ffffff'),cells.length), C = new T.Color(); cells.forEach((c,i)=>im.setColorAt(i,C.set(['#e9e3d8','#d3b8a2','#c78468','#eeeeea'][Math.floor(rnd()*4)]))); g.add(im);
    const li = inst(unit,glow,cells.length); g.add(li);
    const tr = inst(ball,mat('#4f9a52'),trees.length); g.add(tr);
    const cars = inst(unit,mat('#e5a962'),36), birds = inst(new T.ConeGeometry(.07,.3,3).rotateX(Math.PI/2),mat('#ffffff'),14); g.add(cars,birds);
    let yr = 0; ticks.push(t=>{ yr = ease(yr,val.kennedy,.08);
      cells.forEach((c,i)=>{ const d=Math.hypot(c.x-hover.x,c.z-hover.z), up = Math.max(0,1-d/2.3); c.y = ease(c.y,up*up*(3-2*up)*1.9,.13); const h=c.h+c.y; put(im,i,c.x,.1,c.z,c.s,h,c.s); put(li,i,c.x,.1+h*.55,c.z,c.s+.02,.09,c.s+.02); });
      trees.forEach((q,i)=>{ const k = T.MathUtils.clamp((yr-q.at)/2,0,1)+(q.w<1.25?.7:0), h=Math.max(.001,q.h*Math.min(1.35,k)*(1+Math.sin(t*1.5+i)*.03)); put(tr,i,q.x,.1,q.z,h,h*1.3,h); });
      for(let i=0;i<36;i++){ const lane=(i%3-1)*3.35, p=((t*.7*(1+i%4*.2)+i*1.9)%11.4)-5.7, q=i%2?-p:p; i<18 ? put(cars,i,lane+(i%2?.09:-.09),.12,q,.1,.09,.2) : put(cars,i,q,.12,(i%2?-3.35:4.02*(i%3?1:-1.5)+0),.2,.09,.1); if(i<18 && wet(lane,q)<1) put(cars,i,0,-1,0,.01,.01,.01); }
      for(let i=0;i<14;i++){ const a=t*.5+i*.24; Q.setFromAxisAngle(V.set(0,1,0),-a); const s=1+Math.sin(t*9+i)*.35; birds.setMatrixAt(i,M4.compose(new T.Vector3(.8+Math.cos(a)*(2.6+i%3*.3),3.3+Math.sin(t+i)*.3,-.4+Math.sin(a)*(2+i%3*.3)),Q,SC.set(s*2,.4,1))); } Q.identity();
      for (const m of [im,li,tr,cars,birds]) m.instanceMatrix.needsUpdate = true; });
    im.userData = {id:'kennedy'}; }

  /* Tierra Bomba: isla, erosión de la costa y mar con olas */
  { const g = plat('tierrabomba'), n=84, geo=new T.PlaneGeometry(11.6,11.6,n,n).rotateX(-Math.PI/2), P=geo.attributes.position, H=[], C=new T.Color(), SEA=.62;
    const f=(x,z)=>{ const a=Math.atan2(z,x), r=Math.hypot(x/1.15,z/.85), e=3.9+Math.sin(a*3+.6)*.5+Math.sin(a*5+2)*.3+Math.sin(a*9)*.12; return T.MathUtils.clamp((e-r)*.62,-.55,1)+Math.max(0,1-r/2.8)*(.55+.3*Math.sin(x*1.7)*Math.cos(z*2.1)); };
    for(let i=0;i<P.count;i++) H.push(f(P.getX(i),P.getZ(i)));
    geo.setAttribute('color',new T.BufferAttribute(new Float32Array(P.count*3),3));
    const isla=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true})); isla.castShadow=isla.receiveShadow=true; g.add(isla);
    const hs=[], ts=[]; let guard=0; while((hs.length<75||ts.length<90)&&guard++<9000){ const x=(rnd()-.5)*10,z=(rnd()-.5)*8,h=f(x,z); if(h>.14&&h<.75&&hs.length<75) hs.push({x,z,h,k:1}); else if(h>.8&&ts.length<90) ts.push({x,z,h}); }
    const him=inst(unit,mat('#f1e4d0'),hs.length), rim=inst(new T.ConeGeometry(.75,.6,4).rotateY(Math.PI/4).translate(0,.3,0),mat('#cf6a4c'),hs.length), tim=inst(ball,leaf,ts.length); g.add(him,rim,tim);
    const loss=(h,e)=>e*Math.max(0,1-Math.max(0,h)/1.05)*.62;
    const sg=new T.PlaneGeometry(12.2,12.2,56,56).rotateX(-Math.PI/2), SP=sg.attributes.position;
    const sea=new T.Mesh(sg,new T.MeshStandardMaterial({color:'#1f9db3',transparent:true,opacity:.84,roughness:.18,flatShading:true})); sea.receiveShadow=true; g.add(sea);
    const waves=[]; pickable(sea,'tierrabomba',p=>{ waves.push({x:p.x-11,z:p.z-11,t:performance.now()/1000}); if(waves.length>5) waves.shift(); });
    let e=0, done=-1; ticks.push(t=>{ e=ease(e,val.tierrabomba/30,.08);
      if(Math.abs(e-done)>.0008){ done=e; for(let i=0;i<P.count;i++){ const h=H[i]-loss(H[i],e); P.setY(i,SEA+h); C.set(h<.13?'#ecd9a8':h<.75?'#8fae62':'#4f8650'); geo.attributes.color.setXYZ(i,C.r,C.g,C.b); } P.needsUpdate=geo.attributes.color.needsUpdate=true; geo.computeVertexNormals();
        ts.forEach((q,i)=>{ const s=.34+(i%5)*.06; put(tim,i,q.x,SEA+q.h-loss(q.h,e)-.05,q.z,s,s*1.3,s); }); tim.instanceMatrix.needsUpdate=true; }
      hs.forEach((q,i)=>{ const h=q.h-loss(q.h,e); q.k=ease(q.k,h>.07?1:0,.1); const s=Math.max(.001,q.k)*.23; put(him,i,q.x,SEA+h-.04,q.z,s,s,s); put(rim,i,q.x,SEA+h-.04+s,q.z,s,s,s); }); him.instanceMatrix.needsUpdate=rim.instanceMatrix.needsUpdate=true;
      for(let i=0;i<SP.count;i++){ const x=SP.getX(i),z=SP.getZ(i); let y=Math.sin(x*1.5+t*1.3)*.03+Math.sin(z*2-t*1.1)*.03; for(const w of waves){ const a=t-w.t,d=Math.hypot(x-w.x,z-w.z); if(a<4) y+=Math.exp(-((d-a*2.6)**2)*3)*.42*(1-a/4); } SP.setY(i,SEA+y); } SP.needsUpdate=true; }); }

  /* Más trabajo: siete torres en el centro */
  const towers=[]; { const g=new T.Group(); scene.add(g); plats.mas=g; g.userData.s=1; const disc=new T.Mesh(new T.CylinderGeometry(3.5,3.5,.6,64),base); disc.position.y=-.3; disc.castShadow=disc.receiveShadow=true; disc.userData={id:'mas'}; pick.push(disc); g.add(disc);
    const cols=['#00b7cb','#e5a962','#2f3b45','#d9785f','#5f8f55','#efece5','#7d8fa0'];
    MORE.forEach((m,i)=>{ const a=i/6*6.283, x=i<6?Math.cos(a)*2.2:0, z=i<6?Math.sin(a)*2.2:0, G=new T.Group(); G.position.set(x,0,z); G.rotation.y=-a; const mm=mat(cols[i],{roughness:.5}), h=1.5+(i*37%5)*.32, parts=[];
      for(let k=0;k<6;k++){ const b=box(1,h/6-.035,1,mm,0,h/6*(k+.5),0); pickable(b,'mas',()=>openWork(m[0],WEB+m[2])); b.userData.tower=i; G.add(b); parts.push(b); }
      g.add(G); towers.push({parts,h,k:0}); });
    ticks.push(t=>towers.forEach((o,i)=>{ o.k=ease(o.k,hotTower===i?1:0,.12); o.parts.forEach((b,k)=>{ b.position.y=o.h/6*(k+.5)*(1+o.k*.45); b.rotation.y=still?0:Math.sin(t*.7+i+k*.35)*.13+o.k*k*.26; }); })); }

  /* senderos con puntos en movimiento entre maquetas */
  { const dots=inst(new T.SphereGeometry(.11,10,8),new T.MeshStandardMaterial({color:'#00b7cb',emissive:'#00b7cb',emissiveIntensity:.5}),32); scene.add(dots);
    ticks.push(t=>{ for(let i=0;i<32;i++){ const s=ST[1+i%4].c, k=((t*.12+Math.floor(i/4)/8)%1); put(dots,i,s[0]*(.24+k*.24),-.45,s[2]*(.24+k*.24),1,1,1); } dots.instanceMatrix.needsUpdate=true; dots.visible=cur===0; }); }

  /* ---------- etiquetas ---------- */
  const labels=ST.slice(1).map((s,i)=>{ const b=el('button',{textContent:s.nav,onclick:()=>go(i+1)}); $('labels').append(b); return {b,p:new T.Vector3(s.c[0],[3.6,7.2,3.6,3,3.9][i],s.c[2])}; });

  /* ---------- entrada ---------- */
  const ray=new T.Raycaster(), mp=new T.Vector2(9,9), planeY=new T.Plane(new T.Vector3(0,1,0),-.5), hitP=new T.Vector3(); let hot=null, hotPlat=null, down=null, moved=0, inside=false;
  const aim=e=>{ mp.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2); inside=true; };
  const cast=()=>{ ray.setFromCamera(mp,cam); return ray.intersectObjects(pick.filter(o=>{ for(let p=o;p;p=p.parent) if(!p.visible) return false; return true; }),false)[0]; };
  canvas.addEventListener('pointerdown',e=>{ down={x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY}; moved=0; canvas.setPointerCapture(e.pointerId); canvas.classList.add('drag'); aim(e); });
  canvas.addEventListener('pointermove',e=>{ aim(e); if(!down) return; const dx=e.clientX-down.x, dy=e.clientY-down.y; down.x=e.clientX; down.y=e.clientY; moved+=Math.abs(dx)+Math.abs(dy);
    want.yaw-=dx*.007; want.pitch=T.MathUtils.clamp(want.pitch+dy*.004,.16,1.35); touched=performance.now(); });
  canvas.addEventListener('pointerup',e=>{ canvas.classList.remove('drag'); const tap=down&&moved<8; down=null; if(!tap) return; aim(e); const h=cast(); if(!h) return; const u=h.object.userData;
    if(ST[cur].id===u.id){ u.act&&u.act(h.point); touched=performance.now(); } else go(byId[u.id]); if(e.pointerType==='touch') setTimeout(()=>inside=false,1200); });
  canvas.addEventListener('pointercancel',()=>{ down=null; canvas.classList.remove('drag'); });
  canvas.addEventListener('pointerleave',()=>inside=false);
  let wheelAt=0; addEventListener('wheel',e=>{ if($('viewer').open||e.ctrlKey||Math.abs(e.deltaY)<12) return; const n=performance.now(); if(n-wheelAt>850){ wheelAt=n; go(T.MathUtils.clamp(cur+Math.sign(e.deltaY),0,ST.length-1)); } },{passive:true});
  let nightT=0,nightV=0; $('night').onclick=()=>{ nightT=1-nightT; document.body.classList.toggle('night',!!nightT); $('night').textContent=nightT?'Ver de día':'Ver de noche'; $('night').setAttribute('aria-pressed',!!nightT); };

  /* ---------- cuadro ---------- */
  const v3=new T.Vector3(), warm=new T.Color('#ff9a55'), noon=new T.Color('#fff4e4'), moon=new T.Color('#7fa0e0'); let hour=9.5, W=0, Hh=0, off=[0,0];
  const size=()=>{ W=innerWidth; Hh=innerHeight; R.setPixelRatio(Math.min(devicePixelRatio||1,1.75)); R.setSize(W,Hh,false); cam.aspect=W/Hh; }; size(); addEventListener('resize',size);
  R.setAnimationLoop(ms=>{ if($('viewer').open||document.hidden) return; const t=still?1:ms/1000, narrow=W<760;
    if(!still&&!down&&ms-touched>2500) want.yaw+=.0011;
    const k=still?1:.055; for(const p of ['yaw','pitch']) view[p]+=(want[p]-view[p])*(down?.25:k);
    const D=want.dist*(narrow?Math.max(1,(cur===0?1.08:.82)/cam.aspect):1); view.dist+=(D-view.dist)*k; view.c.lerp(want.c,k);
    const tx=narrow?0:Math.min(W*.15,260), ty=narrow?Hh*(cur===0?.15:.2):Hh*.03; off[0]+=(tx-off[0])*k; off[1]+=(ty-off[1])*k; cam.setViewOffset(W,Hh,-off[0],off[1],W,Hh);
    cam.position.set(Math.sin(view.yaw)*Math.cos(view.pitch),Math.sin(view.pitch),Math.cos(view.yaw)*Math.cos(view.pitch)).multiplyScalar(view.dist).add(view.c); cam.lookAt(view.c); cam.updateMatrixWorld();
    nightV=ease(nightV,nightT,.05); hour=ease(hour,ST[cur].id==='namay'?val.namay:9.5,.1);
    const a=(hour-6)/12*Math.PI, el_=Math.max(.13,Math.sin(a)); sun.position.set(Math.cos(a)*40,el_*42+4,18); sun.color.copy(warm).lerp(noon,Math.min(1,el_*1.5)).lerp(moon,nightV); sun.intensity=T.MathUtils.lerp(1.6+el_*2,1.3,nightV); hemi.intensity=T.MathUtils.lerp(1.1+el_*.7,.75,nightV); glow.emissiveIntensity=nightV*2.4+(1-nightV)*Math.max(0,.45-el_)*3; ground.material.opacity=T.MathUtils.lerp(.2,.5,nightV);
    const h=inside&&!down?cast():null, u=h&&h.object.userData; canvas.classList.toggle('hit',!!u&&(u.id!==ST[cur].id||!!u.act)); hotPlat=u&&cur===0?u.id:null;
    if(cur===byId.mas||(cur===0&&u&&u.tower!=null)){ const n=u&&u.tower!=null?u.tower:-1; if(n!==hot){ hot=n; setHot(n); } } 
    if(inside&&(cur===byId.kennedy||cur===0)&&ray.ray.intersectPlane(planeY,hitP)&&!down) hover.set(hitP.x+11,0,hitP.z-11); else if(!still) hover.set(Math.sin(t*.5)*4,0,Math.cos(t*.37)*4); else hover.set(99,0,99);
    for(const id in plats){ const g=plats[id], q=g.userData, on=cur===0||ST[cur].id===id; q.s=ease(q.s,on?1:0,.09); g.visible=q.s>.02; g.scale.setScalar(Math.max(.02,q.s)); g.position.y=ease(g.position.y,hotPlat===id?.9:0,.1); }
    for(const f of ticks) f(t);
    if(cur===0) labels.forEach(({b,p})=>{ v3.copy(p).project(cam); b.style.transform=`translate(${(v3.x*.5+.5)*W}px,${(.5-v3.y*.5)*Hh}px) translate(-50%,-100%)`; });
    R.render(scene,cam); });
}
