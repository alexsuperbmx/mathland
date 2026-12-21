/* Mathland labs: small interactive explanations ("живі пояснення").
   Each lab: {name, island, desc, mount(root)}. mount() renders into root and wires events.
   All math shown to the learner is computed here, so keep formulas exact. */
/* Shared drawings used by labs and lesson comics. */
const DRAW=(()=>{
const box=(x,y,col,ghost,z=16)=>{const k=z/16;return `<g transform="translate(${x} ${y}) scale(${k})"${ghost?' opacity=".22"':''}><rect width="16" height="16" rx="3" fill="${col||'#ffd166'}" stroke="#0b222c" stroke-width="1"${ghost?' stroke-dasharray="3 2"':''}/><text x="8" y="12" text-anchor="middle" font-size="11" font-weight="800" fill="#2a2400">x</text></g>`};
const weight=(x,y,ghost,z=16)=>{const k=z/16;return `<g transform="translate(${x} ${y}) scale(${k})"${ghost?' opacity=".22"':''}><path d="M2 14L4 3H12L14 14Z" fill="#8fb0b8" stroke="#0b222c" stroke-width="1"/><text x="8" y="12.5" text-anchor="middle" font-size="8.5" font-weight="800" fill="#0b222c">1</text></g>`};
/* scales: L/R = {x: boxes, n: weights, gx/gn: how many of them are shown as removed}; o.tilt in degrees (left side down > 0) */
function scales(L,R,o={}){const t=(o.tilt||0)*Math.PI/180,cx=160,cy=30,arm=96;
 const lx=cx-arm*Math.cos(t),ly=cy+arm*Math.sin(t),rx=cx+arm*Math.cos(t),ry=cy-arm*Math.sin(t);
 let g=`<path d="M${cx} ${cy} L${cx-20} 196 H${cx+20} Z" fill="#173a48" stroke="#4f7684" stroke-width="2"/>`;
 g+=`<line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" stroke="#c9a47a" stroke-width="6" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="7" fill="#c9a47a"/>`;
 const pan=(x,y,S)=>{const py=y+120;let h=`<line x1="${x}" y1="${y}" x2="${x-58}" y2="${py}" stroke="#4f7684" stroke-width="1.5"/><line x1="${x}" y1="${y}" x2="${x+58}" y2="${py}" stroke="#4f7684" stroke-width="1.5"/>`;
  h+=`<path d="M${x-63} ${py} Q${x} ${py+20} ${x+63} ${py} Z" fill="#4f7684"/>`;
  const items=[];for(let k=0;k<(S.x||0);k++)items.push(['x',k>=(S.x-(S.gx||0))]);for(let k=0;k<(S.n||0);k++)items.push(['1',k>=(S.n-(S.gn||0))]);
  const per=5,step=23,z=21;items.forEach(([kind,gh],k)=>{const row=Math.floor(k/per),col=k%per,inRow=Math.min(per,items.length-row*per);
   const ix=x-inRow*step/2+col*step+1,iy=py-z-1-row*step;h+=kind==='x'?box(ix,iy,null,gh,z):weight(ix,iy,gh,z)});
  return h};
 return g+pan(lx,ly,L)+pan(rx,ry,R)}
return {box,weight,scales};
})();

const LABS=(()=>{
const SVGNS='http://www.w3.org/2000/svg';
const C={grid:'#1a3d4b',axis:'#4f7684',tx:'#eef5f6',mu:'#8fb0b8',lt:'#fff3c4',ac:'#ff5a4e',ok:'#46d39a',a:'#ffd166',b:'#5fd4e6',c:'#b9a6ff',d:'#7ee08a',ln:'#21495a'};
const r2=x=>Math.round(x*100)/100;
const num=x=>{const v=r2(x);return (Object.is(v,-0)?0:v).toString().replace('.',',').replace('-','−')};
/* "y = 2x² − 3x + 1" from [[coef,'x²'],[coef,'x'],[coef,'']] */
function polyStr(terms){let out='';terms.filter(t=>t[0]!==0).forEach(([k,v],i)=>{const neg=k<0,m=Math.abs(k);
 const body=(v&&m===1?'':num(m))+v;out+=i?(neg?' − ':' + ')+body:(neg?'−':'')+body});return 'y = '+(out||'0')}
const deg=r=>r*180/Math.PI;
function svgPt(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
/* drag: elements with data-h="name" become handles; onMove(name, point in viewBox coords) */
function drag(svg,onMove,onEnd){let cur=null;
 svg.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-h]');if(!h)return;cur=h.dataset.h;try{svg.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault();onMove(cur,svgPt(svg,e))});
 svg.addEventListener('pointermove',e=>{if(cur)onMove(cur,svgPt(svg,e))});
 const up=()=>{if(cur&&onEnd)onEnd(cur);cur=null};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up)}
const $=(root,id)=>root.querySelector('#'+id);
/* write innerHTML only when it changed: keeps buttons clickable and CSS animations alive while a lab animates */
const put=(root,id,h)=>{const e=$(root,id);if(e&&e._h!==h){e._h=h;e.innerHTML=h}};
const RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- smooth sliders ----------
   The thumb moves freely (step="any"); the value used for maths snaps to data-step, so every number
   shown stays exact. The drawing eases toward that exact value frame by frame, so nothing jumps.
   val(root,id) — exact snapped value (for text and logic); sv(root,id) — smooth value (for geometry only).
   At rest sv === val, so the picture always settles exactly on what the text says. */
function slider(id,label,min,max,step,v){return `<label class="sl"><span>${label} = <b id="${id}v"></b></span><input type="range" id="${id}" min="${min}" max="${max}" step="any" data-step="${step}" value="${v}"></label>`}
const snapOf=el=>{const s=+el.dataset.step||1,mn=+el.min,mx=+el.max,v=Math.min(mx,Math.max(mn,mn+Math.round((+el.value-mn)/s)*s));return +v.toFixed(6)};
const val=(root,id)=>{const el=$(root,id),v=snapOf(el),o=$(root,id+'v');if(o){const t=num(v);if(o.textContent!==t)o.textContent=t}return v};
const sv=(root,id)=>{const el=$(root,id);if(el._c===undefined)el._c=snapOf(el);return el._c};
const fill=el=>el.style.setProperty('--p',((+el.value-el.min)/(el.max-el.min)*100).toFixed(2)+'%');
/* one animation loop per lab: eases every slider and every named value (A.to) toward its target, redrawing each frame */
function anim(root,draw){const V={};let raf=0,last=0,dirty=false;
 const tick=now=>{const dt=Math.max(8,Math.min(50,now-last)),rm=RM();last=now;let busy=false;dirty=false;
  root.querySelectorAll('input[type=range]').forEach(el=>{const t=snapOf(el);if(el._c===undefined||rm){el._c=t;return}
   const d=t-el._c;if(Math.abs(d)<=(+el.dataset.step||1)*1e-3)el._c=t;else{el._c+=d*(1-Math.exp(-dt/85));busy=true}});
  for(const n in V){const s=V[n];if(rm||Math.abs(s.t-s.v)<=s.e)s.v=s.t;else{s.v+=(s.t-s.v)*(1-Math.exp(-dt/s.tau));busy=true}}
  draw();raf=(busy||dirty)&&root.isConnected?requestAnimationFrame(tick):0};
 const A={kick(){dirty=true;if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}},
  /* ease value n toward t; o.tau — time constant in ms (bigger = slower), o.e — "close enough" */
  to(n,t,o={}){const s=V[n];if(!s){V[n]={v:t,t,e:o.e||1e-3,tau:o.tau||85};return}if(o.tau)s.tau=o.tau;if(s.t!==t){s.t=t;A.kick()}},
  jump(n,t){V[n]={v:t,t,e:1e-3,tau:85}},
  v:n=>V[n].v};
 return A}
const animOf=(root,draw)=>root._A||(root._A=anim(root,draw));
/* after release the thumb glides onto the nearest exact value */
function glide(el){const t=snapOf(el),v0=+el.value;if(Math.abs(t-v0)<1e-9)return;if(RM()){el.value=t;fill(el);return}
 const g=el._g=Math.random(),t0=performance.now();
 const f=now=>{if(el._g!==g)return;const p=Math.min(1,Math.max(0,(now-t0)/180)),e=1-(1-p)**3;el.value=p<1?v0+(t-v0)*e:t;fill(el);if(p<1)requestAnimationFrame(f)};
 requestAnimationFrame(f)}
function sliders(root,ids,draw){const A=animOf(root,draw);
 ids.forEach(id=>{const el=$(root,id);if(el._w)return;el._w=1;fill(el);
  el.addEventListener('pointerdown',()=>{el._g=0});
  el.addEventListener('input',()=>{el._g=0;fill(el);A.kick()});
  el.addEventListener('change',()=>glide(el));
  el.addEventListener('keydown',e=>{const k=e.key,s=+el.dataset.step||1,d=k==='ArrowRight'||k==='ArrowUp'?s:k==='ArrowLeft'||k==='ArrowDown'?-s:0;if(!d)return;
   e.preventDefault();el._g=0;el.value=Math.min(+el.max,Math.max(+el.min,snapOf(el)+d));fill(el);A.kick()})});
 draw();return A}
/* set a slider from code (buttons, taps on the picture): the drawing eases to it */
function setv(root,id,v){const el=$(root,id);el._g=0;el.value=v;fill(el);root._A&&root._A.kick()}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

/* coordinate plane: unit px, origin (ox,oy) */
function plane(w,h,u,ox,oy){let g='';
 for(let x=ox%u;x<=w;x+=u)g+=`<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${C.grid}"/>`;
 for(let y=oy%u;y<=h;y+=u)g+=`<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${C.grid}"/>`;
 g+=`<line x1="0" y1="${oy}" x2="${w}" y2="${oy}" stroke="${C.axis}" stroke-width="1.5"/><line x1="${ox}" y1="0" x2="${ox}" y2="${h}" stroke="${C.axis}" stroke-width="1.5"/>`;
 g+=`<text x="${w-10}" y="${oy-6}" fill="${C.mu}" font-size="11">x</text><text x="${ox+6}" y="12" fill="${C.mu}" font-size="11">y</text>`;
 return g}
function curve(f,X,Y,x0,x1){let d='',pen=false;
 for(let x=x0;x<=x1+1e-9;x+=0.05){const y=f(x);if(!isFinite(y)||Math.abs(y)>60){pen=false;continue}
  d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=true}
 return d}

/* ---------- parabola ---------- */
const parabola={name:'Парабола',island:1,desc:'Крути a, b, c — дивись, як рухається вершина і де з’являються корені.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="pg"></g></svg>
  <div class="lab-f" id="pf"></div>
  ${slider('pa','a',-2,2,0.5,1)}${slider('pb','b',-6,6,1,-4)}${slider('pc','c',-5,5,1,3)}
  <div class="lab-info" id="pi"></div>`;
 const u=20,ox=150,oy=140,X=x=>ox+x*u,Y=y=>oy-y*u;
 sliders(root,['pa','pb','pc'],()=>{const a=val(root,'pa'),b=val(root,'pb'),c=val(root,'pc'),A=sv(root,'pa'),B=sv(root,'pb'),Cs=sv(root,'pc');
  const f=x=>a*x*x+b*x+c,F=x=>A*x*x+B*x+Cs;let g=plane(300,240,u,ox,oy),info='';
  put(root,'pf',polyStr([[a,'x²'],[b,'x'],[c,'']]));
  const d=curve(F,X,Y,-7.6,7.6);
  g+=`<path d="${d}" fill="none" stroke="${C.b}" stroke-width="8" stroke-linecap="round" opacity=".14"/><path d="${d}" fill="none" stroke="${C.b}" stroke-width="3" stroke-linecap="round"/>`;
  /* geometry from the smooth values */
  if(Math.abs(A)>1e-3){const x0=-B/(2*A),y0=F(x0),D=B*B-4*A*Cs;
   g+=`<line x1="${X(x0)}" y1="0" x2="${X(x0)}" y2="240" stroke="${C.lt}" stroke-dasharray="4 4" opacity=".45"/>`;
   if(D>1e-6){const s=Math.sqrt(D);[(-B-s)/(2*A),(-B+s)/(2*A)].forEach(x=>g+=`<circle cx="${X(x)}" cy="${oy}" r="5" fill="${C.ac}"/>`)}
   else if(D>-1e-6)g+=`<circle cx="${X(x0)}" cy="${oy}" r="6" fill="${C.ac}"/>`;
   g+=`<circle cx="${X(x0)}" cy="${Y(y0)}" r="5" fill="${C.lt}"/>`}
  /* text from the exact values */
  if(a===0){info=`<b>a = 0</b> — x² зник, і це вже не парабола, а пряма. Тому в квадратному рівнянні завжди a ≠ 0.`}
  else{const x0=-b/(2*a),y0=f(x0),D=b*b-4*a*c;
   let roots='';
   if(D>0){const s=Math.sqrt(D),x1=(-b-s)/(2*a),x2=(-b+s)/(2*a);
    const ex=[x1,x2].every(x=>Math.abs(r2(x)-x)<1e-9);
    roots=`<b style="color:${C.ac}">D = ${num(D)} &gt; 0</b> — два корені: x ${ex?'=':'≈'} ${num(Math.min(x1,x2))} і ${num(Math.max(x1,x2))}`}
   else if(D===0){roots=`<b style="color:${C.ac}">D = 0</b> — один корінь x = ${num(x0)} (вершина торкається осі)`}
   else roots=`<b style="color:${C.ac}">D = ${num(D)} &lt; 0</b> — коренів немає: парабола не перетинає вісь Ox`;
   info=`Гілки <b>${a>0?'вгору':'вниз'}</b>, бо a ${a>0?'&gt;':'&lt;'} 0. Вершина <b style="color:${C.lt}">(${num(x0)}; ${num(y0)})</b>, x₀ = −b / 2a.<br>${roots}.<br><span class="mu">Перетин з Oy — точка (0; ${num(c)}), це завжди c.</span>`}
  g+=`<circle cx="${ox}" cy="${Y(Cs)}" r="4" fill="none" stroke="${C.tx}" stroke-width="1.5"/>`;
  put(root,'pg',g);put(root,'pi',info)})}};

/* ---------- line ---------- */
const line={name:'Пряма y = kx + b',island:1,desc:'k нахиляє пряму, b піднімає її вгору чи вниз.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="lg"></g></svg>
  <div class="lab-f" id="lf"></div>${slider('lk','k',-3,3,0.5,2)}${slider('lb','b',-4,4,1,-3)}<div class="lab-info" id="li"></div>`;
 const u=20,ox=150,oy=120,X=x=>ox+x*u,Y=y=>oy-y*u;
 sliders(root,['lk','lb'],()=>{const k=val(root,'lk'),b=val(root,'lb'),K=sv(root,'lk'),B=sv(root,'lb');let g=plane(300,240,u,ox,oy);
  put(root,'lf',polyStr([[k,'x'],[b,'']]));
  const d=curve(x=>K*x+B,X,Y,-7.6,7.6);
  g+=`<path d="${d}" stroke="${C.a}" stroke-width="8" fill="none" opacity=".14"/><path d="${d}" stroke="${C.a}" stroke-width="3" fill="none"/>`;
  /* slope triangle from x=1 to x=2 */
  if(Math.abs(K)>1e-3){g+=`<path d="M${X(1)} ${Y(K+B)} H${X(2)} V${Y(2*K+B)}" fill="none" stroke="${C.lt}" stroke-dasharray="3 3"/>`;
   g+=`<text x="${X(1.5)-6}" y="${Y(K+B)+(K>0?14:-6)}" fill="${C.lt}" font-size="11">1</text><text x="${X(2)+5}" y="${Y(1.5*K+B)+4}" fill="${C.lt}" font-size="11">${num(k)}</text>`}
  g+=`<circle cx="${ox}" cy="${Y(B)}" r="5" fill="${C.ac}"/>`;
  let info=`<b style="color:${C.ac}">(0; ${num(b)})</b> — перетин з Oy, це завжди b.<br>`;
  info+=k>0?'k &gt; 0 — функція <b>зростає</b>: крок праворуч на 1 → вгору на k.':k<0?'k &lt; 0 — функція <b>спадає</b>: крок праворуч на 1 → вниз на |k|.':'k = 0 — пряма горизонтальна: y завжди дорівнює b.';
  if(Math.abs(K)>1e-3)g+=`<circle cx="${X(-B/K)}" cy="${oy}" r="4" fill="${C.tx}"/>`;
  if(k!==0)info+=`<br><span class="mu">Перетин з Ox: kx + b = 0 ⇒ x = ${num(-b/k)}.</span>`;
  put(root,'lg',g);put(root,'li',info)})}};

/* ---------- Pythagoras ---------- */
const pyth={name:'Теорема Піфагора',island:2,desc:'Квадрати на катетах разом мають рівно таку площу, як квадрат на гіпотенузі.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 260"><g id="yg"></g></svg>${slider('ya','a',1,8,1,3)}${slider('yb','b',1,8,1,4)}<div class="lab-info" id="yi"></div>`;
 sliders(root,['ya','yb'],()=>{const a0=val(root,'ya'),b0=val(root,'yb'),c2=a0*a0+b0*b0,c=Math.sqrt(c2);
  /* geometry in units (smooth values), y up; C at origin, A=(a,0), B=(0,b); numbers below use the exact a0, b0 */
  const a=sv(root,'ya'),b=sv(root,'yb'),minX=-b,maxX=a+b,minY=-a,maxY=a+b,pad=14,s=Math.min((300-2*pad)/(maxX-minX),(260-2*pad)/(maxY-minY));
  const ox=pad+(300-2*pad-(maxX-minX)*s)/2-minX*s,oy=260-pad-(260-2*pad-(maxY-minY)*s)/2+minY*s;
  const P=(x,y)=>`${(ox+x*s).toFixed(1)},${(oy-y*s).toFixed(1)}`;
  const poly=(pts,fill,op)=>`<polygon points="${pts.map(p=>P(...p)).join(' ')}" fill="${fill}" fill-opacity="${op}" stroke="${fill}" stroke-width="1.5"/>`;
  const lab=(x,y,t,col)=>`<text x="${ox+x*s}" y="${oy-y*s+5}" text-anchor="middle" fill="${col}" font-size="${Math.max(11,Math.min(16,s*0.9))}" font-weight="800">${t}</text>`;
  let g=poly([[0,0],[a,0],[a,-a],[0,-a]],C.a,.25)+poly([[0,0],[0,b],[-b,b],[-b,0]],C.b,.25)+poly([[a,0],[0,b],[b,a+b],[a+b,a]],C.c,.22);
  g+=poly([[0,0],[a,0],[0,b]],C.tx,.9);
  const q=Math.min(a,b)*0.18;g+=`<polyline points="${P(q,0)} ${P(q,q)} ${P(0,q)}" fill="none" stroke="#0b222c" stroke-width="1.5"/>`;
  g+=lab(a/2,-a/2,a0*a0,C.a)+lab(-b/2,b/2,b0*b0,C.b)+lab((a+b)/2,(a+b)/2,c2,C.c);
  put(root,'yg',g);
  const exact=Number.isInteger(c);
  put(root,'yi',`<span style="color:${C.a}">a²</span> + <span style="color:${C.b}">b²</span> = <span style="color:${C.c}">c²</span>: &nbsp;<span style="color:${C.a}">${a0*a0}</span> + <span style="color:${C.b}">${b0*b0}</span> = <span style="color:${C.c}">${c2}</span><br>
   Гіпотенуза c = √${c2} ${exact?`= <b>${c}</b>`:`≈ ${num(c)}`}${exact?` <span class="lab-tag">Піфагорова трійка ${Math.min(a0,b0)}-${Math.max(a0,b0)}-${c}</span>`:''}`)})}};

/* ---------- triangle angles ---------- */
const angles={name:'Кути трикутника',island:2,desc:'Тягни вершини — сума кутів завжди 180°.',
mount(root){
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 240"><g id="ag"></g></svg><div class="lab-info" id="ai"></div>`;
 const svg=root.querySelector('svg'),V={A:{x:50,y:200},B:{x:250,y:190},C:{x:120,y:50}};
 const ang=(P,Q,R)=>{const a=Math.atan2(Q.y-P.y,Q.x-P.x),b=Math.atan2(R.y-P.y,R.x-P.x);let d=Math.abs(a-b);if(d>Math.PI)d=2*Math.PI-d;return deg(d)};
 function arc(P,Q,R,r,col){const a1=Math.atan2(Q.y-P.y,Q.x-P.x),a2=Math.atan2(R.y-P.y,R.x-P.x);
  const cross=(Q.x-P.x)*(R.y-P.y)-(Q.y-P.y)*(R.x-P.x);
  return `<path d="M${P.x} ${P.y} L${P.x+r*Math.cos(a1)} ${P.y+r*Math.sin(a1)} A${r} ${r} 0 0 ${cross>0?1:0} ${P.x+r*Math.cos(a2)} ${P.y+r*Math.sin(a2)} Z" fill="${col}" fill-opacity=".35" stroke="${col}"/>`}
 function draw(){const{A,B,C:Cc}=V;
  const a=Math.round(ang(A,B,Cc)),b=Math.round(ang(B,A,Cc)),c=180-a-b; /* rounded so the shown sum stays exact */
  let g=`<polygon points="${A.x},${A.y} ${B.x},${B.y} ${Cc.x},${Cc.y}" fill="#173a48" stroke="${C.tx}" stroke-width="2"/>`;
  g+=arc(A,B,Cc,24,C.a)+arc(B,A,Cc,24,C.b)+arc(Cc,A,B,24,C.c);
  [['A',A,C.a],['B',B,C.b],['C',Cc,C.c]].forEach(([n,P,col])=>{g+=`<circle data-h="${n}" cx="${P.x}" cy="${P.y}" r="13" fill="${col}" fill-opacity=".25" stroke="${col}" stroke-width="2" style="cursor:grab"/><text x="${P.x}" y="${P.y+4}" text-anchor="middle" font-size="11" font-weight="800" fill="${C.tx}" pointer-events="none">${n}</text>`});
  root.querySelector('#ag').innerHTML=g;
  const mx=Math.max(a,b,c),type=mx===90?'прямокутний':mx>90?'тупокутний':'гострокутний';
  root.querySelector('#ai').innerHTML=`<span style="color:${C.a}">∠A = ${a}°</span> · <span style="color:${C.b}">∠B = ${b}°</span> · <span style="color:${C.c}">∠C = ${c}°</span><br>Сума: ${a} + ${b} + ${c} = <b>180°</b> — завжди, хоч як тягни.<br><span class="mu">Зараз трикутник ${type}${mx===90?' — для нього працює Піфагор':''}.</span>`}
 drag(svg,(h,p)=>{V[h]={x:Math.max(12,Math.min(288,p.x)),y:Math.max(12,Math.min(228,p.y))};draw()});draw()}};

/* ---------- inscribed vs central angle ---------- */
const circle={name:'Вписаний і центральний кут',island:2,desc:'Тягни точки по колу: вписаний кут завжди вдвічі менший за центральний на ту саму дугу.',
mount(root){
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 250"><g id="cg"></g></svg><div class="lab-info" id="ci"></div>`;
 const svg=root.querySelector('svg'),O={x:150,y:125},R=95,th={A:Math.PI*0.85,B:Math.PI*0.15,P:-Math.PI/2};
 const pt=t=>({x:O.x+R*Math.cos(t),y:O.y-R*Math.sin(t)});
 const m2=t=>((t%(2*Math.PI))+2*Math.PI)%(2*Math.PI);
 function draw(){const A=pt(th.A),B=pt(th.B),P=pt(th.P);
  /* arc AB that does not contain P */
  const dAB=m2(th.B-th.A),pIn=m2(th.P-th.A)<dAB;
  const arcDeg=Math.round(deg(pIn?2*Math.PI-dAB:dAB));
  const from=pIn?B:A,to=pIn?A:B; /* ccw (math) from 'from' to 'to' = the arc */
  let g=`<circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="${C.axis}" stroke-width="2"/>`;
  g+=`<path d="M${from.x} ${from.y} A${R} ${R} 0 ${arcDeg>180?1:0} 0 ${to.x} ${to.y}" fill="none" stroke="${C.lt}" stroke-width="5" stroke-linecap="round" opacity=".8"/>`;
  g+=`<path d="M${O.x} ${O.y} L${from.x} ${from.y} A${R} ${R} 0 ${arcDeg>180?1:0} 0 ${to.x} ${to.y} Z" fill="${C.b}" fill-opacity=".12"/>`;
  g+=`<polyline points="${A.x},${A.y} ${O.x},${O.y} ${B.x},${B.y}" fill="none" stroke="${C.b}" stroke-width="2.5"/>`;
  g+=`<polyline points="${A.x},${A.y} ${P.x},${P.y} ${B.x},${B.y}" fill="none" stroke="${C.ac}" stroke-width="2.5"/>`;
  g+=`<circle cx="${O.x}" cy="${O.y}" r="4" fill="${C.b}"/><text x="${O.x+8}" y="${O.y+16}" fill="${C.b}" font-size="12" font-weight="800">O</text>`;
  [['A',A,C.tx],['B',B,C.tx],['P',P,C.ac]].forEach(([n,Q,col])=>{const dx=(Q.x-O.x)/R,dy=(Q.y-O.y)/R;
   g+=`<circle data-h="${n}" cx="${Q.x}" cy="${Q.y}" r="12" fill="${col}" fill-opacity=".25" stroke="${col}" stroke-width="2" style="cursor:grab"/><text x="${Q.x+dx*24}" y="${Q.y+dy*24+4}" text-anchor="middle" fill="${col}" font-size="12" font-weight="800" pointer-events="none">${n}</text>`});
  root.querySelector('#cg').innerHTML=g;
  const ins=arcDeg/2;
  root.querySelector('#ci').innerHTML=`<span style="color:${C.b}">Центральний ∠AOB = ${arcDeg}°</span> (дорівнює дузі)<br><span style="color:${C.ac}">Вписаний ∠APB = ${num(ins)}°</span> = ${arcDeg}° : 2<br><span class="mu">Посунь P по колу: поки P на тій самій дузі, вписаний кут не змінюється.</span>`}
 drag(svg,(h,p)=>{th[h]=Math.atan2(O.y-p.y,p.x-O.x);draw()});draw()}};

/* ---------- unit circle ---------- */
const EX={0:'0',0.5:'½',0.7071:'√2 / 2',0.866:'√3 / 2',1:'1'};
function exact(v){const a=Math.abs(v);for(const k in EX)if(Math.abs(a-+k)<5e-4)return (v<0&&a>1e-9?'−':'')+EX[k];return null}
function rad(d){if(d===0)return '0';const g=(x,y)=>y?g(y,x%y):x,k=g(d,180),n=d/k,m=180/k;return `${n===1?'':n}π${m===1?'':' / '+m}`}
const unit={name:'Одиничне коло',island:1,desc:'Тягни точку: cos — це її x, sin — її y. Звідси й таблиця, і знаки в чвертях.',
mount(root){
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 260"><g id="ug"></g></svg><div class="lab-info" id="ui"></div>`;
 const svg=root.querySelector('svg'),O={x:150,y:130},R=100;let d=30;
 const A=animOf(root,draw);A.jump('d',30);
 function draw(){const dv=A.v('d'),dm=((dv%360)+360)%360,t=dv*Math.PI/180,c=Math.cos(t),s=Math.sin(t),P={x:O.x+R*c,y:O.y-R*s};
  const te=d*Math.PI/180,ce=Math.cos(te),se=Math.sin(te); /* exact angle for the numbers */
  let g=plane(300,260,R/2,O.x,O.y);
  g+=`<circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="${C.axis}" stroke-width="2"/>`;
  [30,45,60,90,120,135,150,180,210,225,240,270,300,315,330].forEach(k=>{const q=k*Math.PI/180;g+=`<circle cx="${O.x+R*Math.cos(q)}" cy="${O.y-R*Math.sin(q)}" r="2" fill="${C.mu}"/>`});
  g+=`<path d="M${O.x+22} ${O.y} A22 22 0 ${dm>180?1:0} 0 ${O.x+22*c} ${O.y-22*s}" fill="none" stroke="${C.lt}" stroke-width="2"/>`;
  g+=`<line x1="${O.x}" y1="${O.y}" x2="${P.x}" y2="${P.y}" stroke="${C.tx}" stroke-width="2"/>`;
  g+=`<line x1="${O.x}" y1="${O.y}" x2="${P.x}" y2="${O.y}" stroke="${C.b}" stroke-width="5" stroke-linecap="round"/>`;
  g+=`<line x1="${P.x}" y1="${O.y}" x2="${P.x}" y2="${P.y}" stroke="${C.ac}" stroke-width="5" stroke-linecap="round"/>`;
  g+=`<circle data-h="P" cx="${P.x}" cy="${P.y}" r="13" fill="${C.lt}" fill-opacity=".3" stroke="${C.lt}" stroke-width="2" style="cursor:grab"/>`;
  put(root,'ug',g);
  const c_=ce,s_=se;{const c=c_,s=s_;
  const ec=exact(c),es=exact(s),sp=d%30===0||d%45===0;
  const tg=Math.abs(c)<1e-9?'не існує':sp&&Math.abs(Math.abs(s/c)-1.7320508)<1e-4?(s/c<0?'−':'')+'√3':sp&&Math.abs(Math.abs(s/c)-0.5773503)<1e-4?(s/c<0?'−':'')+'√3 / 3':num(s/c);
  const q=d===0||d%90===0?'на осі':d<90?'I чверть: усі додатні':d<180?'II чверть: sin &gt; 0, cos &lt; 0':d<270?'III чверть: sin &lt; 0, cos &lt; 0':'IV чверть: sin &lt; 0, cos &gt; 0';
  put(root,'ui',`Кут <b style="color:${C.lt}">${d}°</b> = ${rad(d)} рад · <span class="mu">${q}</span><br>
   <span style="color:${C.b}">cos ${d}° = ${sp&&ec?ec:'≈ '+num(c)}</span> &nbsp; <span style="color:${C.ac}">sin ${d}° = ${sp&&es?es:'≈ '+num(s)}</span><br>
   <span class="mu">tg ${d}° = sin / cos = ${tg}</span><br>
   <span class="mu">cos² + sin² ${Math.abs(r2(c*c)-c*c)<1e-9?'=':'≈'} ${num(r2(c*c))} + ${num(r2(1-r2(c*c)))} = 1 — так завжди: це Піфагор у трикутнику з гіпотенузою 1.</span>`)}}
 drag(svg,(h,p)=>{let a=Math.round(deg(Math.atan2(O.y-p.y,p.x-O.x)));if(a<0)a+=360;
  const snaps=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330,360];for(const k of snaps)if(Math.abs(a-k)<=4){a=k%360;break}
  /* the drawn point eases to the (magnetically snapped) angle, taking the short way round */
  d=a;const cur=A.v('d');A.to('d',a+360*Math.round((cur-a)/360),{tau:45,e:.01})});draw()}};

/* ---------- 3D solids ---------- */
const solids={name:'Тіла, які можна покрутити',island:2,desc:'Тягни фігуру пальцем, щоб повернути. Порівняй конус із циліндром — він рівно втричі менший.',
mount(root){
 root.innerHTML=`<div class="seg" id="ss">${['Куб','Паралелепіпед','Циліндр','Конус','Куля'].map((n,i)=>`<button data-s="${i}" class="${i===3?'on':''}">${n}</button>`).join('')}</div>
  <svg class="lab-svg drag" viewBox="0 0 300 240"><g id="sg"></g></svg><div class="lab-f" id="sf"></div><div id="sl"></div><div class="lab-info" id="si"></div>`;
 const svg=root.querySelector('svg');let shape=3,yaw=0.6,pitch=0.35,auto=true,last=null,vel=0,lastMove=0;
 const S={a:3,b:4,c:2,R:2,h:4,ghost:1},G={...S}; /* S — exact values for the formulas, G — smooth values for the picture */
 const ctl={0:[['a','a',1,5,1]],1:[['a','a',1,5,1],['b','b',1,5,1],['c','c',1,5,1]],2:[['R','R',1,4,1],['h','h',1,6,1]],3:[['R','R',1,4,1],['h','h',1,6,1]],4:[['R','R',1,4,1]]};
 function controls(){root.querySelector('#sl').innerHTML=ctl[shape].map(([k,l,mn,mx,st])=>slider('s_'+k,l,mn,mx,st,S[k])).join('')+(shape===3?`<label class="chk"><input type="checkbox" id="gh" ${S.ghost?'checked':''}> показати циліндр з тією самою основою</label>`:'');
  const gh=$(root,'gh');if(gh)gh.onchange=()=>{S.ghost=gh.checked?1:0;draw()};
  sliders(root,ctl[shape].map(([k])=>'s_'+k),draw)}
 const sc=18,cx=150,cy=125;
 function pr([x,y,z]){const c1=Math.cos(yaw),s1=Math.sin(yaw),x1=x*c1+z*s1,z1=-x*s1+z*c1;const c2=Math.cos(pitch),s2=Math.sin(pitch),y2=y*c2-z1*s2;return [cx+x1*sc,cy-y2*sc]}
 const seg=(p,q,col,w,dash)=>{const[a,b]=pr(p),[c,d]=pr(q);return `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke="${col}" stroke-width="${w||2}" ${dash?'stroke-dasharray="4 4"':''} stroke-linecap="round"/>`};
 const ring=(r,y,col,w,op)=>{let d='';for(let i=0;i<=48;i++){const t=i/48*2*Math.PI,[a,b]=pr([r*Math.cos(t),y,r*Math.sin(t)]);d+=(i?'L':'M')+a.toFixed(1)+' '+b.toFixed(1)}return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w||2}" opacity="${op||1}"/>`};
 function draw(){let g='',f='',info='';const P=Math.PI;
  ctl[shape].forEach(([k])=>{if(!$(root,'s_'+k))return;S[k]=val(root,'s_'+k);G[k]=sv(root,'s_'+k)});
  if(shape<2){{const a=G.a,b=shape?G.b:a,c=shape?G.c:a,x=a/2,y=c/2,z=b/2;
   const V=[[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]];
   [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([i,j])=>g+=seg(V[i],V[j],shape?C.d:C.c,2.2));
   g+=seg(V[0],V[6],C.ac,2.5,true)}
   const a=S.a,b=shape?S.b:a,c=shape?S.c:a,d2=a*a+b*b+c*c,d=Math.sqrt(d2);
   f=shape?`V = a·b·c = ${a}·${b}·${c} = <b>${a*b*c}</b>`:`V = a³ = ${a}³ = <b>${a*a*a}</b> &nbsp; S = 6a² = <b>${6*a*a}</b>`;
   info=`<span style="color:${C.ac}">Діагональ</span>: d² = ${shape?`a² + b² + c² = ${a*a} + ${b*b} + ${c*c}`:`3a² = 3·${a*a}`} = ${d2}, d ${Number.isInteger(d)?'= '+d:'≈ '+num(d)}`}
  else if(shape<4){{const R=G.R,h=G.h,y0=-h/2,y1=h/2;
   if(shape===2||S.ghost){const col=shape===2?C.b:C.mu,op=shape===2?1:.45;g+=ring(R,y0,col,2,op)+ring(R,y1,col,2,op);for(let i=0;i<8;i++){const t=i/8*2*P;g+=`<g opacity="${op}">${seg([R*Math.cos(t),y0,R*Math.sin(t)],[R*Math.cos(t),y1,R*Math.sin(t)],col,1.2)}</g>`}}
   if(shape===3){g+=ring(R,y0,C.a,2.2);for(let i=0;i<12;i++){const t=i/12*2*P;g+=seg([R*Math.cos(t),y0,R*Math.sin(t)],[0,y1,0],C.a,1.4)}}
   g+=seg([0,y0,0],[0,y1,0],C.ac,2,true)+seg([0,y0,0],[R,y0,0],C.lt,2.5)}
   const R=S.R,h=S.h,vc=R*R*h;
   f=shape===2?`V = πR²h = π·${R*R}·${h} = <b>${vc}π</b>`:`V = ⅓πR²h = ⅓·π·${R*R}·${h} = <b>${vc%3?vc+'π / 3':vc/3+'π'}</b>`;
   info=shape===2?`<span style="color:${C.lt}">R</span> — радіус основи, <span style="color:${C.ac}">h</span> — висота. Основа — круг площею πR² = ${R*R}π, і вона «тягнеться» на висоту h.`:
    `Циліндр з тією самою основою й висотою: ${vc}π. Конус — рівно третина: ${vc}π : 3.${S.ghost?'':' <span class="mu">Увімкни циліндр, щоб побачити.</span>'}`}
  else{{const R=G.R;g+=ring(R,0,C.c,2.2);for(let k=-2;k<=2;k++){if(!k)continue;const y=R*k/3;g+=ring(Math.sqrt(R*R-y*y),y,C.c,1.2,.6)}
   for(let i=0;i<6;i++){const t=i/6*P;let d='';for(let j=0;j<=48;j++){const u=j/48*2*P,[a,b]=pr([R*Math.cos(u)*Math.cos(t),R*Math.sin(u),R*Math.cos(u)*Math.sin(t)]);d+=(j?'L':'M')+a.toFixed(1)+' '+b.toFixed(1)}g+=`<path d="${d}" fill="none" stroke="${C.c}" stroke-width="1.2" opacity=".6"/>`}
   g+=seg([0,0,0],[R,0,0],C.lt,2.5)}const R=S.R,v=4*R*R*R;
   f=`V = ⁴⁄₃πR³ = ⁴⁄₃·π·${R*R*R} = <b>${v%3?v+'π / 3':v/3+'π'}</b>`;info=`Площа поверхні кулі S = 4πR² = <b>${4*R*R}π</b>.`}
  put(root,'sg',g);put(root,'sf',f);put(root,'si',info)}
 root.querySelectorAll('#ss button').forEach(b=>b.onclick=()=>{shape=+b.dataset.s;root.querySelectorAll('#ss button').forEach(x=>x.classList.toggle('on',x===b));controls()});
 /* drag to turn; let go while moving and it keeps turning, slowing down by itself */
 svg.addEventListener('pointerdown',e=>{auto=false;vel=0;last={x:e.clientX,y:e.clientY,t:performance.now()};try{svg.setPointerCapture(e.pointerId)}catch(x){}});
 svg.addEventListener('pointermove',e=>{if(!last)return;const now=performance.now(),dx=(e.clientX-last.x)*0.012,dt=Math.max(1,now-last.t);
  yaw+=dx;vel=vel*0.4+dx/dt*0.6;lastMove=now;pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.clientY-last.y)*0.012));last={x:e.clientX,y:e.clientY,t:now};draw()});
 const up=()=>{if(performance.now()-lastMove>70)vel=0;last=null};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 let prev=performance.now();
 const spin=now=>{if(!root.isConnected)return;const dt=Math.max(0,Math.min(50,now-prev));prev=now;
  if(!RM()){if(auto){yaw+=0.0005*dt;draw()}else if(!last&&Math.abs(vel)>2e-5){yaw+=vel*dt;vel*=Math.pow(0.996,dt);draw()}}
  requestAnimationFrame(spin)};
 controls();requestAnimationFrame(spin)}};

/* ---------- percent ---------- */
const percent={name:'Відсотки поспіль',island:3,desc:'Чому −20%, а потім +20% не повертає ціну назад.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 200"><g id="rg"></g></svg>${slider('r1','Перша зміна, %',-50,50,5,-20)}${slider('r2','Друга зміна, %',-50,50,5,20)}<div class="lab-info" id="ri"></div>`;
 sliders(root,['r1','r2'],()=>{const p1=val(root,'r1'),p2=val(root,'r2'),v1=100*(1+p1/100),v2=v1*(1+p2/100);
  const w1=100*(1+sv(root,'r1')/100),w2=w1*(1+sv(root,'r2')/100); /* smooth bar heights; they settle on v1, v2 */
  const H=v=>v*0.6,base=180,bars=[[100,'Було',C.mu],[w1,'Після 1-ї',C.b],[w2,'Після 2-ї',v2>=100?C.ok:C.ac]];
  let g=`<line x1="10" y1="${base-H(100)}" x2="290" y2="${base-H(100)}" stroke="${C.lt}" stroke-dasharray="4 4" opacity=".5"/>`;
  bars.forEach(([v,l,col],i)=>{const x=30+i*90;g+=`<rect x="${x}" y="${base-H(v)}" width="60" height="${H(v)}" rx="6" fill="${col}" fill-opacity=".8"/><text x="${x+30}" y="${base-H(v)-6}" text-anchor="middle" fill="${C.tx}" font-size="13" font-weight="800">${num(v)}</text><text x="${x+30}" y="${base+15}" text-anchor="middle" fill="${C.mu}" font-size="11">${l}</text>`});
  put(root,'rg',g);const tot=r2(v2-100);
  put(root,'ri',`100 · ${num(1+p1/100)} · ${num(1+p2/100)} = <b>${num(v2)}</b><br>Разом ціна ${tot===0?'<b>не змінилась</b>':tot>0?`<b style="color:${C.ok}">зросла на ${num(tot)}%</b>`:`<b style="color:${C.ac}">знизилась на ${num(-tot)}%</b>`}.<br><span class="mu">Друга зміна рахується від уже нової ціни (${num(v1)}), а не від 100.</span>`)})}};

/* ---------- balance scales (linear equations) ---------- */
const EQS=[[3,2,0,11],[4,1,2,7],[5,3,2,12],[2,5,0,13]];
function side(a,b){const t=[];if(a)t.push((a===1?'':a)+'x');if(b||!a)t.push(String(b));return t.join(' + ')}
const balance={name:'Терези рівнянь',island:0,desc:'Знімай однакове з обох шальок — і знайди, скільки важить x.',
mount(root){let k=0,E,hist,broken;
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 320 200"><g id="bg"></g></svg><div class="lab-f" id="bf"></div><div class="lab-btns" id="bb"></div><div class="lab-info" id="bi"></div>`;
 const A=animOf(root,draw);A.jump('tilt',0);
 function reset(){const[a,b,c,d]=EQS[k%EQS.length];E={aL:a,bL:b,aR:c,bR:d};hist=[];broken=false;A.to('tilt',0,{tau:150,e:.02});draw()}
 function op(fn){hist.push({...E});fn();draw()}
 const cdiv=()=>(E.bL===0&&E.aR===0&&E.aL>1&&E.bR%E.aL===0)?E.aL:(E.bR===0&&E.aL===0&&E.aR>1&&E.bL%E.aR===0)?E.aR:0;
 function draw(){const solved=(E.aL===1&&E.bL===0&&E.aR===0)||(E.aR===1&&E.bR===0&&E.aL===0);
  put(root,'bg',DRAW.scales({x:E.aL,n:E.bL},{x:E.aR,n:E.bR},{tilt:A.v('tilt')}));
  put(root,'bf',broken?`${side(E.aL,E.bL)} ≠ ${side(E.aR,E.bR)}`:`${side(E.aL,E.bL)} = ${side(E.aR,E.bR)}`);
  const xs=E.aL&&E.aR,ws=E.bL&&E.bR,canDiv=cdiv();
  const btn=(id,label,on)=>`<button data-op="${id}" ${on?'':'disabled'}>${label}</button>`;
  put(root,'bb',broken?btn('undo','↩ Повернути гирю',1):
   btn('w','− 1 гиря з обох',ws&&!solved)+btn('x','− 1 x з обох',xs&&!solved)+btn('d',canDiv?`÷ ${canDiv} обидві шальки`:'÷ поділити',canDiv&&!solved)+btn('bad','− 1 гиря лише зліва',E.bL>0&&!solved)+btn('back','↩ Крок назад',hist.length)+btn('next','Інше рівняння',1));
  put(root,'bi',broken?'<b style="color:#ff5a4e">Рівновагу зламано!</b> Зняли гирю лише з одного боку — і рівність перестала бути правдою. Тому дії завжди робимо з <b>обома</b> частинами.':
   solved?`<b style="color:#46d39a">Розв’язано: x = ${E.aL?E.bR:E.bL}.</b> Перевір: підстав у початкове рівняння ${side(...EQS[k%EQS.length].slice(0,2))} = ${side(...EQS[k%EQS.length].slice(2))}.`:
   xs?'Коробки є на обох шальках. Зніми однакову кількість x з обох боків.':ws?'Зніми однакову кількість гир з обох боків, щоб x лишились самі.':canDiv?`Лишились тільки x з одного боку. Поділи обидві шальки на ${canDiv}.`:'Подумай, яку дію можна зробити з обома шальками.')}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(!b||b.disabled)return;const o=b.dataset.op,canDiv=cdiv();
   if(o==='w')op(()=>{E.bL--;E.bR--});else if(o==='x')op(()=>{E.aL--;E.aR--});
   else if(o==='d')op(()=>{E.bR/=canDiv;E.bL/=canDiv;E.aL/=canDiv;E.aR/=canDiv});
   else if(o==='bad'){E.bL--;broken=true;A.to('tilt',-12,{tau:150,e:.02});draw()}else if(o==='undo'){E.bL++;broken=false;A.to('tilt',0,{tau:150,e:.02});draw()}
   else if(o==='back'){E=hist.pop();draw()}else if(o==='next'){k++;reset()}});
 reset()}};

/* ---------- triangle area: drag the apex ---------- */
const tarea={name:'Площа трикутника',island:2,desc:'Тягни вершину вздовж пунктирної лінії — площа не змінюється, бо основа й висота ті самі.',
mount(root){
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 230"><g id="tg"></g></svg>${slider('ta','Основа a',2,10,1,6)}<div class="lab-info" id="ti"></div>`;
 const svg=root.querySelector('svg'),u=20,ox=20,oy=205,X=x=>ox+x*u,Y=y=>oy-y*u;let Cp={x:5,y:5};
 const A=animOf(root,draw);A.jump('cx',5);A.jump('cy',5);
 function draw(){const a=val(root,'ta'),h=Cp.y,S=a*h/2; /* exact: for the numbers */
  const as=sv(root,'ta'),x0=1,x1=1+as,cx=A.v('cx'),hs=A.v('cy'); /* smooth: for the picture */
  let g=plane(300,230,u,ox,oy);
  g+=`<line x1="0" y1="${Y(hs)}" x2="300" y2="${Y(hs)}" stroke="${C.lt}" stroke-dasharray="5 5" opacity=".5"/>`;
  g+=`<rect x="${X(x0)}" y="${Y(hs)}" width="${as*u}" height="${hs*u}" fill="none" stroke="${C.mu}" stroke-dasharray="4 4"/>`;
  g+=`<polygon points="${X(x0)},${Y(0)} ${X(x1)},${Y(0)} ${X(cx)},${Y(hs)}" fill="${C.d}" fill-opacity=".35" stroke="${C.d}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if(cx<x0||cx>x1)g+=`<line x1="${X(Math.min(cx,x0))}" y1="${Y(0)}" x2="${X(Math.max(cx,x1))}" y2="${Y(0)}" stroke="${C.mu}" stroke-dasharray="3 3"/>`;
  g+=`<line x1="${X(cx)}" y1="${Y(hs)}" x2="${X(cx)}" y2="${Y(0)}" stroke="${C.ac}" stroke-width="2" stroke-dasharray="4 3"/>`;
  g+=`<text x="${X(cx)+6}" y="${Y(hs/2)}" fill="${C.ac}" font-size="13" font-weight="800">h = ${num(h)}</text><text x="${X(x0+as/2)}" y="${Y(0)+16}" text-anchor="middle" fill="${C.a}" font-size="13" font-weight="800">a = ${a}</text>`;
  g+=`<circle data-h="C" cx="${X(cx)}" cy="${Y(hs)}" r="13" fill="${C.lt}" fill-opacity=".3" stroke="${C.lt}" stroke-width="2" style="cursor:grab"/>`;
  put(root,'tg',g);
  put(root,'ti',`S = ½ · a · h = ½ · ${a} · ${num(h)} = <b>${num(S)}</b><br><span class="mu">Пунктирний прямокутник — це a · h = ${num(a*h)}. Трикутник завжди рівно його половина, навіть коли вершина «виїжджає» за основу.</span>`)}
 sliders(root,['ta'],draw);
 drag(svg,(hd,p)=>{Cp={x:Math.max(0,Math.min(13.5,Math.round((p.x-ox)/u*2)/2)),y:Math.max(1,Math.min(9.5,Math.round((oy-p.y)/u*2)/2))};A.to('cx',Cp.x,{tau:45});A.to('cy',Cp.y,{tau:45})})}};

/* ---------- midline ---------- */
const midline={name:'Середня лінія',island:2,desc:'Тягни вершини: середня лінія завжди паралельна основі й удвічі коротша.',
mount(root){
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 230"><g id="mg"></g></svg><div class="lab-info" id="mi"></div>`;
 const svg=root.querySelector('svg'),V={A:{x:30,y:200},B:{x:120,y:40},C:{x:270,y:190}},u=20;
 function draw(){const{A,B,C:Cv}=V,M={x:(A.x+B.x)/2,y:(A.y+B.y)/2},N={x:(Cv.x+B.x)/2,y:(Cv.y+B.y)/2};
  const ac=Math.round(Math.hypot(Cv.x-A.x,Cv.y-A.y)/u*10)/10;
  let g=`<polygon points="${A.x},${A.y} ${B.x},${B.y} ${Cv.x},${Cv.y}" fill="#173a48" stroke="${C.tx}" stroke-width="2"/>`;
  g+=`<line x1="${A.x}" y1="${A.y}" x2="${Cv.x}" y2="${Cv.y}" stroke="${C.b}" stroke-width="4"/><line x1="${M.x}" y1="${M.y}" x2="${N.x}" y2="${N.y}" stroke="${C.ac}" stroke-width="4"/>`;
  g+=`<circle cx="${M.x}" cy="${M.y}" r="5" fill="${C.lt}"/><circle cx="${N.x}" cy="${N.y}" r="5" fill="${C.lt}"/>`;
  g+=`<text x="${M.x-14}" y="${M.y}" fill="${C.lt}" font-size="13" font-weight="800">M</text><text x="${N.x+8}" y="${N.y}" fill="${C.lt}" font-size="13" font-weight="800">N</text>`;
  [['A',A],['B',B],['C',Cv]].forEach(([n,P])=>g+=`<circle data-h="${n}" cx="${P.x}" cy="${P.y}" r="13" fill="${C.tx}" fill-opacity=".18" stroke="${C.tx}" stroke-width="2" style="cursor:grab"/><text x="${P.x}" y="${P.y+4}" text-anchor="middle" font-size="11" font-weight="800" fill="${C.tx}" pointer-events="none">${n}</text>`);
  $(root,'mg').innerHTML=g;
  $(root,'mi').innerHTML=`<span style="color:${C.b}">AC ≈ ${num(ac)}</span> &nbsp; <span style="color:${C.ac}">MN ≈ ${num(ac/2)}</span><br>MN = ½ · AC і MN ∥ AC — хоч як тягни вершини.<br><span class="mu">M і N — середини сторін AB і BC.</span>`}
 drag(svg,(h,p)=>{V[h]={x:Math.max(12,Math.min(288,p.x)),y:Math.max(12,Math.min(218,p.y))};draw()});draw()}};

/* ---------- trig ratios in a right triangle ---------- */
const ratio={name:'Синус, косинус, тангенс',island:2,desc:'Змінюй розмір трикутника — відношення сторін не змінюються. Змінюй кут — змінюються.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="qg"></g></svg>${slider('qa','Кут α, °',10,80,5,30)}${slider('qh','Гіпотенуза',3,9,1,6)}<div class="lab-info" id="qi"></div>`;
 sliders(root,['qa','qh'],()=>{const al=val(root,'qa'),h=val(root,'qh'),t=al*Math.PI/180,u=22,ox=40,oy=220;
  const opp=h*Math.sin(t),adj=h*Math.cos(t);
  {const ts=sv(root,'qa')*Math.PI/180,hs=sv(root,'qh'),op=hs*Math.sin(ts),ad=hs*Math.cos(ts); /* smooth picture */
  const A=[ox,oy],Cc=[ox+ad*u,oy],B=[ox+ad*u,oy-op*u];
  let g=`<polygon points="${A} ${Cc} ${B}" fill="#173a48" stroke="none"/>`;
  g+=`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${C.c}" stroke-width="4" stroke-linecap="round"/><line x1="${Cc[0]}" y1="${Cc[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${C.ac}" stroke-width="4" stroke-linecap="round"/><line x1="${A[0]}" y1="${A[1]}" x2="${Cc[0]}" y2="${Cc[1]}" stroke="${C.b}" stroke-width="4" stroke-linecap="round"/>`;
  g+=`<path d="M${ox+28} ${oy} A28 28 0 0 0 ${ox+28*Math.cos(ts)} ${oy-28*Math.sin(ts)}" fill="none" stroke="${C.a}" stroke-width="2.5"/><text x="${ox+36}" y="${oy-8}" fill="${C.a}" font-size="13" font-weight="800">α</text>`;
  g+=`<polyline points="${Cc[0]-10},${oy} ${Cc[0]-10},${oy-10} ${Cc[0]},${oy-10}" fill="none" stroke="${C.tx}" stroke-width="1.5"/>`;
  put(root,'qg',g)}
  const fmt=(p,q,v,col,name)=>{const ex=Math.abs(r2(p)/r2(q)-v)<5e-3&&Math.abs(r2(v)-v)<1e-9;return `<span style="color:${col}">${name} α = ${num(p)} / ${num(q)} ${ex?'=':'≈'} <b>${num(v)}</b></span>`};
  $(root,'qi').innerHTML=`<span style="color:${C.ac}">протилежний ${Math.abs(r2(opp)-opp)<1e-9?'=':'≈'} ${num(opp)}</span> · <span style="color:${C.b}">прилеглий ${Math.abs(r2(adj)-adj)<1e-9?'=':'≈'} ${num(adj)}</span> · <span style="color:${C.c}">гіпотенуза ${h}</span><br>
   ${fmt(opp,h,Math.sin(t),C.ac,'sin')}<br>${fmt(adj,h,Math.cos(t),C.b,'cos')}<br>${fmt(opp,adj,Math.tan(t),C.a,'tg')}<br>
   <span class="mu">Посунь «Гіпотенузу»: сторони змінюються, а sin, cos і tg — ні. Вони залежать лише від кута.</span>`})}};

/* ---------- completing the square: x² + bx = k ---------- */
const square={name:'Добудуй до квадрата',island:0,desc:'Звідки береться формула коренів: смужки bx складаються навколо квадрата x², а бракує лише куточка.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 250"><g id="sqg"></g></svg>${slider('sb','b',2,10,2,6)}${slider('sk','k',-30,40,1,7)}<div class="lab-info" id="sqi"></div>`;
 sliders(root,['sb','sk'],()=>{const b=val(root,'sb'),k=val(root,'sk'),p=b/2,R=k+p*p,X=120,P=sv(root,'sb')/2*13,x0=(300-X-P)/2,y0=24;
  let g=`<rect x="${x0}" y="${y0}" width="${X}" height="${X}" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/><text x="${x0+X/2}" y="${y0+X/2+8}" text-anchor="middle" fill="${C.a}" font-size="22" font-weight="800">x²</text>`;
  g+=`<rect x="${x0+X}" y="${y0}" width="${P}" height="${X}" fill="${C.b}" fill-opacity=".3" stroke="${C.b}" stroke-width="2"/><rect x="${x0}" y="${y0+X}" width="${X}" height="${P}" fill="${C.b}" fill-opacity=".3" stroke="${C.b}" stroke-width="2"/>`;
  g+=`<text x="${x0+X+P/2}" y="${y0+X/2+5}" text-anchor="middle" fill="${C.b}" font-size="13" font-weight="800">${num(p)}x</text><text x="${x0+X/2}" y="${y0+X+P/2+5}" text-anchor="middle" fill="${C.b}" font-size="13" font-weight="800">${num(p)}x</text>`;
  g+=`<rect x="${x0+X}" y="${y0+X}" width="${P}" height="${P}" fill="${C.d}" fill-opacity=".4" stroke="${C.d}" stroke-width="2" stroke-dasharray="5 4"/><text x="${x0+X+P/2}" y="${y0+X+P/2+5}" text-anchor="middle" fill="${C.d}" font-size="13" font-weight="800">${num(p*p)}</text>`;
  g+=`<text x="${x0+X/2}" y="${y0-7}" text-anchor="middle" fill="${C.mu}" font-size="12" font-weight="800">x</text><text x="${x0+X+P/2}" y="${y0-7}" text-anchor="middle" fill="${C.mu}" font-size="12" font-weight="800">${num(p)}</text>`;
  $(root,'sqg').innerHTML=g;
  const sR=Math.sqrt(Math.max(R,0)),exact=Number.isInteger(sR);
  let roots;
  if(R<0)roots=`<span style="color:${C.ac}">Квадрат не буває від’ємним — коренів немає.</span>`;
  else if(R===0)roots=`x + ${num(p)} = 0 ⇒ <b>x = ${num(-p)}</b> — один корінь.`;
  else roots=`x + ${num(p)} = ±${exact?num(sR):'√'+num(R)} ⇒ <b>x = ${exact?num(-p+sR):num(-p)+' + √'+num(R)}</b> або <b>x = ${exact?num(-p-sR):num(-p)+' − √'+num(R)}</b>`;
  $(root,'sqi').innerHTML=`x² + ${b}x = ${num(k)}<br>Добудовуємо куточок: + ${num(p)}² = ${num(p*p)} з обох боків<br>
   <span style="color:${C.d}">(x + ${num(p)})² = ${num(k)} + ${num(p*p)} = ${R<0?'−'+num(-R):num(R)}</span><br>${roots}<br>
   <span class="mu">Те саме рівняння у звичному вигляді: x² + ${b}x${k?(k<0?' + '+num(-k):' − '+num(k)):''} = 0. Його D = ${b}² − 4 · 1 · ${-k<0?'('+num(-k)+')':num(-k)} = ${num(4*R)}${R?` — рівно вчетверо більше за ${num(R)}, тож знак той самий`:' — так само нуль'}.</span>`})}};

/* ---------- hundred grid: what a percent is ---------- */
const hundred={name:'Сотня клітинок',island:3,desc:'Ціле розрізане на 100 клітинок. Торкнись клітинки або тягни повзунок — побачиш, скільки це відсотків і скільки це в числах.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 250"><g id="hg"></g></svg>${slider('hp','Відсоток p',0,100,1,15)}${slider('ha','Ціле a',20,1000,20,240)}<div class="lab-info" id="hi"></div>`;
 const svg=root.querySelector('svg');
 function draw(){const p=val(root,'hp'),a=val(root,'ha'),ps=sv(root,'hp'),u=22,x0=40,y0=8;let g='';
  /* cells fill one after another; the cell at the edge fades in, so the filling flows */
  for(let k=0;k<100;k++){const r=Math.floor(k/10),c=k%10,f=clamp(ps-k,0,1),x=x0+c*u+1,y=y0+r*u+1;
   g+=`<rect data-k="${k}" x="${x}" y="${y}" width="${u-2}" height="${u-2}" rx="3" fill="${f>=1?C.a:'#21495a'}" style="cursor:pointer"/>`;
   if(f>0&&f<1)g+=`<rect x="${x}" y="${y}" width="${u-2}" height="${u-2}" rx="3" fill="${C.a}" opacity="${f.toFixed(3)}" pointer-events="none"/>`}
  g+=`<text x="150" y="245" text-anchor="middle" fill="${C.a}" font-size="14" font-weight="800">${p} зі 100 = ${p}%</text>`;
  $(root,'hg').innerHTML=g;
  $(root,'hi').innerHTML=`Ціле <b>${a}</b> = 100 клітинок, тож одна клітинка (1%) = ${a} : 100 = <b>${num(a/100)}</b><br>
   <span style="color:${C.a}">${p}% від ${a} = ${a} · ${num(p/100)} = <b>${num(a*p/100)}</b></span><br>
   <span class="mu">Навпаки: ${num(a*p/100)} від ${a} — це ${num(a*p/100)} : ${a} = ${num(p/100)} = ${p}%.</span>`}
 /* tap = pointerdown + pointerup close together (cells are redrawn while animating, so 'click' could get lost) */
 let down=null;svg.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
 svg.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>10)return;down=null;
  const t=document.elementFromPoint(e.clientX,e.clientY),c=t&&t.closest&&t.closest('[data-k]');if(c&&svg.contains(c))setv(root,'hp',+c.dataset.k+1)});
 sliders(root,['hp','ha'],draw)}};

/* ---------- radian: arc measured in radii ---------- */
const radian={name:'Радіан',island:1,desc:'Кут у радіанах — це скільки радіусів уміщається в дузі. Покрути кут і подивись на «розгорнуту» дугу.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 260"><g id="rdg"></g></svg>${slider('rd','Кут, °',0,360,15,60)}<div class="lab-info" id="rdi"></div>`;
 sliders(root,['rd'],()=>{const d=val(root,'rd'),t=d*Math.PI/180,O={x:150,y:95},R=70,u=R*0.36;
  const ds=sv(root,'rd'),ts=ds*Math.PI/180; /* smooth angle for the picture */
  const P={x:O.x+R*Math.cos(ts),y:O.y-R*Math.sin(ts)};
  let g=`<circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="${C.axis}" stroke-width="2"/><line x1="${O.x}" y1="${O.y}" x2="${O.x+R}" y2="${O.y}" stroke="${C.a}" stroke-width="3"/>`;
  if(ds>0.01&&ds<359.99)g+=`<path d="M${O.x+R} ${O.y} A${R} ${R} 0 ${ds>180?1:0} 0 ${P.x} ${P.y}" fill="none" stroke="${C.lt}" stroke-width="5" stroke-linecap="round"/>`;
  if(ds>=359.99)g+=`<circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="${C.lt}" stroke-width="5"/>`;
  g+=`<line x1="${O.x}" y1="${O.y}" x2="${P.x}" y2="${P.y}" stroke="${C.tx}" stroke-width="2"/><text x="${O.x+R/2}" y="${O.y+15}" text-anchor="middle" fill="${C.a}" font-size="12" font-weight="800">r = 1</text>`;
  /* unrolled arc: ruler in radii, 0..2π */
  const y=215,x0=20,L=ts*u;
  g+=`<line x1="${x0}" y1="${y}" x2="${x0+2*Math.PI*u}" y2="${y}" stroke="${C.axis}" stroke-width="2"/>`;
  for(let k=0;k<=6;k++)g+=`<line x1="${x0+k*u}" y1="${y-6}" x2="${x0+k*u}" y2="${y+6}" stroke="${C.a}" stroke-width="2"/><text x="${x0+k*u}" y="${y+20}" text-anchor="middle" fill="${C.a}" font-size="11" font-weight="800">${k}</text>`;
  [[Math.PI,'π'],[2*Math.PI,'2π']].forEach(([v,l])=>g+=`<line x1="${x0+v*u}" y1="${y-12}" x2="${x0+v*u}" y2="${y}" stroke="${C.ac}" stroke-width="2"/><text x="${x0+v*u}" y="${y-16}" text-anchor="middle" fill="${C.ac}" font-size="12" font-weight="800">${l}</text>`);
  g+=`<line x1="${x0}" y1="${y}" x2="${x0+L}" y2="${y}" stroke="${C.lt}" stroke-width="5" stroke-linecap="round"/>`;
  $(root,'rdg').innerHTML=g;
  $(root,'rdi').innerHTML=`Кут <b style="color:${C.lt}">${d}°</b> = ${d} · π / 180 = <b>${rad(d)}</b> рад ≈ ${num(t)}<br>
   <span class="mu">Дуга (світла лінія внизу) дорівнює ${num(t)} радіуса. Півколо — π ≈ 3,14 радіуса, тому 180° = π.</span>`})}};

/* ---------- quadratic inequality on a parabola ---------- */
const ineq={name:'Нерівність на параболі',island:0,desc:'Посунь повзунки коренів і обери знак — зеленим світиться та частина параболи, що підходить, а знизу — відповідь на числовій прямій.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 250"><g id="ig"></g></svg><div class="lab-f" id="if"></div><div class="lab-btns" id="ib"></div>${slider('ip','Корінь x₁',-5,5,1,-2)}${slider('iq','Корінь x₂',-5,5,1,3)}<div class="lab-info" id="ii"></div>`;
 let sg='<';const S=['<','≤','>','≥'],H={'<':'&lt;','≤':'≤','>':'&gt;','≥':'≥'};
 const fmt=v=>num(v);
 function draw(){const a=val(root,'ip'),b=val(root,'iq'),r1=Math.min(a,b),r2=Math.max(a,b);
  const as=sv(root,'ip'),bs=sv(root,'iq'),s1=Math.min(as,bs),s2=Math.max(as,bs),f=x=>(x-as)*(x-bs); /* smooth picture */
  const lo=-7,hi=7,x0=15,x1=285,u=(x1-x0)/(hi-lo),X=v=>x0+(v-lo)*u,y0=95,k=3.2,Y=v=>Math.max(4,Math.min(175,y0-v*k));
  const good=y=>sg==='<'?y<0:sg==='≤'?y<=1e-9:sg==='>'?y>0:y>=-1e-9;
  let g=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="${C.axis}" stroke-width="1.5"/>`;
  const pts=[];for(let v=lo;v<=hi+1e-9;v+=0.05)pts.push([v,f(v)]);
  const flush=(run,ok)=>{if(run.length>1)g+=`<polyline points="${run.map(([p,q])=>X(p).toFixed(1)+','+Y(q).toFixed(1)).join(' ')}" fill="none" stroke="${ok?C.ok:C.mu}" stroke-width="${ok?4:2}"/>`};
  let run=[],cur=null;pts.forEach(p=>{const ok=good(p[1]);if(cur===null)cur=ok;if(ok!==cur){run.push(p);flush(run,cur);run=[p];cur=ok}else run.push(p)});flush(run,cur);
  [s1,s2].forEach(r=>g+=`<circle cx="${X(r)}" cy="${y0}" r="4" fill="${C.lt}"/>`);
  /* number line with the answer */
  const ny=215;g+=`<line x1="${x0}" y1="${ny}" x2="${x1}" y2="${ny}" stroke="${C.axis}" stroke-width="1.5"/>`;
  for(let v=lo;v<=hi;v++)g+=`<line x1="${X(v)}" y1="${ny-4}" x2="${X(v)}" y2="${ny+4}" stroke="${C.axis}"/>`+(v%2===0||v===r1||v===r2?`<text x="${X(v)}" y="${ny+18}" text-anchor="middle" fill="${v===r1||v===r2?C.lt:C.mu}" font-size="11" font-weight="800">${fmt(v)}</text>`:'');
  const closed=sg==='≤'||sg==='≥',inside=sg==='<'||sg==='≤';let segs=[],ans;
  /* the answer's shape comes from the exact roots; its ends are drawn at the smooth ones. seg = [from, to, from is a root, to is a root] */
  if(inside){if(r1===r2){ans=closed?`{${fmt(r1)}}`:'∅ — розв’язків немає';if(closed)segs=[[s1,s2,1,1]]}else{segs=[[s1,s2,1,1]];ans=closed?`[${fmt(r1)}; ${fmt(r2)}]`:`(${fmt(r1)}; ${fmt(r2)})`}}
  else{if(r1===r2&&closed){segs=[[lo,hi,0,0]];ans='(−∞; +∞) — будь-яке x'}else{segs=[[lo,s1,0,1],[s2,hi,1,0]];ans=closed?`(−∞; ${fmt(r1)}] ∪ [${fmt(r2)}; +∞)`:`(−∞; ${fmt(r1)}) ∪ (${fmt(r2)}; +∞)`}}
  segs.forEach(([p,q,pr,qr])=>{g+=`<line x1="${X(p)}" y1="${ny}" x2="${X(q)}" y2="${ny}" stroke="${C.ok}" stroke-width="6"/>`;
   [[p,pr],[q,qr]].filter(e=>e[1]).forEach(([v])=>g+=`<circle cx="${X(v)}" cy="${ny}" r="5.5" fill="${closed?C.ok:'#0e2833'}" stroke="${C.ok}" stroke-width="2.5"/>`)});
  put(root,'ig',g);
  const ps=v=>v===0?'x':v<0?`(x + ${fmt(-v)})`:`(x − ${fmt(v)})`;
  put(root,'if',a===b?`${ps(a)}² ${H[sg]} 0`:`${ps(a)}${ps(b)} ${H[sg]} 0`);
  put(root,'ib',S.map(s=>`<button data-s="${s}" style="${s===sg?'border-color:var(--ok);color:var(--ok)':''}">${H[s]} 0</button>`).join(''));
  const ints=inside&&(r1<r2||closed)?(closed?r2-r1+1:Math.max(0,r2-r1-1)):null;
  $(root,'ii').innerHTML=`Відповідь: <b style="color:${C.ok}">${ans}</b>${ints!==null?`<br>Цілих розв’язків: ${ints}`:''}<br>
   <span class="mu">${inside?'«Менше нуля» — де парабола нижче осі: між коренями.':'«Більше нуля» — де парабола вище осі: зовні коренів.'} ${closed?'Знак нестрогий — корені входять, кружечки зафарбовані.':'Знак строгий — корені не входять.'}</span>`}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;sg=b.dataset.s;draw()});
 sliders(root,['ip','iq'],draw)}};

/* ---------- trapezoid area: two copies make a parallelogram ---------- */
const trap={name:'Площа трапеції',island:2,desc:'Дві однакові трапеції складаються в паралелограм з основою a + b. Покрути основи й висоту.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 200"><g id="tpg"></g></svg><div class="lab-btns"><button id="tpc">Показати копію</button></div>${slider('ta2','Нижня основа a',2,10,1,6)}${slider('tb2','Верхня основа b',1,8,1,3)}${slider('th2','Висота h',1,6,1,4)}<div class="lab-info" id="tpi"></div>`;
 let copy=false;const A=animOf(root,draw);A.jump('rot',0);
 function draw(){const a0=val(root,'ta2'),b0=val(root,'tb2'),h0=val(root,'th2'),u=14,s=1.5,x0=12,y0=180,rot=A.v('rot');
  {const a=sv(root,'ta2'),b=sv(root,'tb2'),h=sv(root,'th2'); /* smooth picture; labels use the exact a0, b0 */
  const P=(x,y)=>`${(x0+x*u).toFixed(1)},${(y0-y*u).toFixed(1)}`,shape=`${P(0,0)} ${P(a,0)} ${P(s+b,h)} ${P(s,h)}`;
  let g=`<polygon points="${shape}" fill="${C.a}" fill-opacity=".4" stroke="${C.a}" stroke-width="2" stroke-linejoin="round"/>`;
  g+=`<line x1="${x0+s*u}" y1="${y0}" x2="${x0+s*u}" y2="${y0-h*u}" stroke="${C.ac}" stroke-dasharray="4 3" stroke-width="2"/><text x="${x0+s*u+4}" y="${y0-h*u/2}" fill="${C.ac}" font-size="12" font-weight="800">h</text>`;
  g+=`<text x="${x0+a*u/2}" y="${y0+14}" text-anchor="middle" fill="${C.a}" font-size="12" font-weight="800">a = ${a0}</text><text x="${x0+(s+b/2)*u}" y="${y0-h*u-6}" text-anchor="middle" fill="${C.a}" font-size="12" font-weight="800">b = ${b0}</text>`;
  if(rot>0.5){/* the copy turns 180° about the midpoint of the right leg (a point reflection) and lands next to the original */
   const mx=x0+(a+s+b)/2*u,my=y0-h/2*u,op=Math.min(1,rot/25);
   g+=`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="3.5" fill="${C.lt}" opacity="${(op*(1-rot/180*.6)).toFixed(2)}"/>`;
   g+=`<polygon points="${shape}" transform="rotate(${rot.toFixed(2)} ${mx.toFixed(1)} ${my.toFixed(1)})" fill="${C.b}" fill-opacity="${(.4*op).toFixed(3)}" stroke="${C.b}" stroke-width="2" stroke-linejoin="round" opacity="${op.toFixed(3)}"/>`;
   const bo=clamp((rot-120)/60,0,1);
   if(bo>0)g+=`<g opacity="${bo.toFixed(3)}"><line x1="${x0}" y1="${y0+22}" x2="${x0+(a+b)*u}" y2="${y0+22}" stroke="${C.lt}" stroke-width="2"/><line x1="${x0}" y1="${y0+17}" x2="${x0}" y2="${y0+27}" stroke="${C.lt}" stroke-width="2"/><line x1="${x0+(a+b)*u}" y1="${y0+17}" x2="${x0+(a+b)*u}" y2="${y0+27}" stroke="${C.lt}" stroke-width="2"/><text x="${x0+(a+b)*u/2}" y="${y0+40}" text-anchor="middle" fill="${C.lt}" font-size="12" font-weight="800">a + b = ${a0+b0}</text></g>`}
  put(root,'tpg',g);root.querySelector('svg').setAttribute('viewBox',`0 0 300 ${(200+26*rot/180).toFixed(2)}`)}
  const a=a0,b=b0,h=h0;
  put(root,'tpi',copy?`Дві трапеції = паралелограм: (a + b) · h = ${a+b} · ${h} = ${(a+b)*h}<br>Одна трапеція — половина: <b>S = ${(a+b)*h} : 2 = ${num((a+b)*h/2)}</b>`:
   `S = (a + b) / 2 · h = (${a} + ${b}) / 2 · ${h} = <b>${num((a+b)*h/2)}</b><br><span class="mu">Натисни «Показати копію» — побачиш, звідки ця формула.</span>`)}
 $(root,'tpc').addEventListener('click',()=>{copy=!copy;$(root,'tpc').textContent=copy?'Сховати копію':'Показати копію';A.to('rot',copy?180:0,{tau:190,e:.05});draw()});
 sliders(root,['ta2','tb2','th2'],draw)}};

/* ---------- circle area from sectors ---------- */
const sectors={name:'Круг із секторів',island:2,desc:'Розріж круг на сектори й склади їх «валетом». Чим більше секторів, тим ближче фігура до прямокутника πR × R.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="seg"></g></svg>${slider('sn','Секторів',4,40,2,8)}<div class="lab-info" id="sei"></div>`;
 sliders(root,['sn'],()=>{const n=val(root,'sn'),ns=sv(root,'sn'),r=50,th=2*Math.PI/ns,cols=[C.a,C.b];
  /* drawn with the smooth count: sectors narrow gradually and the newest one fades in */
  const cnt=Math.ceil(ns-1e-6),fo=i=>(.5*clamp(ns-i,0,1)).toFixed(3);
  const sec=(ox,oy,a0)=>{let d=`M${ox.toFixed(1)} ${oy.toFixed(1)}`;const m=Math.max(4,Math.ceil(64/ns));for(let k=0;k<=m;k++){const a=a0+th*k/m;d+=` L${(ox+r*Math.cos(a)).toFixed(1)} ${(oy+r*Math.sin(a)).toFixed(1)}`}return d+'Z'};
  let g='';for(let i=0;i<cnt;i++)g+=`<path d="${sec(70,62,i*th)}" fill="${cols[i%2]}" fill-opacity="${fo(i)}" stroke="#0b222c" stroke-width=".8"/>`;
  g+=`<text x="200" y="58" fill="${C.mu}" font-size="13" font-weight="800">круг, R = 1</text><text x="200" y="78" fill="${C.mu}" font-size="13" font-weight="800">S = π ≈ 3,14</text>`;
  const w=r*Math.sin(th/2),x0=150-(ns+1)*w/2,cy=180;
  for(let i=0;i<cnt;i++){const x=x0+w+i*w,down=i%2===0;g+=`<path d="${down?sec(x,cy-r/2,Math.PI/2-th/2):sec(x,cy+r/2,-Math.PI/2-th/2)}" fill="${cols[i%2]}" fill-opacity="${fo(i)}" stroke="#0b222c" stroke-width=".8"/>`}
  g+=`<rect x="${150-Math.PI*r/2}" y="${cy-r/2}" width="${Math.PI*r}" height="${r}" fill="none" stroke="${C.lt}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  g+=`<text x="150" y="${cy+r/2+18}" text-anchor="middle" fill="${C.lt}" font-size="12" font-weight="800">πR</text><text x="${150-Math.PI*r/2-8}" y="${cy+4}" text-anchor="end" fill="${C.ac}" font-size="12" font-weight="800">R</text>`;
  $(root,'seg').innerHTML=g;
  const chordSum=n*2*Math.sin(Math.PI/n)/2;/* half the perimeter of the inscribed polygon, R = 1 */
  $(root,'sei').innerHTML=`${n} секторів. Нижній край «прямокутника» — половина кола: πR.<br>Якби сектори були трикутниками, довжина була б ${num(chordSum)} замість π ≈ 3,14 — що більше секторів, то ближче.<br><b>S = πR · R = πR²</b>`})}};

/* ---------- is the point on the graph? ---------- */
const onplot={name:'Чи на графіку точка?',island:1,desc:'Тягни точку по сітці. Підставляємо її x у формулу — якщо виходить її y, точка лежить на графіку.',
mount(root){
 const FS=[['y = 2x − 3',x=>2*x-3,x=>`2 · ${p(x)} − 3`],['y = x² − 2',x=>x*x-2,x=>`${p(x)}² − 2`],['y = −x + 4',x=>-x+4,x=>`−${p(x)} + 4`]];
 function p(v){return v<0?`(${num(v)})`:num(v)}
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 240"><g id="opg"></g></svg><div class="lab-btns" id="opb"></div><div class="lab-info" id="opi"></div>`;
 const svg=root.querySelector('svg'),u=20,ox=150,oy=120,X=x=>ox+x*u,Y=y=>oy-y*u;let fi=0,P={x:2,y:1};
 const A=animOf(root,draw);A.jump('px',2);A.jump('py',1);
 function draw(){const[name,f,sub]=FS[fi],fy=f(P.x),on=fy===P.y,px=A.v('px'),py=A.v('py'),fs=f(px); /* P exact, (px; py) — where it is drawn */
  const cd=curve(f,X,Y,-7.6,7.6);
  let g=plane(300,240,u,ox,oy)+`<path d="${cd}" stroke="${C.a}" stroke-width="8" fill="none" opacity=".14"/><path d="${cd}" stroke="${C.a}" stroke-width="3" fill="none"/>`;
  g+=`<line x1="${X(px)}" y1="${oy}" x2="${X(px)}" y2="${Y(py)}" stroke="${C.b}" stroke-dasharray="3 3"/><line x1="${ox}" y1="${Y(py)}" x2="${X(px)}" y2="${Y(py)}" stroke="${C.ac}" stroke-dasharray="3 3"/>`;
  if(!on&&Math.abs(fs)<7)g+=`<circle cx="${X(px)}" cy="${Y(fs)}" r="4" fill="${C.a}"/>`;
  g+=`<circle data-h="P" cx="${X(px)}" cy="${Y(py)}" r="12" fill="${on?C.ok:C.ac}" fill-opacity=".35" stroke="${on?C.ok:C.ac}" stroke-width="2.5" style="cursor:grab"/>`;
  g+=`<text x="${X(px)+14}" y="${Y(py)-10}" fill="${on?C.ok:C.tx}" font-size="12" font-weight="800">(${num(P.x)}; ${num(P.y)})</text>`;
  put(root,'opg',g);
  put(root,'opb',FS.map((F,i)=>`<button data-f="${i}" style="${i===fi?'border-color:var(--ok);color:var(--ok)':''}">${F[0]}</button>`).join(''));
  $(root,'opi').innerHTML=`Точка (${num(P.x)}; ${num(P.y)}). Підставляємо x = ${num(P.x)}: ${sub(P.x)} = <b>${num(fy)}</b><br>
   ${on?`<b style="color:${C.ok}">${num(fy)} = ${num(P.y)} — точка лежить на графіку ✓</b>`:`<span style="color:${C.ac}">${num(fy)} ≠ ${num(P.y)} — точка не на графіку.</span> <span class="mu">На графіку над цим x лежить точка (${num(P.x)}; ${num(fy)}).</span>`}
   ${P.x===0?`<br><span class="mu">x = 0 — це перетин з віссю Oy.</span>`:''}${on&&P.y===0?`<br><span class="mu">y = 0 — x = ${num(P.x)} є нулем функції.</span>`:''}`}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;fi=+b.dataset.f;draw()});
 drag(svg,(h,q)=>{P={x:Math.max(-7,Math.min(7,Math.round((q.x-ox)/u))),y:Math.max(-5,Math.min(5,Math.round((oy-q.y)/u)))};A.to('px',P.x,{tau:45});A.to('py',P.y,{tau:45});draw()});draw()}};

/* ---------- powers and logarithms as a chain of multiplications ---------- */
const powers={name:'Ланцюжок степенів',island:1,desc:'Степінь — скільки разів множимо, логарифм — скільки кроків зробили. Від’ємний показник — кроки назад, діленням.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 150"><g id="pwg"></g></svg>${slider('pa2','Основа a',2,5,1,2)}${slider('pn','Показник n',-3,6,1,5)}<div class="lab-info" id="pwi"></div>`;
 const fmt=(a,k)=>k>=0?String(a**k):`1/${a**(-k)}`;
 sliders(root,['pa2','pn'],()=>{const a=val(root,'pa2'),n=val(root,'pn'),m=Math.abs(n),ms=Math.abs(sv(root,'pn')),step=Math.min(44,260/Math.max(1,ms)),x0=150-step*ms/2,y=85;
  /* spacing follows the smooth length; a link that is being added or removed fades */
  const cnt=Math.max(m,Math.ceil(ms-1e-6));
  let g='';for(let i=0;i<=cnt;i++){const k=n>=0?i:-i,x=x0+i*step,last=i===m,v=fmt(a,k),op=clamp(ms-i+1,0,1);if(op<=0)continue;
   g+=`<g opacity="${op.toFixed(3)}">`;
   g+=`<circle cx="${x}" cy="${y}" r="${step>36?18:15}" fill="#173a48" stroke="${last?C.ok:C.a}" stroke-width="2"/><text x="${x}" y="${y+4}" text-anchor="middle" fill="${last?C.ok:C.tx}" font-size="${v.length>4?8:v.length>2?10:13}" font-weight="800">${v}</text>`;
   g+=`<text x="${x}" y="${y+36}" text-anchor="middle" fill="${C.mu}" font-size="10" font-weight="800">${a}${k<0?'⁻':''}${String(Math.abs(k)).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}</text>`;
   if(i<cnt)g+=`<text x="${x+step/2}" y="${y-26}" text-anchor="middle" fill="${C.lt}" font-size="11" font-weight="800" opacity="${clamp(ms-i,0,1).toFixed(3)}">${n>=0?'×':'÷'}${a}</text>`;
   g+='</g>'}
  put(root,'pwg',g);const v=fmt(a,n),sup=String(Math.abs(n)).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
  $(root,'pwi').innerHTML=`<b>${a}${n<0?'⁻':''}${sup} = ${v}</b> — ${n>0?`${n} ${plur(n)} помножили на ${a}`:n===0?'жодного разу не множили: a⁰ = 1':`${m} ${plur(m)} поділили на ${a}`}<br>
   <span style="color:${C.ok}">log<sub>${a}</sub> ${v} = ${String(n).replace('-','−')}</span> — логарифм рахує саме ці кроки${n<0?' (зі знаком мінус, бо йшли назад)':''}.`});
 function plur(k){return k%10===1&&k%100!==11?'раз':k%10>=2&&k%10<=4&&(k%100<12||k%100>14)?'рази':'разів'}}};

/* ---------- nets: surface area as an unfolded solid ---------- */
const nets={name:'Розгортки',island:2,desc:'Розріж тіло по ребрах і розклади на столі. Площа поверхні — сума площ усіх шматків.',
mount(root){
 const NM=['Куб','Паралелепіпед','Циліндр'],CT={0:[['na','a',1,5,3]],1:[['na','a',1,5,3],['nb','b',1,5,2],['nc','c',1,5,4]],2:[['nR','R',1,4,2],['nh','h',1,6,4]]};
 let sh=0;const S={na:3,nb:2,nc:4,nR:2,nh:4};
 root.innerHTML=`<div class="seg" id="nsg"></div><svg class="lab-svg" viewBox="0 0 300 240"><g id="ng"></g></svg><div id="nsl"></div><div class="lab-info" id="ni"></div>`;
 function ctrls(){$(root,'nsg').innerHTML=NM.map((n,i)=>`<button data-n="${i}" class="${i===sh?'on':''}">${n}</button>`).join('');
  $(root,'nsl').innerHTML=CT[sh].map(([id,l,mn,mx])=>slider(id,l,mn,mx,1,S[id])).join('');
  sliders(root,CT[sh].map(c=>c[0]),draw)}
 const R_=(x,y,w,h,col,lab)=>`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${col}" fill-opacity=".3" stroke="${col}" stroke-width="2"/>`+
  (lab&&w>22&&h>14?`<text x="${(x+w/2).toFixed(1)}" y="${(y+h/2+4).toFixed(1)}" text-anchor="middle" fill="${C.tx}" font-size="11" font-weight="800">${lab}</text>`:'');
 function draw(){const G={};CT[sh].forEach(([id])=>{S[id]=val(root,id);G[id]=sv(root,id)});let g='',info='';
  if(sh<2){{const a=G.na,b=sh?G.nb:a,c=sh?G.nc:a,W=2*a+2*b,H=c+2*b,u=Math.min(280/W,224/H),x0=150-W*u/2,y0=120-H*u/2; /* smooth layout */
   const e=S.na,ab=e*(sh?S.nb:e),bc=(sh?S.nb:e)*(sh?S.nc:e),ac=e*(sh?S.nc:e); /* exact labels */
   g+=R_(x0+b*u,y0,a*u,b*u,C.a,ab)+R_(x0,y0+b*u,b*u,c*u,C.d,bc)+R_(x0+b*u,y0+b*u,a*u,c*u,C.b,ac)+R_(x0+(a+b)*u,y0+b*u,b*u,c*u,C.d,bc)+R_(x0+(a+2*b)*u,y0+b*u,a*u,c*u,C.b,ac)+R_(x0+b*u,y0+(b+c)*u,a*u,b*u,C.a,ab)}
   const a=S.na,b=sh?S.nb:a,c=sh?S.nc:a,ac=a*c,ab=a*b,bc=b*c,S_=2*(ab+bc+ac);
   info=sh?`Три пари однакових граней: <b style="color:${C.a}">2·${ab}</b> + <b style="color:${C.d}">2·${bc}</b> + <b style="color:${C.b}">2·${ac}</b> = <b>${S_}</b><br><span class="mu">S = 2(ab + bc + ac). Об’єм для порівняння: abc = ${a*b*c}.</span>`
    :`Шість однакових квадратів по ${a}² = ${a*a}: S = 6 · ${a*a} = <b>${S_}</b><br><span class="mu">Об’єм для порівняння: ${a}³ = ${a*a*a} — це кубики, а не квадратики.</span>`}
  else{{const R=G.nR,h=G.nh,L=2*Math.PI*R,W=Math.max(L,2*R),H=h+4*R,u=Math.min(284/W,224/H),x0=150-L*u/2,y0=120-H*u/2,cx=150;
   g+=`<circle cx="${cx}" cy="${(y0+R*u).toFixed(1)}" r="${(R*u).toFixed(1)}" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/>`+R_(x0,y0+2*R*u,L*u,h*u,C.b,`${2*S.nR*S.nh}π`)+
    `<circle cx="${cx}" cy="${(y0+(3*R+h)*u).toFixed(1)}" r="${(R*u).toFixed(1)}" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/>`}
   const R=S.nR,h=S.nh,L=2*Math.PI*R;
   info=`Бічна поверхня — прямокутник <b>2πR × h</b> = 2π·${R}·${h} = <b style="color:${C.b}">${2*R*h}π</b> ≈ ${num(r2(2*R*h*Math.PI))}<br>
    Дві основи: 2 · πR² = <b style="color:${C.a}">${2*R*R}π</b>. Повна поверхня: <b>${2*R*h+2*R*R}π</b><br><span class="mu">Довжина прямокутника — це обвід круга: 2π·${R} ≈ ${num(r2(L))}.</span>`}
  put(root,'ng',g);put(root,'ni',info)}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;sh=+b.dataset.n;ctrls()});ctrls()}};

/* ---------- meeting and catching up on a road ---------- */
const meet={name:'Назустріч і навздогін',island:3,desc:'Рухай повзунок часу й дивись на відстань між мандрівниками: вона зменшується на швидкість зближення щогодини.',
mount(root){
 let mode=0;
 root.innerHTML=`<div class="seg" id="mtm"></div><svg class="lab-svg" viewBox="0 0 300 150"><g id="mtg"></g></svg>${slider('mv1','v₁ (жовтий), км/год',5,30,5,20)}${slider('mv2','v₂ (блакитний), км/год',5,30,5,25)}${slider('md','Відстань, км',10,90,10,90)}${slider('mt','Час, год',0,5,0.25,1)}<div class="lab-info" id="mti"></div>`;
 function draw(){const v1=val(root,'mv1'),v2=val(root,'mv2'),d=val(root,'md');let t=val(root,'mt');
  put(root,'mtm',['Назустріч','Навздогін'].map((n,i)=>`<button data-m="${i}" class="${i===mode?'on':''}">${n}</button>`).join(''));
  const vz=mode?v1-v2:v1+v2,tm=vz>0?d/vz:Infinity;
  {const V1=sv(root,'mv1'),V2=sv(root,'mv2'),D=sv(root,'md'),T=sv(root,'mt'); /* smooth picture */
  const vs=mode?V1-V2:V1+V2,ts=vs>0?D/vs:Infinity,tt=Math.min(T,ts);
  const span=mode?D+V2*5:D,u=260/span,X=x=>20+x*u;
  const a=V1*tt,b=mode?D+V2*tt:D-V2*tt,gap=Math.abs(b-a);
  let g=`<rect x="14" y="88" width="272" height="14" rx="7" fill="#173a48" stroke="${C.ln}" stroke-width="2"/>`;
  g+=`<line x1="${X(Math.min(a,b))}" y1="70" x2="${X(Math.max(a,b))}" y2="70" stroke="${C.lt}" stroke-width="2"/>`+(gap>0.01?`<text x="${(X(a)+X(b))/2}" y="62" text-anchor="middle" fill="${C.lt}" font-size="12" font-weight="800">${num(r2(gap))} км</text>`:'');
  g+=`<circle cx="${X(a)}" cy="95" r="9" fill="${C.a}" stroke="${C.tx}" stroke-width="2"/><circle cx="${X(b)}" cy="95" r="9" fill="${C.b}" stroke="${C.tx}" stroke-width="2"/>`;
  g+=`<text x="${X(0)}" y="128" text-anchor="middle" fill="${C.mu}" font-size="11" font-weight="800">старт</text><text x="${X(D)}" y="128" text-anchor="middle" fill="${C.mu}" font-size="11" font-weight="800">${d} км</text>`;
  put(root,'mtg',g)}
  const met=vz>0&&t>=tm-1e-9,tStr=x=>`${num(r2(x))} год${Number.isInteger(x*60)&&!Number.isInteger(x)?` (${x*60} хв)`:''}`;
  $(root,'mti').innerHTML=`Швидкість зближення: ${mode?`${v1} − ${v2}`:`${v1} + ${v2}`} = <b>${vz}</b> км/год<br>`+
   (vz<=0?`<span style="color:${C.ac}">Жовтий не швидший за блакитного — відстань не зменшується, він не наздожене.</span>`:
   (met?`<b style="color:${C.ok}">${mode?'Наздогнав':'Зустрілись'} через ${d} : ${vz} = ${tStr(tm)}</b>${t>tm+1e-9?`<br><span class="mu">Далі відстань уже нуль — вони разом.</span>`:''}`:`Через ${num(t)} год відстань: ${d} − ${vz} · ${num(t)} = <b>${num(r2(d-vz*t))}</b> км`))}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;mode=+b.dataset.m;if(mode){setv(root,'mv1',15);setv(root,'mv2',5);setv(root,'md',10)}else{setv(root,'mv1',20);setv(root,'mv2',25);setv(root,'md',90)}draw()});
 sliders(root,['mv1','mv2','md','mt'],draw)}};

/* ---------- two pipes filling a pool ---------- */
const pool={name:'Дві труби',island:3,desc:'Кожна труба щогодини наповнює свою частинку басейну. Разом частинки додаються — і басейн повний швидше, ніж від будь-якої труби окремо.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 150"><g id="plg"></g></svg>${slider('pt1','Перша сама, год',2,12,1,6)}${slider('pt2','Друга сама, год',2,12,1,3)}${slider('ph','Минуло годин',0,6,0.5,1)}<div class="lab-info" id="pli"></div>`;
 const gcd=(a,b)=>b?gcd(b,a%b):a,F=(p,q)=>{const g=gcd(p,q);p/=g;q/=g;return q===1?String(p):`${p}/${q}`};
 sliders(root,['pt1','pt2','ph'],()=>{const T1=val(root,'pt1'),T2=val(root,'pt2'),h=val(root,'ph'),L=T1*T2/gcd(T1,T2);
  const tot=h/T1+h/T2,full=tot>=1,w=260,x0=20,y0=40,H=60;
  const f1=sv(root,'ph')/sv(root,'pt1'),f2=sv(root,'ph')/sv(root,'pt2'),s=f1+f2>=1?1/(f1+f2):1; /* smooth fill */
  let g=`<rect x="${x0}" y="${y0}" width="${w}" height="${H}" rx="6" fill="#173a48" stroke="${C.tx}" stroke-width="2"/>`;
  g+=`<rect x="${x0}" y="${y0}" width="${(w*f1*s).toFixed(1)}" height="${H}" fill="${C.a}" fill-opacity=".6"/><rect x="${(x0+w*f1*s).toFixed(1)}" y="${y0}" width="${(w*f2*s).toFixed(1)}" height="${H}" fill="${C.b}" fill-opacity=".6"/>`;
  if(L<=60)for(let i=1;i<L;i++)g+=`<line x1="${(x0+w*i/L).toFixed(1)}" y1="${y0}" x2="${(x0+w*i/L).toFixed(1)}" y2="${y0+H}" stroke="${C.ln}" stroke-width="1"/>`;
  g+=`<text x="150" y="125" text-anchor="middle" fill="${full?C.ok:C.tx}" font-size="13" font-weight="800">${full?'басейн повний':`наповнено ${num(r2(tot*100))}%`}</text>`;
  put(root,'plg',g);const tt=T1*T2/(T1+T2);
  $(root,'pli').innerHTML=`За годину: <b style="color:${C.a}">1/${T1}</b> + <b style="color:${C.b}">1/${T2}</b> = ${L/T1}/${L} + ${L/T2}/${L} = <b>${F(L/T1+L/T2,L)}</b> басейну<br>
   Разом увесь басейн за 1 : ${F(L/T1+L/T2,L)} = <b style="color:${C.ok}">${F(T1*T2,T1+T2)} год</b>${Number.isInteger(tt)?'':` ≈ ${num(r2(tt))} год`}
   <br><span class="mu">Найшвидша сама — ${Math.min(T1,T2)} год. Разом швидше.</span>`});
 }};

/* ---------- urn: exact probability vs. frequency in many draws ---------- */
const urn={name:'Мішечок з кульками',island:3,desc:'Ймовірність — частка сприятливих серед усіх. Потягни кульку багато разів — частота наблизиться до ймовірності.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 130"><g id="ug"></g></svg>${slider('ur','Червоних',1,15,1,5)}${slider('ub','Синіх',1,15,1,15)}
  <div class="lab-btns"><button id="u1">Витягти 1</button><button id="u100">Витягти 100</button><button id="u0">Скинути</button></div><div class="lab-info" id="ui"></div>`;
 let n=0,hit=0,last=-1,pr=null,pb=null,fr=0,fb=0;const gcd=(a,b)=>b?gcd(b,a%b):a;
 function draw(){const r=val(root,'ur'),b=val(root,'ub'),N=r+b,per=Math.min(15,N),rad=N>15?8:9;let g='';
  /* counts changed: start a fresh count and let the newly added balls pop in */
  if(r!==pr||b!==pb){if(pr!==null){n=hit=0;last=-1}fr=pr===null?r:pr;fb=pb===null?b:pb;pr=r;pb=b}
  for(let i=0;i<N;i++){const sp=2*rad+3,cx=150-(per-1)*sp/2+(i%per)*sp,cy=30+Math.floor(i/per)*(2*rad+8),isNew=i<r?i>=fr:i-r>=fb;
   g+=`<circle${isNew?' class="bin"':''} cx="${cx}" cy="${cy}" r="${rad}" fill="${i<r?C.ac:C.b}" fill-opacity=".85"${i===last?` stroke="${C.lt}" stroke-width="3"`:''}/>`}
  put(root,'ug',g);const d=gcd(r,N);
  $(root,'ui').innerHTML=`P(червона) = ${r} / (${r} + ${b}) = ${r}/${N}${d>1?` = ${r/d}/${N/d}`:''} ≈ <b>${num(r2(r/N))}</b><br>`+
   (n?`Витягли ${n} ${n%10===1&&n%100!==11?'раз':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'рази':'разів'}, червоних ${hit}: частота ${hit}/${n} ≈ <b style="color:${C.ok}">${num(r2(hit/n))}</b>`:'<span class="mu">Потягни кульки — і порівняй частоту з ймовірністю.</span>')}
 function pull(k){const r=val(root,'ur'),N=r+val(root,'ub');fr=r;fb=N-r;for(let i=0;i<k;i++){last=Math.floor(Math.random()*N);n++;if(last<r)hit++}draw()}
 root.querySelector('#u1').onclick=()=>pull(1);root.querySelector('#u100').onclick=()=>pull(100);root.querySelector('#u0').onclick=()=>{n=hit=0;last=-1;draw()};
 sliders(root,['ur','ub'],draw)}};

/* ---------- mean, median, mode on a dot plot ---------- */
const stats={name:'Середнє, медіана, мода',island:3,desc:'Змінюй п’ять чисел. Середнє — точка рівноваги, медіана — посередині впорядкованого ряду, мода — найвища купка.',
mount(root){
 const ids=['x1','x2','x3','x4','x5'],init=[2,2,3,5,8];
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 150"><g id="stg"></g></svg>${ids.map((id,i)=>slider(id,'Число '+(i+1),0,10,1,init[i])).join('')}<div class="lab-info" id="sti"></div>`;
 const A=animOf(root,()=>D());
 function D(){const v=ids.map(id=>val(root,id)),s=[...v].sort((a,b)=>a-b),sum=v.reduce((a,b)=>a+b,0),mean=sum/5,med=s[2];
  const w=ids.map(id=>sv(root,id)),ws=[...w].sort((a,b)=>a-b),wmean=w.reduce((a,b)=>a+b,0)/5,wmed=ws[2]; /* smooth positions */
  const cnt={};v.forEach(x=>cnt[x]=(cnt[x]||0)+1);const mx=Math.max(...Object.values(cnt)),modes=mx>1?Object.keys(cnt).filter(k=>cnt[k]===mx).map(Number).sort((a,b)=>a-b):[];
  const X=x=>25+x*25,y0=110;let g=`<line x1="15" y1="${y0}" x2="285" y2="${y0}" stroke="${C.mu}" stroke-width="2"/>`;
  for(let x=0;x<=10;x++)g+=`<line x1="${X(x)}" y1="${y0}" x2="${X(x)}" y2="${y0+5}" stroke="${C.mu}"/><text x="${X(x)}" y="${y0+18}" text-anchor="middle" fill="${C.mu}" font-size="10" font-weight="800">${x}</text>`;
  /* each dot slides to its number and settles onto its stack */
  const st={};v.forEach((x,i)=>{const k=st[x]=(st[x]||0)+1;A.to('y'+i,y0-k*18+6,{tau:90,e:.05});g+=`<circle cx="${X(w[i])}" cy="${A.v('y'+i)}" r="8" fill="${modes.includes(x)?C.a:C.b}" fill-opacity=".85"/>`});
  g+=`<polygon points="${X(wmean)},${y0+2} ${X(wmean)-9},${y0+16} ${X(wmean)+9},${y0+16}" fill="${C.ok}"/><line x1="${X(wmed)}" y1="14" x2="${X(wmed)}" y2="${y0}" stroke="${C.lt}" stroke-width="2" stroke-dasharray="4 3"/><text x="${X(wmed)}" y="12" text-anchor="middle" fill="${C.lt}" font-size="10" font-weight="800">медіана</text>`;
  put(root,'stg',g);
  $(root,'sti').innerHTML=`Впорядковано: ${s.map((x,i)=>i===2?`<b style="color:${C.lt}">${x}</b>`:x).join(', ')} → медіана <b style="color:${C.lt}">${med}</b><br>
   Середнє: ${sum} : 5 = <b style="color:${C.ok}">${num(r2(mean))}</b> <span class="mu">(трикутник — точка рівноваги)</span><br>
   Мода: ${modes.length?`<b style="color:${C.a}">${modes.join(' і ')}</b> — ${mx} ${mx<5?'рази':'разів'}`:'<span class="mu">немає — усі числа різні</span>'}`}
 sliders(root,ids,D)}};

/* ---------- derivative: secant -> tangent ---------- */
const TF=[{n:'x²',f:x=>x*x,d:x=>2*x,df:'2x'},{n:'x³ − 3x',f:x=>x**3-3*x,d:x=>3*x*x-3,df:'3x² − 3'},{n:'sin x',f:Math.sin,d:Math.cos,df:'cos x'}];
const tangent={name:'Дотична',island:1,desc:'Січна через дві точки графіка. Зменшуй крок h — і вона прилипає до дотичної. Її нахил і є похідна.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="tg"></g></svg><div class="lab-btns" id="tb"></div>
  ${slider('tx','x₀',-2.5,2.5,0.5,1)}${slider('th','h',0,2,0.1,1)}<div class="lab-info" id="ti"></div>`;
 let fi=0;const u=30,ox=150,oy=165,X=x=>ox+x*u,Y=y=>oy-y*u;
 const A=animOf(root,draw);TF.forEach((_,i)=>A.to('w'+i,i===fi?1:0,{tau:160}));
 const mix=(k,x)=>TF.reduce((s,t,i)=>s+A.v('w'+i)*t[k](x),0);
 const fx=v=>(Math.abs(v*100-Math.round(v*100))<1e-9?'= ':'≈ ')+num(v);
 function draw(){const x0=val(root,'tx'),h=val(root,'th'),xs=sv(root,'tx'),hs=sv(root,'th'),t=TF[fi];
  const F=x=>mix('f',x),D=x=>mix('d',x);let g=plane(300,240,u,ox,oy);
  const d=curve(F,X,Y,-5.2,5.2);
  g+=`<path d="${d}" fill="none" stroke="${C.b}" stroke-width="8" opacity=".14"/><path d="${d}" fill="none" stroke="${C.b}" stroke-width="3"/>`;
  const y0=F(xs),k=D(xs),L=x=>y0+k*(x-xs);
  g+=`<line x1="${X(-6)}" y1="${Y(L(-6))}" x2="${X(6)}" y2="${Y(L(6))}" stroke="${C.a}" stroke-width="2.5"/>`;
  if(hs>0.02){const x1=xs+hs,y1=F(x1),m=(y1-y0)/hs,S=x=>y0+m*(x-xs);
   g+=`<line x1="${X(-6)}" y1="${Y(S(-6))}" x2="${X(6)}" y2="${Y(S(6))}" stroke="${C.c}" stroke-width="2" stroke-dasharray="6 5"/>`;
   g+=`<path d="M${X(xs)} ${Y(y0)} H${X(x1)} V${Y(y1)}" fill="none" stroke="${C.lt}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
   g+=`<circle cx="${X(x1)}" cy="${Y(y1)}" r="5" fill="${C.c}"/>`}
  g+=`<circle cx="${X(xs)}" cy="${Y(y0)}" r="6" fill="${C.a}"/>`;
  put(root,'tg',g);
  put(root,'tb',TF.map((q,i)=>`<button data-f="${i}" style="${i===fi?'border-color:var(--ok);color:var(--ok)':''}">f(x) = ${q.n}</button>`).join(''));
  const k0=t.d(x0),sec=h>0?(t.f(x0+h)-t.f(x0))/h:null,dir=Math.abs(k0)<1e-9?'<b>f′ = 0</b> — дотична горизонтальна: тут вершина, мінімум чи максимум.':k0>0?'f′ &gt; 0 — функція тут <b>зростає</b>.':'f′ &lt; 0 — функція тут <b>спадає</b>.';
  put(root,'ti',`${h>0?`<span style="color:${C.c}">Нахил січної</span> = (f(x₀ + h) − f(x₀)) / h ${fx(sec)}<br>`:`<b style="color:${C.ok}">h = 0</b> — січна злилася з дотичною.<br>`}
   <span style="color:${C.a}">Нахил дотичної</span>: f′(x) = ${t.df}, &nbsp;f′(${num(x0)}) ${fx(k0)}<br>${dir}`)}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;fi=+b.dataset.f;TF.forEach((_,i)=>A.to('w'+i,i===fi?1:0,{tau:160}));draw()});
 sliders(root,['tx','th'],draw)}};

/* ---------- integral: stripes under the graph ---------- */
const AF=[{n:'x²',f:x=>x*x,F:x=>x**3/3,Fs:'x³ / 3',top:9.5},{n:'x + 1',f:x=>x+1,F:x=>x*x/2+x,Fs:'x² / 2 + x',top:4.5},{n:'sin x',f:Math.sin,F:x=>-Math.cos(x),Fs:'−cos x',top:1.15}];
const area={name:'Площа під графіком',island:1,desc:'Розріж площу на смужки-прямокутники. Чим більше смужок, тим точніше — а точна відповідь дає первісна: F(b) − F(0).',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="ag"></g></svg><div class="lab-btns" id="ab"></div>
  ${slider('ar','b',0.5,3,0.5,3)}${slider('an','смужок n',1,40,1,3)}<div class="lab-info" id="ai"></div>`;
 let fi=0;const ox=34,oy=212,ux=80;
 const A=animOf(root,draw);const pick=()=>{AF.forEach((_,i)=>A.to('w'+i,i===fi?1:0,{tau:160}));A.to('uy',196/AF[fi].top,{tau:160,e:1e-3})};pick();
 const mix=x=>AF.reduce((s,t,i)=>s+A.v('w'+i)*t.f(x),0);
 const fx=v=>(Math.abs(v*100-Math.round(v*100))<1e-9?'= ':'≈ ')+num(v);
 function draw(){const b=val(root,'ar'),n=val(root,'an'),bs=sv(root,'ar'),t=AF[fi],uy=A.v('uy'),X=x=>ox+x*ux,Y=y=>oy-y*uy;
  let g='';for(let x=0;x<=3.5;x+=0.5)g+=`<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${oy}" stroke="${C.grid}"/>`+(x%1===0?`<text x="${X(x)}" y="${oy+16}" text-anchor="middle" fill="${C.mu}" font-size="11">${x}</text>`:'');
  const yt=t.top>5?[2,4,6,8]:t.top>2?[1,2,3,4]:[0.5,1];
  yt.forEach(y=>g+=`<line x1="${ox}" y1="${Y(y)}" x2="300" y2="${Y(y)}" stroke="${C.grid}"/><text x="${ox-6}" y="${Y(y)+4}" text-anchor="end" fill="${C.mu}" font-size="11">${num(y)}</text>`);
  const w=bs/n;let sum=0;
  for(let i=0;i<n;i++){const xm=(i+.5)*w,h=mix(xm);sum+=t.f((i+.5)*b/n)*b/n;
   g+=`<rect x="${X(i*w).toFixed(1)}" y="${Math.min(Y(h),oy).toFixed(1)}" width="${(w*ux).toFixed(2)}" height="${Math.abs(h*uy).toFixed(1)}" fill="${C.a}" fill-opacity=".38" stroke="${C.a}" stroke-width="${n>20?0.5:1.2}"/>`}
  let d='';for(let x=0;x<=bs+1e-9;x+=0.02)d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(mix(x)).toFixed(1);d+=`L${X(bs)} ${oy} L${X(0)} ${oy}Z`;
  g+=`<path d="${d}" fill="${C.b}" fill-opacity=".14"/>`;
  g+=`<path d="${curve(mix,X,Y,0,3.3)}" fill="none" stroke="${C.b}" stroke-width="3"/>`;
  g+=`<line x1="${ox}" y1="${oy}" x2="300" y2="${oy}" stroke="${C.axis}" stroke-width="1.5"/><line x1="${ox}" y1="0" x2="${ox}" y2="${oy}" stroke="${C.axis}" stroke-width="1.5"/>`;
  g+=`<line x1="${X(bs)}" y1="0" x2="${X(bs)}" y2="${oy}" stroke="${C.lt}" stroke-dasharray="4 4"/><text x="${X(bs)}" y="12" text-anchor="middle" fill="${C.lt}" font-size="12" font-weight="800">b</text>`;
  put(root,'ag',g);
  put(root,'ab',AF.map((q,i)=>`<button data-f="${i}" style="${i===fi?'border-color:var(--ok);color:var(--ok)':''}">f(x) = ${q.n}</button>`).join(''));
  const ex=t.F(b)-t.F(0),err=Math.abs(sum-ex);
  put(root,'ai',`<span style="color:${C.a}">Сума ${n} ${n%10===1&&n!==11?'смужки':'смужок'}</span> ≈ ${num(sum)}<br>
   <span style="color:${C.b}">Точна площа</span> = F(${num(b)}) − F(0) ${fx(ex)}, &nbsp;де F(x) = ${t.Fs}<br>
   <span class="mu">${err<0.005?'Смужки вже майже не відрізнити від площі.':'Різниця '+num(err)+' — додай смужок, і вона зникатиме.'}</span>`)}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;fi=+b.dataset.f;pick();draw()});
 sliders(root,['ar','an'],draw)}};

/* ---------- system of two linear equations: two lines ---------- */
const system={name:'Дві прямі — одна система',island:0,desc:'Кожне рівняння — пряма. Розв’язок системи — точка, де вони перетинаються. Зроби прямі паралельними або такими, що збігаються.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="yg"></g></svg><div class="lab-f" id="yf"></div>
  ${slider('k1','k₁',-3,3,0.5,1)}${slider('b1','b₁',-6,6,1,1)}${slider('k2','k₂',-3,3,0.5,3)}${slider('b2','b₂',-6,6,1,-5)}<div class="lab-info" id="yi"></div>`;
 const u=20,ox=150,oy=140,X=x=>ox+x*u,Y=y=>oy-y*u;
 const fx=v=>(Math.abs(v*100-Math.round(v*100))<1e-9?'= ':'≈ ')+num(v);
 sliders(root,['k1','b1','k2','b2'],()=>{const k1=val(root,'k1'),b1=val(root,'b1'),k2=val(root,'k2'),b2=val(root,'b2'),K1=sv(root,'k1'),B1=sv(root,'b1'),K2=sv(root,'k2'),B2=sv(root,'b2');
  let g=plane(300,240,u,ox,oy);const same=k1===k2&&b1===b2;
  [[K1,B1,C.a],[K2,B2,C.b]].forEach(([k,b,col],i)=>{const d=curve(x=>k*x+b,X,Y,-7.6,7.6);g+=`<path d="${d}" stroke="${col}" stroke-width="${i?3:6}" fill="none"${i&&same?' stroke-dasharray="7 6"':''} opacity="${i?1:.85}"/>`});
  if(Math.abs(K1-K2)>1e-3){const x=(B2-B1)/(K1-K2),y=K1*x+B1;if(Math.abs(x)<8&&Math.abs(y)<8)g+=`<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="${C.ac}" stroke="${C.tx}" stroke-width="1.5"/>`}
  put(root,'yg',g);
  const P1=polyStr([[k1,'x'],[b1,'']]),P2=polyStr([[k2,'x'],[b2,'']]),r1=P1.slice(4),r2=P2.slice(4);
  put(root,'yf',`<span style="color:${C.a}">${P1}</span><br><span style="color:${C.b}">${P2}</span>`);
  let info;
  if(k1!==k2){const x=(b2-b1)/(k1-k2),y=k1*x+b1;
   info=`Нахили різні — прямі перетинаються в одній точці. <b>Один розв’язок</b>.<br>Прирівнюємо праві частини: ${r1} = ${r2} ⇒ <b style="color:${C.ac}">x ${fx(x)}, y ${fx(y)}</b>`}
  else if(b1!==b2)info=`k₁ = k₂, а b різні — прямі <b>паралельні</b>. Спільних точок немає: <b>жодного розв’язку</b>.`;
  else info=`Прямі <b>збігаються</b> — кожна їхня точка підходить. <b>Безліч розв’язків</b>.`;
  put(root,'yi',info)})}};

/* ---------- progressions: bars, and the reversed copy for the sum ---------- */
const prog={name:'Сходинки прогресій',island:3,desc:'Арифметична додає d, геометрична множить на q. Переверни копію сходинок — і побачиш, звідки формула суми.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 230"><g id="rg"></g></svg><div class="lab-btns" id="rb"></div>
  ${slider('ra','a₁',1,5,1,2)}<div id="rdw">${slider('rd','d',-2,4,1,3)}</div><div id="rqw">${slider('rq','q',-2,3,0.5,2)}</div>${slider('rn','n',2,8,1,5)}<div class="lab-info" id="ri"></div>`;
 let geo=false,flip=true;const A=animOf(root,draw);A.jump('sc',1);A.jump('fl',1);
 const term=(a,d,q,i)=>geo?a*q**(i-1):a+d*(i-1);
 const fx=v=>(Math.abs(v*100-Math.round(v*100))<1e-9?'':'≈ ')+num(v);
 function draw(){const a=val(root,'ra'),d=val(root,'rd'),q=val(root,'rq'),n=val(root,'rn'),as=sv(root,'ra'),ds=sv(root,'rd'),qs=sv(root,'rq');
  $(root,'rdw').style.display=geo?'none':'';const lb=$(root,'rav').previousSibling;if(lb)lb.textContent=(geo?'b₁':'a₁')+' = ';$(root,'rqw').style.display=geo?'':'none';
  const T=[],Ts=[];for(let i=1;i<=n;i++){T.push(term(a,d,q,i));Ts.push(term(as,ds,qs,i))}
  const pos=T.every(v=>v>0),canFlip=!geo&&pos,showF=canFlip&&flip;
  A.to('fl',showF?1:0,{tau:140});const fl=A.v('fl');
  const neg=T.some(v=>v<0),base=neg?116:200,room=neg?86:180;
  const mx=Math.max(...T.map(Math.abs),...(showF?T.map((v,i)=>v+T[n-1-i]):[1]));A.to('sc',room/mx,{tau:140});const sc=A.v('sc');
  const w=264/n,gap=Math.min(8,w*.2);let g=`<line x1="14" y1="${base}" x2="290" y2="${base}" stroke="${C.axis}" stroke-width="1.5"/>`;
  Ts.forEach((v,i)=>{const x=18+i*w,h=v*sc,top=h>=0?base-h:base;
   g+=`<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${(w-gap).toFixed(1)}" height="${Math.abs(h).toFixed(1)}" rx="3" fill="${C.a}" fill-opacity=".55" stroke="${C.a}" stroke-width="1.5"/>`;
   if(fl>0.01){const r=Ts[n-1-i]*sc;g+=`<rect x="${x.toFixed(1)}" y="${(top-r).toFixed(1)}" width="${(w-gap).toFixed(1)}" height="${Math.max(0,r).toFixed(1)}" rx="3" fill="${C.b}" fill-opacity="${(.35*fl).toFixed(2)}" stroke="${C.b}" stroke-opacity="${fl.toFixed(2)}" stroke-dasharray="4 3"/>`}
   const ly=h>=0?top-(fl>0.5?Ts[n-1-i]*sc:0)-5:base-h+13;
   g+=`<text x="${(x+(w-gap)/2).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" fill="${C.tx}" font-size="${n>6?10:12}" font-weight="800">${fx(T[i])}</text>`;
   g+=`<text x="${(x+(w-gap)/2).toFixed(1)}" y="${base+(neg?h>=0?14:-6:16)}" text-anchor="middle" fill="${C.mu}" font-size="10">${geo?'b':'a'}${'₁₂₃₄₅₆₇₈'[i]}</text>`});
  put(root,'rg',g);
  put(root,'rb',`<button data-g="0" style="${!geo?'border-color:var(--ok);color:var(--ok)':''}">арифметична</button><button data-g="1" style="${geo?'border-color:var(--ok);color:var(--ok)':''}">геометрична</button>`+
   (canFlip?`<button data-flip="1">${flip?'сховати копію':'перевернута копія'}</button>`:''));
  const S=T.reduce((s,v)=>s+v,0),last=T[n-1],sub='₁₂₃₄₅₆₇₈'[n-1];
  let info;
  if(!geo){info=`a${sub} = a₁ + d(n − 1) = ${num(a)} + ${num(d).replace(/^−/,'(−')}${d<0?')':''} · ${n-1} = <b>${num(last)}</b><br>`;
   info+=showF?`Кожен стовпчик з копією має висоту a₁ + a${sub} = ${num(a+last)}. Їх ${n}, і це <b>подвійна</b> сума: S${sub} = ${num(a+last)} · ${n} : 2 = <b style="color:${C.b}">${num(S)}</b>`:`S${sub} = (a₁ + a${sub}) / 2 · n = <b style="color:${C.b}">${num(S)}</b>`;
   if(!pos)info+='<br><span class="mu">Є від’ємні члени — копія тут не допомагає намалювати, але формула та сама.</span>'}
  else{info=`b${sub} = b₁ · qⁿ⁻¹ = ${num(a)} · ${q<0?'('+num(q)+')':num(q)}<sup>${n-1}</sup> = <b>${fx(last)}</b><br>`;
   info+=q===1?`q = 1 — усі члени однакові, S${sub} = ${num(a)} · ${n} = <b style="color:${C.b}">${num(S)}</b>`:`S${sub} = b₁(qⁿ − 1) / (q − 1) = <b style="color:${C.b}">${fx(S)}</b>`;
   if(q<0)info+='<br><span class="mu">q &lt; 0 — знаки чергуються.</span>';else if(q>0&&q<1)info+='<br><span class="mu">0 &lt; q &lt; 1 — члени зменшуються.</span>';else if(q===0)info+='<br><span class="mu">q = 0 — після першого всі нулі (для прогресії q ≠ 0).</span>'}
  put(root,'ri',info)}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-g],[data-flip]');if(!b)return;if(b.dataset.flip)flip=!flip;else geo=b.dataset.g==='1';A.kick();draw()});
 sliders(root,['ra','rd','rq','rn'],draw)}};

/* ---------- exponential / logarithmic equations and inequalities on the graph of aˣ ---------- */
const expo={name:'Графік aˣ і знак нерівності',island:0,desc:'Обери основу й праву частину. Розв’язок рівняння — де графік перетинає лінію, нерівності — де він вище чи нижче. Основа менша за 1 — графік спадає, і знак перевертається.',
mount(root){
 const BASES=[[2,1],[3,1],[1,2],[1,3]];let bi=0,sg='>',lg=false;
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="eg"></g></svg><div class="lab-f" id="ef"></div><div class="lab-btns" id="eb"></div><div class="lab-btns" id="es"></div>
  ${slider('en','n',-3,3,1,3)}<div class="lab-info" id="ei"></div>`;
 const u=24;let ox=150,oy=225;const X=x=>ox+x*u,Y=y=>oy-y*u;
 const A=animOf(root,draw);A.jump('k',Math.log(2));
 const bs=([p,q])=>q===1?String(p):`(${p}/${q})`, bt=([p,q])=>q===1?String(p):`${p}/${q}`;
 /* aⁿ for a = p/q as an exact string */
 function pw([p,q],n){const N=n>=0?p**n:q**-n,D=n>=0?q**n:p**-n;return D===1?String(N):`${N}/${D}`}
 const sup=n=>String(n).replace('-','⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
 const flip={'>':'<','<':'>','≥':'≤','≤':'≥','=':'='};
 const iv=(s,n)=>s==='='?`x = ${num(n)}`:s==='>'?`(${num(n)}; +∞)`:s==='≥'?`[${num(n)}; +∞)`:s==='<'?`(−∞; ${num(n)})`:`(−∞; ${num(n)}]`;
 function draw(){const n=val(root,'en'),N=sv(root,'en'),k=A.v('k'),b=BASES[bi],a=b[0]/b[1],up=a>1;
  ox=lg?48:150;oy=lg?140:225; /* log: room for x up to 10 and negative y */
  const f=lg?(x=>x>0?Math.log(x)/k:NaN):(x=>Math.exp(k*x));
  let g=plane(300,240,u,ox,oy);
  if(lg)g+=`<rect x="0" y="0" width="${ox}" height="240" fill="${C.ac}" fill-opacity=".07"/><text x="${ox+8}" y="34" fill="${C.ac}" font-size="11" font-weight="700">ліворуч від осі y log не існує</text>`;
  /* where the curve satisfies the inequality (smooth picture) */
  const cmp=(y,c)=>sg==='>'?y>c:sg==='≥'?y>=c-1e-9:sg==='<'?y<c:sg==='≤'?y<=c+1e-9:false;
  const C0=lg?N:Math.exp(k*N); /* level line */
  let d='',dg='',pen=false,peng=false;
  for(let px=0;px<=300;px+=2){const x=(px-ox)/u,y=f(x);if(!isFinite(y)||Y(y)<-20||Y(y)>260){pen=peng=false;continue}
   d+=(pen?'L':'M')+px+' '+Y(y).toFixed(1);pen=true;
   if(sg!=='='&&cmp(y,C0)){dg+=(peng?'L':'M')+px+' '+Y(y).toFixed(1);peng=true}else peng=false}
  g+=`<path d="${d}" stroke="${C.b}" stroke-width="3" fill="none"/>`;
  if(dg)g+=`<path d="${dg}" stroke="${C.ok}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".85"/>`;
  const ly=Y(C0);
  if(ly>-2)g+=`<line x1="0" y1="${ly.toFixed(1)}" x2="300" y2="${ly.toFixed(1)}" stroke="${C.lt}" stroke-width="1.5" stroke-dasharray="6 5"/>`;
  else g+=`<text x="296" y="14" text-anchor="end" fill="${C.lt}" font-size="11" font-weight="700">лінія y = ${lg?num(n):pw(b,n)} — вище ↑</text>`;
  /* the root: x = N (exp) or x = aᴺ (log) */
  const xr=lg?Math.exp(k*N):N;
  if(X(xr)<300){if(ly>-2)g+=`<circle cx="${X(xr).toFixed(1)}" cy="${ly.toFixed(1)}" r="6" fill="${C.ac}" stroke="${C.tx}" stroke-width="1.5"/>`;
   g+=`<line x1="${X(xr).toFixed(1)}" y1="${Math.max(0,ly).toFixed(1)}" x2="${X(xr).toFixed(1)}" y2="${oy}" stroke="${C.ac}" stroke-dasharray="3 3"/>`}
  if(sg!=='='){/* answer ray on the x-axis: x > root when the (possibly flipped) sign points right; log also needs x > 0 */
   const goRight=up===(sg==='>'||sg==='≥');
   const x0=Math.min(300,Math.max(lg?ox:0,X(xr))),x1=goRight?300:(lg?ox:0);
   if(Math.abs(x1-x0)>1)g+=`<line x1="${x0}" y1="${oy}" x2="${x1}" y2="${oy}" stroke="${C.ok}" stroke-width="5" stroke-linecap="round"/>`}
  put(root,'eg',g);
  const B=bs(b),lhs=lg?`log<sub>${bt(b)}</sub> x`:`${B}<sup>x</sup>`,rhs=lg?num(n):pw(b,n);
  put(root,'ef',`${lhs} ${sg} ${rhs}`);
  put(root,'eb',BASES.map((q,i)=>`<button data-b="${i}" style="${i===bi?'border-color:var(--ok);color:var(--ok)':''}">a = ${bt(q)}</button>`).join('')+
   `<button data-l="1" style="${lg?'border-color:var(--ok);color:var(--ok)':''}">${lg?'логарифм ✓':'логарифм'}</button>`);
  put(root,'es',['=','>','≥','<','≤'].map(s=>`<button data-s="${s}" style="${s===sg?'border-color:var(--ok);color:var(--ok)':''}">${s}</button>`).join(''));
  let info;
  if(!lg){info=`Права частина як степінь основи: ${rhs} = ${B}${sup(n)}. Основи однакові — порівнюємо показники.<br>`;
   if(sg==='=')info+=`${B}<sup>x</sup> = ${B}${sup(n)} ⇒ <b style="color:${C.ac}">x = ${num(n)}</b>`;
   else{const s2=up?sg:flip[sg];info+=`${up?`Основа ${bt(b)} > 1 — графік <b>зростає</b>, знак зберігається`:`Основа ${bt(b)} < 1 — графік <b>спадає</b>, знак <b>перевертається</b>`}: x ${s2} ${num(n)}<br>Відповідь: <b style="color:${C.ok}">${iv(s2,n)}</b>`}}
  else{const xs=pw(b,n);info=`log<sub>${bt(b)}</sub> x = ${num(n)} означає x = ${B}${sup(n)} = ${xs}. А ще під логарифмом x > 0.<br>`;
   if(sg==='=')info+=`<b style="color:${C.ac}">x = ${xs}</b> (додатне — підходить ✓)`;
   else{const s2=up?sg:flip[sg],gr=s2==='>'||s2==='≥';
    info+=`${up?`Основа > 1 — графік зростає, знак зберігається`:`Основа < 1 — графік спадає, знак перевертається`}: x ${s2} ${xs}`;
    info+=gr?`. Умова x > 0 тут уже виконується.<br>Відповідь: <b style="color:${C.ok}">${s2==='>'?'(':'['}${xs}; +∞)</b>`:`, і x > 0.<br>Відповідь: <b style="color:${C.ok}">(0; ${xs}${s2==='<'?')':']'}</b>`}}
  put(root,'ei',info)}
 root.addEventListener('click',e=>{const t=e.target.closest('[data-b],[data-s],[data-l]');if(!t)return;
  if(t.dataset.b){bi=+t.dataset.b;const[p,q]=BASES[bi];A.to('k',Math.log(p/q),{tau:120})}else if(t.dataset.s)sg=t.dataset.s;else lg=!lg;A.kick();draw()});
 sliders(root,['en'],draw)}};

/* ---------- trigonometric equations: a line meets the unit circle ---------- */
const trigeq={name:'Рівняння на колі',island:1,desc:'cos x = a — вертикальна пряма x = a, sin x = a — горизонтальна y = a. Де пряма перетинає коло, там і корені. Не дістає до кола — коренів немає.',
mount(root){
 /* values a and θ = arccos a / arcsin a as [p, q] meaning pπ/q */
 const V=[[-1.5,'−1,5'],[-1,'−1'],[-Math.sqrt(3)/2,'−√3/2'],[-Math.SQRT1_2,'−√2/2'],[-.5,'−1/2'],[0,'0'],[.5,'1/2'],[Math.SQRT1_2,'√2/2'],[Math.sqrt(3)/2,'√3/2'],[1,'1'],[1.5,'1,5']];
 const AC=[null,[1,1],[5,6],[3,4],[2,3],[1,2],[1,3],[1,4],[1,6],[0,1],null], AS=[null,[-1,2],[-1,3],[-1,4],[-1,6],[0,1],[1,6],[1,4],[1,3],[1,2],null];
 let md='cos';
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 250"><g id="tg"></g></svg><div class="lab-f" id="tf"></div><div class="lab-btns" id="tb"></div>
  ${slider('ta','a',0,10,1,6)}<div class="lab-info" id="ti"></div>`;
 const O={x:150,y:125},R=90;
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
 function ps(p,q){if(p===0)return '0';const g=gcd(Math.abs(p),q);p/=g;q/=g;const s=p<0?'−':'',m=Math.abs(p);return `${s}${m===1?'':m}π${q===1?'':'/'+q}`}
 const dg=([p,q])=>num(p*180/q)+'°';
 function draw(){const i=val(root,'ta'),I=sv(root,'ta'),lo=Math.floor(I),hi=Math.min(10,lo+1),fr_=I-lo,a=V[i][0],as=V[i][1];
  const aS=V[lo][0]+(V[hi][0]-V[lo][0])*fr_; /* smooth a for the picture */
  {const o=$(root,'tav');if(o&&o.textContent!==as)o.textContent=as} /* show the value, not its index */
  let g=plane(300,250,R/2,O.x,O.y)+`<circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="${C.axis}" stroke-width="2"/>`;
  const cosm=md==='cos';
  if(cosm)g+=`<line x1="${O.x+aS*R}" y1="0" x2="${O.x+aS*R}" y2="250" stroke="${C.b}" stroke-width="3"/>`;
  else g+=`<line x1="0" y1="${O.y-aS*R}" x2="300" y2="${O.y-aS*R}" stroke="${C.ac}" stroke-width="3"/>`;
  if(Math.abs(aS)<=1+1e-9){const t=cosm?Math.acos(Math.max(-1,Math.min(1,aS))):Math.asin(Math.max(-1,Math.min(1,aS)));
   const pts=cosm?[t,-t]:[t,Math.PI-t];
   pts.forEach((th,j)=>{const P={x:O.x+R*Math.cos(th),y:O.y-R*Math.sin(th)},r=18+j*8,large=Math.abs(th)>Math.PI?1:0,sw=th>=0?0:1;
    g+=`<path d="M${O.x+r} ${O.y} A${r} ${r} 0 ${large} ${sw} ${(O.x+r*Math.cos(th)).toFixed(1)} ${(O.y-r*Math.sin(th)).toFixed(1)}" fill="none" stroke="${C.lt}" stroke-width="2"/>`;
    g+=`<line x1="${O.x}" y1="${O.y}" x2="${P.x.toFixed(1)}" y2="${P.y.toFixed(1)}" stroke="${C.tx}" stroke-width="2"/><circle cx="${P.x.toFixed(1)}" cy="${P.y.toFixed(1)}" r="7" fill="${C.ok}" stroke="${C.tx}" stroke-width="1.5"/>`})}
  put(root,'tg',g);
  put(root,'tf',`${md} x = ${as}`);
  put(root,'tb',['cos','sin'].map(m=>`<button data-m="${m}" style="${m===md?'border-color:var(--ok);color:var(--ok)':''}">${m} x = a</button>`).join(''));
  let info;
  if(Math.abs(a)>1)info=`|a| = ${as.replace('−','')} > 1: пряма ${cosm?'x':'y'} = ${as} проходить повз коло радіуса 1. ${cosm?'Косинус':'Синус'} завжди між −1 і 1 — <b style="color:${C.ac}">коренів немає</b>.`;
  else if(cosm){const th=AC[i];
   if(a===1)info=`Одна точка (1; 0) — повернутися в неї можна лише повним обертом: <b style="color:${C.ok}">x = 2πn</b>, n ∈ Z`;
   else if(a===-1)info=`Одна точка (−1; 0): <b style="color:${C.ok}">x = π + 2πn</b>, n ∈ Z`;
   else if(a===0)info=`Точки (0; 1) і (0; −1) навпроти одна одної — крок π: <b style="color:${C.ok}">x = π/2 + πn</b>, n ∈ Z`;
   else info=`Пряма x = ${as} перетинає коло у двох точках, дзеркальних відносно Ox: ${ps(th[0],th[1])} (${dg(th)}) і ${ps(-th[0],th[1])}.<br>arccos ${as} = ${ps(th[0],th[1])}. Додаємо оберти: <b style="color:${C.ok}">x = ±${ps(th[0],th[1])} + 2πn</b>, n ∈ Z`}
  else{const th=AS[i];
   if(a===1)info=`Одна точка (0; 1): <b style="color:${C.ok}">x = π/2 + 2πn</b>, n ∈ Z`;
   else if(a===-1)info=`Одна точка (0; −1): <b style="color:${C.ok}">x = −π/2 + 2πn</b>, n ∈ Z`;
   else if(a===0)info=`Точки (1; 0) і (−1; 0) — кути 0 і π, крок π: <b style="color:${C.ok}">x = πn</b>, n ∈ Z`;
   else{const t2=[th[1]-th[0],th[1]];
    info=`Пряма y = ${as} перетинає коло в точках ${ps(th[0],th[1])} (${dg(th)}) і π − ${th[0]<0?'(':''}${ps(th[0],th[1])}${th[0]<0?')':''} = ${ps(t2[0],t2[1])} (${dg(t2)}).<br>
     <b style="color:${C.ok}">x = ${ps(th[0],th[1])} + 2πn</b> або <b style="color:${C.ok}">x = ${ps(t2[0],t2[1])} + 2πn</b><br><span class="mu">Коротко: x = (−1)ⁿ · ${th[0]<0?"("+ps(th[0],th[1])+")":ps(th[0],th[1])} + πn, n ∈ Z</span>`}}
  put(root,'ti',info)}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;md=b.dataset.m;draw()});
 sliders(root,['ta'],draw)}};

/* ---------- vectors and segments on the grid ---------- */
const vec={name:'Вектори на сітці',island:2,desc:'Тягни точки. «Відрізок»: різниці координат — катети, відстань — гіпотенуза, середина — посередині. «Два вектори»: сума — крок за кроком, а скалярний добуток 0 — прямий кут.',
mount(root){
 let md=0,P={A:{x:-3,y:-2},B:{x:3,y:2},a:{x:3,y:1},b:{x:-1,y:3}};
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 240"><g id="vg"></g></svg><div class="lab-btns" id="vb"></div><div class="lab-info" id="vi"></div>`;
 const svg=root.querySelector('svg'),u=20,ox=150,oy=120,X=x=>ox+x*u,Y=y=>oy-y*u;
 const A=animOf(root,draw);for(const k in P){A.jump(k+'x',P[k].x);A.jump(k+'y',P[k].y)}
 /* √n simplified: 5, 2√5, √13 */
 function rt(n){if(n===0)return '0';let k=1;for(let d=2;d*d<=n;d++)while(n%(d*d)===0){n/=d*d;k*=d}return n===1?String(k):`${k===1?'':k}√${n}`}
 const pr=v=>v<0?`(${num(v)})`:num(v);
 const arrow=(x0,y0,x1,y1,col,w=3,dash)=>{const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,h=10;
  return `<line x1="${x0}" y1="${y0}" x2="${(x1-ux*h*.8).toFixed(1)}" y2="${(y1-uy*h*.8).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash?' stroke-dasharray="5 4"':''}/>`+
   (L>4?`<polygon points="${x1},${y1} ${(x1-ux*h-uy*5).toFixed(1)},${(y1-uy*h+ux*5).toFixed(1)} ${(x1-ux*h+uy*5).toFixed(1)},${(y1-uy*h-ux*5).toFixed(1)}" fill="${col}"/>`:'')};
 const handle=(k,col)=>`<circle data-h="${k}" cx="${X(A.v(k+'x')).toFixed(1)}" cy="${Y(A.v(k+'y')).toFixed(1)}" r="12" fill="${col}" fill-opacity=".3" stroke="${col}" stroke-width="2.5" style="cursor:grab"/>`;
 function draw(){const v=k=>[A.v(k+'x'),A.v(k+'y')];let g=plane(300,240,u,ox,oy),info;
  if(md===0){const[ax,ay]=v('A'),[bx,by]=v('B'),dx=P.B.x-P.A.x,dy=P.B.y-P.A.y,d2=dx*dx+dy*dy;
   g+=`<polygon points="${X(ax)},${Y(ay)} ${X(bx)},${Y(ay)} ${X(bx)},${Y(by)}" fill="#173a48" stroke="none"/>`;
   g+=`<line x1="${X(ax)}" y1="${Y(ay)}" x2="${X(bx)}" y2="${Y(ay)}" stroke="${C.b}" stroke-width="4" stroke-linecap="round"/><line x1="${X(bx)}" y1="${Y(ay)}" x2="${X(bx)}" y2="${Y(by)}" stroke="${C.ac}" stroke-width="4" stroke-linecap="round"/>`;
   g+=`<line x1="${X(ax)}" y1="${Y(ay)}" x2="${X(bx)}" y2="${Y(by)}" stroke="${C.c}" stroke-width="4" stroke-linecap="round"/>`;
   const mx=(ax+bx)/2,my=(ay+by)/2;g+=`<circle cx="${X(mx)}" cy="${Y(my)}" r="5" fill="${C.lt}"/><text x="${X(mx)+8}" y="${Y(my)-8}" fill="${C.lt}" font-size="12" font-weight="800">M</text>`;
   if(dx)g+=`<text x="${X((ax+bx)/2)}" y="${Y(ay)+(by>=ay?16:-8)}" text-anchor="middle" fill="${C.b}" font-size="12" font-weight="800">${num(Math.abs(dx))}</text>`;
   if(dy)g+=`<text x="${X(bx)+(bx>=ax?8:-8)}" y="${Y((ay+by)/2)+4}" text-anchor="${bx>=ax?'start':'end'}" fill="${C.ac}" font-size="12" font-weight="800">${num(Math.abs(dy))}</text>`;
   g+=handle('A',C.a)+handle('B',C.d)+`<text x="${X(ax)-14}" y="${Y(ay)+4}" text-anchor="end" fill="${C.a}" font-size="13" font-weight="800">A</text><text x="${X(bx)+14}" y="${Y(by)+4}" fill="${C.d}" font-size="13" font-weight="800">B</text>`;
   const ms=(s)=>Number.isInteger(s/2)?num(s/2):num(s/2);
   info=`<span style="color:${C.a}">A(${num(P.A.x)}; ${num(P.A.y)})</span> → <span style="color:${C.d}">B(${num(P.B.x)}; ${num(P.B.y)})</span> · вектор AB(${num(dx)}; ${num(dy)})<br>
    Катети: <span style="color:${C.b}">|${num(P.B.x)} − ${pr(P.A.x)}| = ${num(Math.abs(dx))}</span>, <span style="color:${C.ac}">|${num(P.B.y)} − ${pr(P.A.y)}| = ${num(Math.abs(dy))}</span><br>
    <span style="color:${C.c}">AB = √(${num(dx*dx)} + ${num(dy*dy)}) = √${d2}${rt(d2)!=='√'+d2?' = <b>'+rt(d2)+'</b>':''}</span>${d2&&!Number.isInteger(Math.sqrt(d2))?` ≈ ${num(Math.sqrt(d2))}`:''}<br>
    <span style="color:${C.lt}">Середина M(${ms(P.A.x+P.B.x)}; ${ms(P.A.y+P.B.y)})</span> <span class="mu">— півсума координат</span>`}
  else{const[ax,ay]=v('a'),[bx,by]=v('b'),a=P.a,b=P.b,dot=a.x*b.x+a.y*b.y,cr=a.x*b.y-a.y*b.x,sx=a.x+b.x,sy=a.y+b.y;
   g+=`<line x1="${X(ax)}" y1="${Y(ay)}" x2="${X(ax+bx)}" y2="${Y(ay+by)}" stroke="${C.b}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"/><line x1="${X(bx)}" y1="${Y(by)}" x2="${X(ax+bx)}" y2="${Y(ay+by)}" stroke="${C.a}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"/>`;
   g+=arrow(ox,oy,X(ax+bx),Y(ay+by),C.lt,2.5,1);
   if(dot===0&&(a.x||a.y)&&(b.x||b.y)){const la=Math.hypot(ax,ay)||1,lb=Math.hypot(bx,by)||1,s=12,p1=[ox+ax/la*s,oy-ay/la*s],p2=[ox+bx/lb*s,oy-by/lb*s],p3=[p1[0]+bx/lb*s,p1[1]-by/lb*s];
    g+=`<polyline points="${p1} ${p3} ${p2}" fill="none" stroke="${C.ok}" stroke-width="2"/>`}
   g+=arrow(ox,oy,X(ax),Y(ay),C.a,3.5)+arrow(ox,oy,X(bx),Y(by),C.b,3.5)+handle('a',C.a)+handle('b',C.b);
   g+=`<text x="${X(ax)+14}" y="${Y(ay)-8}" fill="${C.a}" font-size="13" font-weight="800">a</text><text x="${X(bx)+14}" y="${Y(by)-8}" fill="${C.b}" font-size="13" font-weight="800">b</text>`;
   const kind=!(a.x||a.y)||!(b.x||b.y)?'Один із векторів нульовий.':dot===0?`<b style="color:${C.ok}">a · b = 0 — вектори перпендикулярні</b>`:cr===0?`<b style="color:${C.lt}">координати пропорційні — вектори колінеарні</b> (лежать на одній прямій)`:dot>0?'a · b > 0 — кут між векторами гострий':'a · b < 0 — кут між векторами тупий';
   const la=a.x*a.x+a.y*a.y,lb=b.x*b.x+b.y*b.y;
   info=`<span style="color:${C.a}">a(${num(a.x)}; ${num(a.y)})</span>, |a| = √${la}${rt(la)!=='√'+la?' = '+rt(la):''} · <span style="color:${C.b}">b(${num(b.x)}; ${num(b.y)})</span>, |b| = √${lb}${rt(lb)!=='√'+lb?' = '+rt(lb):''}<br>
    <span style="color:${C.lt}">a + b = (${num(a.x)} + ${pr(b.x)}; ${num(a.y)} + ${pr(b.y)}) = (${num(sx)}; ${num(sy)})</span><br>
    a · b = ${num(a.x)} · ${pr(b.x)} + ${pr(a.y)} · ${pr(b.y)} = <b>${num(dot)}</b><br>${kind}`}
  put(root,'vg',g);
  put(root,'vb',['Відрізок','Два вектори'].map((t,i)=>`<button data-v="${i}" style="${i===md?'border-color:var(--ok);color:var(--ok)':''}">${t}</button>`).join(''));
  put(root,'vi',info)}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;md=+b.dataset.v;draw()});
 drag(svg,(h,q)=>{if((md===0)!==(h==='A'||h==='B'))return;P[h]={x:clamp(Math.round((q.x-ox)/u),-7,7),y:clamp(Math.round((oy-q.y)/u),-5,5)};
  A.to(h+'x',P[h].x,{tau:45});A.to(h+'y',P[h].y,{tau:45});draw()});draw()}};

/* ---------- law of cosines: Pythagoras with a correction ---------- */
const cosine={name:'Теорема косинусів',island:2,desc:'Дві сторони й кут між ними. При 90° — Піфагор. Стисни кут — третя сторона коротшає, розкрий — довшає. На скільки саме, каже поправка −2ab cos γ.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 230"><g id="cg"></g></svg><div class="lab-f" id="cf"></div>
  ${slider('ca','a',1,6,1,5)}${slider('cb','b',1,6,1,4)}${slider('cy','Кут γ, °',15,165,15,60)}<div class="lab-info" id="ci"></div>`;
 const u=22,Cx=145,Cy=205;
 const CS={0:'0',60:'1/2',120:'−1/2',90:'0',30:'√3/2',150:'−√3/2',45:'√2/2',135:'−√2/2'};
 sliders(root,['ca','cb','cy'],()=>{const a=val(root,'ca'),b=val(root,'cb'),gm=val(root,'cy'),as=sv(root,'ca'),bs=sv(root,'cb'),gs=sv(root,'cy')*Math.PI/180;
  const Cc=[Cx,Cy],Aa=[Cx+bs*u,Cy],Bb=[Cx+as*u*Math.cos(gs),Cy-as*u*Math.sin(gs)],B9=[Cx,Cy-as*u];
  let g=`<line x1="0" y1="${Cy}" x2="300" y2="${Cy}" stroke="${C.grid}" stroke-width="1"/>`;
  g+=`<polygon points="${Cc} ${Aa} ${B9}" fill="none" stroke="${C.mu}" stroke-width="1.5" stroke-dasharray="4 4" opacity=".6"/>`;
  g+=`<polygon points="${Cc} ${Aa} ${Bb.map(v=>v.toFixed(1))}" fill="#173a48" stroke="none"/>`;
  g+=`<line x1="${Cx}" y1="${Cy}" x2="${Aa[0]}" y2="${Cy}" stroke="${C.b}" stroke-width="4" stroke-linecap="round"/><line x1="${Cx}" y1="${Cy}" x2="${Bb[0].toFixed(1)}" y2="${Bb[1].toFixed(1)}" stroke="${C.a}" stroke-width="4" stroke-linecap="round"/>`;
  g+=`<line x1="${Aa[0]}" y1="${Cy}" x2="${Bb[0].toFixed(1)}" y2="${Bb[1].toFixed(1)}" stroke="${C.c}" stroke-width="4" stroke-linecap="round"/>`;
  g+=`<path d="M${Cx+24} ${Cy} A24 24 0 0 0 ${(Cx+24*Math.cos(gs)).toFixed(1)} ${(Cy-24*Math.sin(gs)).toFixed(1)}" fill="none" stroke="${C.lt}" stroke-width="2.5"/>`;
  g+=`<text x="${(Cx+38*Math.cos(gs/2)).toFixed(1)}" y="${(Cy-38*Math.sin(gs/2)+5).toFixed(1)}" text-anchor="middle" fill="${C.lt}" font-size="13" font-weight="800">γ</text>`;
  g+=`<text x="${(Cx+Aa[0])/2}" y="${Cy+18}" text-anchor="middle" fill="${C.b}" font-size="14" font-weight="800">b</text>`;
  g+=`<text x="${((Cx+Bb[0])/2-10*Math.sin(gs)).toFixed(1)}" y="${((Cy+Bb[1])/2-10*Math.cos(gs)).toFixed(1)}" text-anchor="middle" fill="${C.a}" font-size="14" font-weight="800">a</text>`;
  g+=`<text x="${((Aa[0]+Bb[0])/2+12).toFixed(1)}" y="${((Cy+Bb[1])/2-6).toFixed(1)}" fill="${C.c}" font-size="14" font-weight="800">c</text>`;
  put(root,'cg',g);
  const t=gm*Math.PI/180,cs={60:.5,90:0,120:-.5}[gm]??Math.cos(t) /* exact where cos is rational */,c2=a*a+b*b-2*a*b*cs,c=Math.sqrt(c2),rat=gm===60||gm===90||gm===120,ex=CS[gm];
  const corr=2*a*b*cs;
  put(root,'cf',`c² = a² + b² − 2ab cos γ`);
  const sq_=n=>{if(Number.isInteger(Math.sqrt(n)))return String(Math.sqrt(n));let k=1,m=n;for(let d=2;d*d<=m;d++)while(m%(d*d)===0){m/=d*d;k*=d}return `${k===1?'':k}√${m}`};
  let info=`c² = ${a*a} + ${b*b} − 2 · ${a} · ${b} · cos ${gm}°`;
  if(rat)info+=` = ${a*a+b*b} ${corr>=0?'−':'+'} ${num(Math.abs(corr))} = <b>${num(c2)}</b>, &nbsp;<b style="color:${C.c}">c = ${sq_(c2)}</b>${Number.isInteger(c)?'':` ≈ ${num(c)}`}`;
  else info+=`${ex?` <span class="mu">(cos ${gm}° = ${ex})</span>`:''} ≈ <b>${num(c2)}</b>, &nbsp;<b style="color:${C.c}">c ≈ ${num(c)}</b>`;
  info+='<br>';
  info+=gm===90?`<b style="color:${C.ok}">γ = 90°: cos γ = 0, поправки немає — це теорема Піфагора.</b>`:
   gm<90?`γ гострий: cos γ > 0, поправка <b>віднімається</b> — c коротша, ніж за Піфагором (√${a*a+b*b}${Number.isInteger(Math.sqrt(a*a+b*b))?' = '+Math.sqrt(a*a+b*b):''}, пунктир).`:
   `γ тупий: cos γ < 0, поправка <b>додається</b> — c довша, ніж за Піфагором (пунктир).`;
  const S=a*b*Math.sin(t)/2,sE={30:a*b/4,90:a*b/2,150:a*b/4}[gm];
  info+=`<br><span class="mu">Площа S = ½ab sin γ ${sE!==undefined?'= '+num(sE):'≈ '+num(S)} · 2R = c / sin γ ≈ ${num(c/Math.sin(t))}</span>`;
  put(root,'ci',info)})}};

/* ---------- (a ± b)² and a² − b² as areas ---------- */
const fsm={name:'Формули як площі',island:0,desc:'Квадрат зі стороною a + b ріжеться на a², два прямокутники ab і b² — звідси 2ab. Для a² − b² відріж кут і переклади смужку: вийде прямокутник (a − b)(a + b).',
mount(root){
 let md=0,moved=false;
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="fg"></g></svg><div class="lab-f" id="ff"></div><div class="lab-btns" id="fm"></div>
  ${slider('fa','a',1,7,1,5)}${slider('fb','b',1,5,1,2)}<div class="lab-btns" id="fx"></div><div class="lab-info" id="fi"></div>`;
 const y0=24;let u=16,x0=40;
 const A=animOf(root,draw);A.jump('m',0);
 const rect=(x,y,w,h,col,op=.55,o='')=>w>0.5&&h>0.5?`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="2"${o}/>`:'';
 const lab=(x,y,t,col=C.tx,size=13)=>`<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" fill="${col}" font-size="${size}" font-weight="800">${t}</text>`;
 /* a label inside a piece only if the piece is big enough */
 const inl=(x,y,w,h,t,col)=>w>26&&h>16?lab(x+w/2,y+h/2,t,col,w>40&&h>26?14:11):'';
 const side=(x1,y1,x2,y2,t,col,dx,dy)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`+lab((x1+x2)/2+dx,(y1+y2)/2+dy,t,col,12);
 function draw(){const a=val(root,'fa'),b=val(root,'fb'),as=sv(root,'fa'),bs=sv(root,'fb'),m=A.v('m');let g='',f='',info='',ok=true;
  /* scale to fit the picture, centred */
  const bb=Math.min(bs,as);u=md===0?Math.min(32,190/(as+bs)):md===1?Math.min(32,190/as):Math.min(32,190/as,220/(as+bb));
  x0=md===0?160-(as+bs)*u/2:md===1?160-as*u/2:165-(as+bb*m)*u/2;
  if(md===0){const S=(as+bs)*u,pa=as*u,pb=bs*u;
   g+=rect(x0,y0,pa,pa,C.a)+rect(x0+pa,y0,pb,pa,C.b)+rect(x0,y0+pa,pa,pb,C.b)+rect(x0+pa,y0+pa,pb,pb,C.c);
   g+=inl(x0,y0,pa,pa,'a²',C.tx)+inl(x0+pa,y0,pb,pa,'ab',C.tx)+inl(x0,y0+pa,pa,pb,'ab',C.tx)+inl(x0+pa,y0+pa,pb,pb,'b²',C.tx);
   g+=side(x0,y0-8,x0+pa,y0-8,'a',C.a,0,-9)+side(x0+pa,y0-8,x0+S,y0-8,'b',C.c,0,-9)+side(x0-8,y0,x0-8,y0+pa,'a',C.a,-9,0)+side(x0-8,y0+pa,x0-8,y0+S,'b',C.c,-9,0);
   f=`(a + b)² = a² + 2ab + b²`;
   info=`(${a} + ${b})² = ${(a+b)**2}<br><span style="color:${C.a}">a² = ${a*a}</span> + <span style="color:${C.b}">2ab = 2 · ${a} · ${b} = ${2*a*b}</span> + <span style="color:${C.c}">b² = ${b*b}</span> = <b>${a*a+2*a*b+b*b}</b> ✓<br><span class="mu">Два однакові сині прямокутники ab — звідси подвоєний добуток 2ab. Без них a² + b² = ${a*a+b*b} ≠ ${(a+b)**2}.</span>`}
  else{const pa=as*u,pb=Math.min(bs,as)*u,pd=pa-pb;
   if(b>=a){ok=false;g+=rect(x0,y0,pa,pa,C.mu,.25);info=`Візьми b менше за a: інакше a − b — не довжина, а нуль чи від’ємне число.`;f=md===1?'(a − b)² = a² − 2ab + b²':'a² − b² = (a − b)(a + b)'}
   else if(md===1){
    g+=rect(x0,y0,pa,pa,C.mu,.12)+rect(x0,y0,pd,pd,C.d,.6);
    g+=rect(x0+pd,y0,pb,pa,C.b,.35,' stroke-dasharray="5 4"')+rect(x0,y0+pd,pa,pb,C.b,.35,' stroke-dasharray="5 4"');
    g+=`<rect x="${(x0+pd).toFixed(1)}" y="${(y0+pd).toFixed(1)}" width="${pb.toFixed(1)}" height="${pb.toFixed(1)}" fill="${C.c}" fill-opacity=".55" stroke="${C.c}" stroke-width="2.5"/>`;
    g+=inl(x0,y0,pd,pd,'(a−b)²',C.tx)+inl(x0+pd,y0+pd,pb,pb,'b²',C.tx);
    g+=side(x0,y0-8,x0+pd,y0-8,'a − b',C.d,0,-9)+side(x0+pd,y0-8,x0+pa,y0-8,'b',C.b,0,-9)+side(x0-8,y0,x0-8,y0+pa,'a',C.tx,-9,0);
    f=`(a − b)² = a² − 2ab + b²`;
    info=`(${a} − ${b})² = ${(a-b)**2}<br>З квадрата a² = ${a*a} забираємо дві сині смужки ab = ${a*b}: ${a*a} − 2 · ${a*b} = ${a*a-2*a*b}.<br>Але кут b² = ${b*b} лежить в обох смужках — його забрали двічі. Повертаємо раз: ${a*a-2*a*b} + ${b*b} = <b>${a*a-2*a*b+b*b}</b> ✓`}
   else{/* L-shape: top piece a × (a − b) stays; bottom piece (a − b) × b turns 90° and goes to the right */
    const th=m*90,c0=[x0+pd/2,y0+pd+pb/2],c1=[x0+pa+pb/2,y0+pd/2],cx=c0[0]+(c1[0]-c0[0])*m,cy=c0[1]+(c1[1]-c0[1])*m;
    if(m<0.5)g+=rect(x0+pd,y0+pd,pb,pb,C.ac,.12*(1-m),' stroke-dasharray="4 4"');
    g+=rect(x0,y0,pa,pd,C.a,.55)+inl(x0,y0,pa,pd,'a(a − b)',C.tx);
    g+=`<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${th.toFixed(1)})">${rect(-pd/2,-pb/2,pd,pb,C.b,.55)}</g>`+(Math.min(pd,pb)>18&&Math.max(pd,pb)>44?lab(cx,cy,'(a−b)b',C.tx,11):'');
    if(m<0.05)g+=lab(x0+pd+pb/2,y0+pd+pb/2,'b²',C.ac,12);
    if(m>0.95){const S=pa+pb;g+=side(x0,y0+pd+10,x0+S,y0+pd+10,'a + b',C.lt,0,14)+side(x0-8,y0,x0-8,y0+pd,'a − b',C.d,-22,0)}
    else g+=side(x0,y0-8,x0+pa,y0-8,'a',C.tx,0,-9)+side(x0-8,y0,x0-8,y0+pa,'a',C.tx,-9,0);
    f=`a² − b² = (a − b)(a + b)`;
    info=moved?`Та сама площа склалась у прямокутник: (${a} − ${b}) · (${a} + ${b}) = ${a-b} · ${a+b} = <b>${(a-b)*(a+b)}</b><br>А спершу було ${a}² − ${b}² = ${a*a} − ${b*b} = ${a*a-b*b} ✓`
     :`Від квадрата a² = ${a*a} відрізали кут b² = ${b*b}: лишилось ${a*a-b*b}.<br>Натисни «Переклади смужку» — нижня смужка ляже праворуч.`}}
  put(root,'fg',g);put(root,'ff',f);
  put(root,'fm',['(a + b)²','(a − b)²','a² − b²'].map((t,i)=>`<button data-m="${i}" style="${i===md?'border-color:var(--ok);color:var(--ok)':''}">${t}</button>`).join(''));
  put(root,'fx',md===2&&ok?`<button data-x="1">${moved?'Повернути назад':'Переклади смужку'}</button>`:'');
  put(root,'fi',info)}
 root.addEventListener('click',e=>{const bm=e.target.closest('[data-m]'),bx=e.target.closest('[data-x]');
  if(bm){md=+bm.dataset.m;moved=false;A.jump('m',0);draw()}
  if(bx){moved=!moved;A.to('m',moved?1:0,{tau:160});draw()}});
 sliders(root,['fa','fb'],draw)}};

/* ---------- method of intervals ---------- */
const interval={name:'Метод інтервалів',island:0,desc:'Кожен множник змінює знак лише у своєму нулі. Тягни пробну точку — побачиш знаки множників і всього виразу. Нуль знаменника завжди виколотий.',
mount(root){
 const P=[{n:[1,-3],d:[]},{n:[-2],d:[4]},{n:[5],d:[-1]},{n:[-1,2,5],d:[]}];let pi=0,sg='<';
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="ig"></g></svg><div class="lab-f" id="if"></div><div class="lab-btns" id="ip"></div><div class="lab-btns" id="is"></div>
  ${slider('it','пробна точка x',-6,8,0.5,3)}<div class="lab-info" id="ii"></div>`;
 const L=20,R=290,lo=-6,hi=8,X=x=>L+(x-lo)*(R-L)/(hi-lo);let yl=200;
 const fac=r=>r<0?`x + ${num(-r)}`:`x − ${num(r)}`;
 const label=p=>{const nm=p.n.map(r=>`(${fac(r)})`).join(''),dn=p.d.map(r=>`(${fac(r)})`).join('');return dn?`${nm} / ${dn}`:nm};
 const sgn=v=>v>0?'+':v<0?'−':'0';
 function draw(){const p=P[pi],t=val(root,'it'),T=sv(root,'it'),all=[...p.n.map(r=>({r,den:0})),...p.d.map(r=>({r,den:1}))].sort((a,b)=>a.r-b.r);
  const strict=sg==='<'||sg==='>',want=sg==='>'||sg==='≥'?1:-1;let g='';
  yl=22+all.length*26+62;root.querySelector('svg').setAttribute('viewBox',`0 0 300 ${yl+30}`);
  /* one row per factor: red where it is negative, blue where positive; then the whole expression */
  const rows=all.map(o=>({lab:fac(o.r),f:x=>x-o.r,den:o.den,r:o.r}));
  rows.forEach((o,i)=>{const y=22+i*26,xr=X(o.r);
   g+=`<text x="${L}" y="${y-5}" fill="${o.den?C.c:C.mu}" font-size="11" font-weight="800">${o.lab}${o.den?' (знаменник)':''}</text>`;
   g+=`<line x1="${L}" y1="${y+4}" x2="${xr}" y2="${y+4}" stroke="${C.ac}" stroke-width="5" stroke-linecap="round" opacity=".75"/><line x1="${xr}" y1="${y+4}" x2="${R}" y2="${y+4}" stroke="${C.b}" stroke-width="5" stroke-linecap="round" opacity=".75"/>`;
   g+=`<text x="${(L+xr)/2}" y="${y+18}" text-anchor="middle" fill="${C.ac}" font-size="11" font-weight="800">−</text><text x="${(xr+R)/2}" y="${y+18}" text-anchor="middle" fill="${C.b}" font-size="11" font-weight="800">+</text>`});
  /* number line */
  g+=`<line x1="${L-8}" y1="${yl}" x2="${R+6}" y2="${yl}" stroke="${C.axis}" stroke-width="2"/>`;
  for(let x=lo;x<=hi;x++)g+=`<line x1="${X(x)}" y1="${yl-4}" x2="${X(x)}" y2="${yl+4}" stroke="${C.axis}"/>`;
  const cuts=[-Infinity,...all.map(o=>o.r),Infinity];
  for(let i=0;i<cuts.length-1;i++){const k=cuts.length-2-i,s=k%2===0?1:-1,a=Math.max(lo,cuts[i]),b=Math.min(hi,cuts[i+1]),xa=X(a),xb=X(b);
   if(s===want)g+=`<line x1="${xa}" y1="${yl}" x2="${xb}" y2="${yl}" stroke="${C.ok}" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
   g+=`<path d="M${xa+4} ${yl-6} Q${(xa+xb)/2} ${yl-34} ${xb-4} ${yl-6}" fill="none" stroke="${s>0?C.b:C.ac}" stroke-width="1.5" opacity=".8"/>`+
    `<text x="${(xa+xb)/2}" y="${yl-22}" text-anchor="middle" fill="${s>0?C.b:C.ac}" font-size="15" font-weight="800">${s>0?'+':'−'}</text>`}
  all.forEach(o=>{const inc=!o.den&&!strict;g+=`<circle cx="${X(o.r)}" cy="${yl}" r="5.5" fill="${inc?C.ok:'#0b222c'}" stroke="${o.den?C.c:C.ok}" stroke-width="2.5"/><text x="${X(o.r)}" y="${yl+20}" text-anchor="middle" fill="${C.tx}" font-size="12" font-weight="800">${num(o.r)}</text>`});
  /* probe */
  const xt=X(T),top=10,bot=yl+6;g+=`<line x1="${xt}" y1="${top}" x2="${xt}" y2="${bot}" stroke="${C.lt}" stroke-width="1.5" stroke-dasharray="4 3"/><circle cx="${xt}" cy="${yl}" r="4" fill="${C.lt}"/>`;
  put(root,'ig',g);
  put(root,'if',`${label(p)} ${sg} 0`);
  put(root,'ip',P.map((q,i)=>`<button data-p="${i}" style="${i===pi?'border-color:var(--ok);color:var(--ok)':''}">${label(q)}</button>`).join(''));
  put(root,'is',['>','≥','<','≤'].map(s=>`<button data-s="${s}" style="${s===sg?'border-color:var(--ok);color:var(--ok)':''}">${s}</button>`).join(''));
  /* exact answer */
  const parts=[];for(let i=0;i<cuts.length-1;i++){const k=cuts.length-2-i,s=k%2===0?1:-1;if(s!==want)continue;
   const a=cuts[i],b=cuts[i+1],inc=r=>!strict&&p.n.includes(r);
   parts.push((a===-Infinity?'(−∞':(inc(a)?'[':'(')+num(a))+'; '+(b===Infinity?'+∞)':num(b)+(inc(b)?']':')')))}
  const vals=rows.map(o=>t-o.r),zeroDen=rows.some((o,i)=>o.den&&vals[i]===0),tot=zeroDen?NaN:vals.reduce((m,v)=>m*v,1);
  const probe=`При x = ${num(t)}: `+rows.map((o,i)=>`<span style="color:${vals[i]>0?C.b:vals[i]<0?C.ac:C.lt}">${o.lab} = ${num(vals[i])}</span>`).join(', ')+
   `<br>${zeroDen?`<b style="color:${C.c}">знаменник дорівнює 0 — вираз не існує</b>, точку виколюємо`:tot===0?`вираз дорівнює <b>0</b> — ${strict?'строга нерівність, точку не беремо':'нерівність нестрога, точку беремо'}`:`мінусів ${vals.filter(v=>v<0).length} — вираз <b style="color:${tot>0?C.b:C.ac}">${tot>0?'додатний':'від’ємний'}</b>`}`;
  put(root,'ii',`${probe}<br><span class="mu">Праворуч від усіх нулів кожен множник додатний — там «+». Перейшла через нуль — один множник змінив знак, і весь вираз теж.</span><br>Відповідь: <b style="color:${C.ok}">${parts.join(' ∪ ')||'розв’язків немає'}</b>`)}
 root.addEventListener('click',e=>{const bp=e.target.closest('[data-p]'),bs=e.target.closest('[data-s]');if(bp)pi=+bp.dataset.p;if(bs)sg=bs.dataset.s;if(bp||bs)draw()});
 sliders(root,['it'],draw)}};

/* ---------- graph transformations ---------- */
const transform={name:'Зсуви й віддзеркалення',island:1,desc:'Обери функцію й посувай графік: f(x − a) зсуває праворуч, + b — угору. «−f(x)» перевертає графік через вісь Ox, «f(−x)» — через вісь Oy.',
mount(root){
 const B=[{n:'x²',f:u=>u*u,k:'v'},{n:'|x|',f:Math.abs,k:'v'},{n:'√x',f:u=>u>=0?Math.sqrt(u):NaN,k:'r'},{n:'1/x',f:u=>1/u,k:'h'}];let bi=0,s=1,r=1;
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="tg"></g></svg><div class="lab-f" id="tf"></div><div class="lab-btns" id="tb"></div><div class="lab-btns" id="tr"></div>
  ${slider('tp','a (праворуч)',-4,4,1,2)}${slider('tq','b (угору)',-3,3,1,1)}<div class="lab-info" id="ti"></div>`;
 const u=20,ox=150,oy=130,X=x=>ox+x*u,Y=y=>oy-y*u;
 const A=animOf(root,draw);A.jump('s',1);A.jump('r',1);
 const inner=(rr,p)=>rr>0?(p===0?'x':p>0?`x − ${p}`:`x + ${-p}`):(p===0?'−x':p>0?`${p} − x`:`−x − ${-p}`);
 function form(b,rr,ss,p,q){const i=inner(rr,p),bare=i==='x';
  let body=b.n==='x²'?(bare?'x²':`(${i})²`):b.n==='|x|'?`|${i}|`:b.n==='√x'?`√${bare?'x':`(${i})`}`:`1 / ${bare?'x':`(${i})`}`;
  if(ss<0)body=b.n==='x²'&&!bare?`−${body}`:`−${body}`;
  return 'y = '+body+(q>0?` + ${q}`:q<0?` − ${-q}`:'')}
 /* parametric picture: base point (t; f(t)) goes to (a + R·t; S·f(t) + b) — R and S ease between 1 and −1 */
 function path(f,P,Q,S,R,ranges){let d='';for(const[t0,t1]of ranges){let pen=false;for(let t=t0;t<=t1+1e-9;t+=0.04){const y=f(t);if(!isFinite(y)){pen=false;continue}
  const px=X(P+R*t),py=Y(S*y+Q);if(py<-40||py>280||px<-40||px>340){pen=false;continue}d+=(pen?'L':'M')+px.toFixed(1)+' '+py.toFixed(1);pen=true}}return d}
 function draw(){const b=B[bi],p=val(root,'tp'),q=val(root,'tq'),P=sv(root,'tp'),Q=sv(root,'tq'),S=A.v('s'),R=A.v('r');
  const rg=b.k==='h'?[[-12,-0.04],[0.04,12]]:b.k==='r'?[[0,16]]:[[-12,12]];
  let g=plane(300,240,u,ox,oy);
  g+=`<path d="${path(b.f,0,0,1,1,rg)}" fill="none" stroke="${C.mu}" stroke-width="2" stroke-dasharray="5 4"/>`;
  if(b.k==='h')g+=`<line x1="${X(P)}" y1="0" x2="${X(P)}" y2="240" stroke="${C.c}" stroke-dasharray="4 4"/><line x1="0" y1="${Y(Q)}" x2="300" y2="${Y(Q)}" stroke="${C.c}" stroke-dasharray="4 4"/>`;
  g+=`<path d="${path(b.f,P,Q,S,R,rg)}" fill="none" stroke="${C.b}" stroke-width="3.5" stroke-linecap="round"/>`;
  if(b.k!=='h')g+=`<circle cx="${X(0)}" cy="${Y(0)}" r="4" fill="${C.mu}"/><circle cx="${X(P).toFixed(1)}" cy="${Y(Q).toFixed(1)}" r="6" fill="${C.a}" stroke="${C.tx}" stroke-width="1.5"/>`;
  put(root,'tg',g);
  put(root,'tf',form(b,r,s,p,q));
  put(root,'tb',B.map((o,i)=>`<button data-b="${i}" style="${i===bi?'border-color:var(--ok);color:var(--ok)':''}">y = ${o.n}</button>`).join(''));
  put(root,'tr',`<button data-s="1" style="${s<0?'border-color:var(--ok);color:var(--ok)':''}">−f(x)${s<0?' ✓':''}</button><button data-r="1" style="${r<0?'border-color:var(--ok);color:var(--ok)':''}">f(−x)${r<0?' ✓':''}</button>`);
  const mv=[p?`на ${Math.abs(p)} ${p>0?'праворуч':'ліворуч'}`:'',q?`на ${Math.abs(q)} ${q>0?'угору':'вниз'}`:''].filter(Boolean).join(' і ');
  const fl=[s<0?'перевернули через вісь Ox':'',r<0?'віддзеркалили через вісь Oy':''].filter(Boolean).join(', ');
  const E=s>0?`[${num(q)}; +∞)`:`(−∞; ${num(q)}]`;
  let D,Ev,key;
  if(b.k==='h'){D=`x ≠ ${num(p)}`;Ev=`y ≠ ${num(q)}`;key=`Графік не перетинає прямих x = ${num(p)} і y = ${num(q)} (пунктир).`}
  else{D=b.k==='r'?(r>0?`[${num(p)}; +∞)`:`(−∞; ${num(p)}]`):'(−∞; +∞)';Ev=E;key=`Точка (0; 0) переїхала в <b style="color:${C.a}">(${num(p)}; ${num(q)})</b>.`}
  const par={'x²':'x² — парна: графік симетричний відносно Oy, тому f(−x) його не змінює.','|x|':'|x| — парна: f(−x) графік не змінює.','√x':'√x — ні парна, ні непарна: f(−x) переносить графік ліворуч від осі.','1/x':'1/x — непарна: графік симетричний відносно початку координат.'}[b.n];
  put(root,'ti',`${mv||fl?`Графік y = ${b.n} ${[fl,mv?'зсунули '+mv:''].filter(Boolean).join(', а потім ')}.`:'Це сам графік y = '+b.n+'.'} ${key}<br>Область визначення: <b>${D}</b> · область значень: <b>${Ev}</b><br><span class="mu">${par}</span>`)}
 root.addEventListener('click',e=>{const bb=e.target.closest('[data-b]'),bs=e.target.closest('[data-s]'),br=e.target.closest('[data-r]');
  if(bb)bi=+bb.dataset.b;if(bs){s=-s;A.to('s',s,{tau:140})}if(br){r=-r;A.to('r',r,{tau:140})}if(bb||bs||br)draw()});
 sliders(root,['tp','tq'],draw)}};

return {parabola,line,system,tangent,area,prog,unit,pyth,angles,circle,solids,percent,balance,tarea,midline,ratio,square,hundred,radian,ineq,trap,sectors,onplot,powers,nets,meet,pool,urn,stats,expo,trigeq,vec,cosine,fsm,interval,transform};
})();
