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
/* the "snake" of the interval method: a wavy line through the zeros. xs — zeros in px, left → right; amp — one number per stretch, left → right (1 hill, −1 valley).
   Returns the stretches left → right; the points of each run right → left, the way the line is drawn. */
function snake(xs,amp,y,H,x0,x1){const B=(a,b,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d};
 return amp.map((s,i)=>{const a=i?xs[i-1]:null,b=i<xs.length?xs[i]:null,l=a===null?x0:a,r=b===null?x1:b,w=r-l,d=Math.min(16,w*.4),top=y-s*H,end=y-s*H*.72;
  const P=[b===null?[r,end]:[r,y],b===null?[r-w*.35,end]:[r-d,top],a===null?[l+w*.35,end]:[l+d,top],a===null?[l,end]:[l,y]];
  return Array.from({length:25},(_,k)=>[0,1].map(c=>B(P[0][c],P[1][c],P[2][c],P[3][c],k/24)))})}
const path=p=>'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L');
/* a condition drawn as a bracket over the number line: from the point up and then along the line, like x > 3 in a notebook.
   a, b — ends in px, null = goes on to the edge (x0 or x1); drawn from the point outwards. */
function arch(a,b,y,h,x0,x1){const w=(b===null?x1:b)-(a===null?x0:a),r=Math.min(24,w*.45),up=(x,k)=>`M${x.toFixed(1)} ${y}C${x.toFixed(1)} ${(y-h*.75).toFixed(1)} ${(x+k*r*.35).toFixed(1)} ${y-h} ${(x+k*r).toFixed(1)} ${y-h}`;
 return a===null?up(b,-1)+`H${x0}`:b===null?up(a,1)+`H${x1}`:up(a,1)+`H${(b-r).toFixed(1)}C${(b-r*.35).toFixed(1)} ${y-h} ${b.toFixed(1)} ${(y-h*.75).toFixed(1)} ${b.toFixed(1)} ${y}`}
return {box,weight,scales,snake,path,arch};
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
  const y0e=t.f(x0),be=y0e-k0*x0,ex=[y0e,k0].every(v=>Math.abs(v*100-Math.round(v*100))<1e-9),q3=v=>v<0?` − ${num(-v)}`:` + ${num(v)}`,
   teq=`Рівняння дотичної: y ${ex?'=':'≈'} ${num(y0e)}${q3(k0)} · (x${x0?q3(-x0):''}) <b style="color:${C.a}">${ex?'=':'≈'} ${r2(k0)?(r2(k0)===1?'':r2(k0)===-1?'−':num(k0))+'x'+(r2(be)?q3(be):''):num(be)}</b>`;
  put(root,'ti',`${h>0?`<span style="color:${C.c}">Нахил січної</span> = (f(x₀ + h) − f(x₀)) / h ${fx(sec)}<br>`:`<b style="color:${C.ok}">h = 0</b> — січна злилася з дотичною.<br>`}
   <span style="color:${C.a}">Нахил дотичної</span>: f′(x) = ${t.df}, &nbsp;f′(${num(x0)}) ${fx(k0)}<br>${teq}<br>${dir}`)}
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

/* ---------- method of intervals: the snake ----------
   Built the way the tutor draws it: zeros of the brackets → x = a million → the wavy line goes right to left → hills or valleys.
   A bracket is {r: its zero, neg: 1 for "r − x", den: 1 if it is in the denominator, k: 1 | 2 | 3 | 'm' (power or modulus)}. */
const snakeLab=o=>({name:o.name,island:0,desc:o.desc,
mount(root){
 const L=20,R=286,y0=104,H=62,STEPS=['Точки','Мільйон','Змійка','Відповідь'],POW=[1,2,3,'m'];
 let step=o.step,sg=o.sg,pi=0,F=[];
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 204"><g id="ng"></g></svg><div class="lab-f" id="nf"></div><div class="lab-btns four" id="nt"></div><div class="lab-info" id="ni"></div>
  ${o.tap?'<div class="sm mu" style="margin-top:12px">Торкнись дужки — зміниться її степінь або з’явиться модуль:</div><div class="lab-btns" id="nb"></div>':''}
  <div class="sm mu" style="margin-top:12px">Знак нерівності:</div><div class="lab-btns" id="ns"></div><div class="sm mu" style="margin-top:12px">Інший приклад:</div><div class="lab-btns" id="np"></div>`;
 const A=animOf(root,draw),even=f=>f.k==='m'||f.k%2===0,on='border-color:var(--ok);color:var(--ok)';
 const inner=f=>f.neg?`${num(f.r)} − x`:f.r<0?`x + ${num(-f.r)}`:`x − ${num(f.r)}`;
 const br=f=>f.k==='m'?`|${inner(f)}|`:`(${inner(f)})${f.k===2?'²':f.k===3?'³':''}`;
 const expr=fs=>{const up=fs.filter(f=>!f.den).map(br).join(''),dn=fs.filter(f=>f.den).map(br).join('');return dn?`<span class="fr"><span>${up}</span><span>${dn}</span></span>`:up};
 const load=i=>{pi=i;F=o.sets[i].map(f=>({k:1,...f}))};
 const sorted=()=>[...F].sort((a,b)=>a.r-b.r),start=()=>F.reduce((s,f)=>s*(f.neg&&!even(f)?-1:1),1);
 /* sign on every stretch, left → right: walk from the right end, a bracket with an even power or a modulus keeps the sign */
 const signs=()=>{const p=sorted(),s=[start()];for(let i=p.length-1;i>=0;i--)s.unshift(even(p[i])?s[0]:-s[0]);return s};
 const sync=jump=>signs().forEach((s,i)=>jump?A.jump('a'+i,s):A.to('a'+i,s,{tau:140}));
 /* aims past the end, so the line keeps an even pace instead of creeping up to it */
 const run=()=>{A.jump('p',0);A.to('p',1.25,{tau:650})};
 load(0);sync(1);A.jump('p',step>2?1.25:0);A.jump('f',step>3?1.25:0);
 function draw(){const p=sorted(),S=signs(),n=p.length,strict=sg==='<'||sg==='>',want=sg==='>'||sg==='≥'?1:-1,s0=S[n],P=Math.min(1,A.v('p')),Fd=Math.min(1,A.v('f'));
  const lo=p[0].r-3,hi=p[n-1].r+3.4,X=x=>L+(x-lo)*(R-L)/(hi-lo),xs=p.map(f=>X(f.r)),arcs=DRAW.snake(xs,S.map((_,i)=>A.v('a'+i)),y0,H,L,R),inc=f=>!strict&&!f.den;
  let g='';
  /* answer: hills or valleys are painted from right to left */
  let paint='';if(Fd>0.005){const xf=R-Fd*(R-L);arcs.forEach((q,i)=>{if(S[i]!==want)return;const c=q.filter(z=>z[0]>=xf-0.01);if(c.length<2)return;const a=c[c.length-1][0],b=c[0][0];
   g+=`<path d="${DRAW.path([[b,y0],...c,[a,y0]])}Z" fill="${C.ok}" opacity=".26"/>`;
   paint+=`<line x1="${a.toFixed(1)}" y1="${y0}" x2="${b.toFixed(1)}" y2="${y0}" stroke="${C.ok}" stroke-width="6"/><path d="${DRAW.path(c)}" fill="none" stroke="${C.ok}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`})}
  g+=`<line x1="8" y1="${y0}" x2="290" y2="${y0}" stroke="${C.mu}" stroke-width="2"/><path d="M290 ${y0-5}L298 ${y0}L290 ${y0+5}Z" fill="${C.mu}"/>`;
  g+=`<text x="6" y="${y0+(S[0]>0?18:-10)}" fill="${C.mu}" font-size="12" font-weight="700">−∞</text><text x="296" y="${y0+(s0>0?18:-10)}" text-anchor="end" fill="${C.mu}" font-size="12" font-weight="700">+∞</text>`;
  /* a million: far to the right of every point */
  if(step===2)g+=`<circle cx="268" cy="${y0}" r="5" fill="${C.a}"/><text x="292" y="${y0+(s0>0?44:-32)}" text-anchor="end" fill="${C.a}" font-size="12.5" font-weight="800">x = 1 000 000</text><text x="268" y="${y0-(s0>0?22:-38)}" text-anchor="middle" fill="${s0>0?C.b:C.ac}" font-size="26" font-weight="800">${s0>0?'+':'−'}</text>`;
  /* the wavy line, as far as it has been drawn */
  if(P>0.005){const all=arcs.slice().reverse().flat(),xc=R-P*(R-L),cut=all.filter(q=>q[0]>=xc-0.01);
   if(cut.length>1)g+=[[12,.15],[4,1]].map(([w,op])=>`<path d="${DRAW.path(cut)}" fill="none" stroke="${C.a}" stroke-width="${w}" opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
   g+=paint;
   S.forEach((s,i)=>{const m=((i?xs[i-1]:L)+(i<n?xs[i]:R))/2;if(m>xc)g+=`<text x="${m}" y="${y0-s*19+6}" text-anchor="middle" fill="${s>0?C.b:C.ac}" font-size="18" font-weight="800">${s>0?'+':'−'}</text>`})}
  /* points; the number steps aside from the snake */
  p.forEach((f,i)=>{const x=xs[i],up=S[i]>0&&S[i+1]>0,dn=S[i]<0&&S[i+1]<0,dx=up||dn?0:(S[i+1]>0?15:-15)*P,alone=Fd>0.5&&inc(f)&&S[i]!==want&&S[i+1]!==want;
   if(alone)g+=`<circle cx="${x}" cy="${y0}" r="11" fill="none" stroke="${C.ok}" stroke-width="2" stroke-dasharray="3 3"/>`;
   g+=`<circle cx="${x}" cy="${y0}" r="6" fill="${inc(f)?C.ok:'#0e2833'}" stroke="${f.den?C.c:C.ok}" stroke-width="2.5"/><text x="${(x+dx).toFixed(1)}" y="${dn?y0-14:y0+23}" text-anchor="middle" fill="${f.den?C.c:C.tx}" font-size="14" font-weight="800">${num(f.r)}</text>`});
  put(root,'ng',g);
  put(root,'nf',`${expr(F)} ${sg.replace('<','&lt;')} 0`);
  put(root,'nt',STEPS.map((t,i)=>`<button data-t="${i+1}" aria-pressed="${step===i+1}" style="${step===i+1?on:''}"><b>${i+1}</b>${t}</button>`).join(''));
  if(o.tap)put(root,'nb',F.map((f,i)=>`<button data-b="${i}" style="font-size:17px">${br(f)}</button>`).join(''));
  put(root,'ns',['>','≥','<','≤'].map(s=>`<button data-s="${s}" style="min-width:48px;${s===sg?on:''}">${s}</button>`).join(''));
  put(root,'np',o.sets.map((q,i)=>`<button data-p="${i}" style="${i===pi?on:''}">${expr(q.map(f=>({k:1,...f})))}</button>`).join(''));
  put(root,'ni',[tPoints,tMillion,tSnake,tAnswer][step-1](p,S,strict,want,inc))}
 const pm=s=>`<b style="color:${s>0?C.b:C.ac}">${s>0?'+':'−'}</b>`,pt=f=>`<b style="color:${f.den?C.c:C.lt}">${num(f.r)}</b>`;
 const tPoints=(p,S,strict)=>'До кожної дужки добираємо x, щоб вона стала <b>нулем</b>:<br>'+F.map(f=>`${inner(f)} = 0 &nbsp;⇒&nbsp; x = ${pt(f)} ${f.den||strict?'○':'●'}`).join('<br>')+
  `<br><span class="mu">${strict?'Знак строгий — точки порожні.':'Знак нестрогий — точки зафарбовані.'}${F.some(f=>f.den)?` А ${F.filter(f=>f.den).map(pt).join(', ')} — зі знаменника: порожня завжди, бо на нуль не ділимо.`:''}</span>`;
 const tMillion=()=>'Замість x підставляємо <b>мільйон</b>. Важливий лише знак:<br>'+F.map(f=>{const s=f.neg?-1:1,raw=f.neg?`${num(f.r)} − 1 000 000`:`1 000 000 ${f.r<0?'+':'−'} ${num(Math.abs(f.r))}`;
   return `${br(f)}: &nbsp;${raw} — це ${pm(s)}${f.k===2?`, у квадраті ${pm(1)}`:f.k===3?`, у кубі ${pm(s)}`:f.k==='m'?`, під модулем ${pm(1)}`:''}`}).join('<br>')+
  `<br>Разом: ${F.map(f=>pm(f.neg&&!even(f)?-1:1)).join(' · ')} = ${pm(start())}`;
 const tSnake=(p,S)=>{const s=S[S.length-1],bn=p.filter(even).reverse();
  return `Загальний знак ${pm(s)}, тому змійка починається справа <b>${s>0?'над прямою':'під прямою'}</b> і йде наліво.<br>`+(bn.length?p.slice().reverse().map(f=>`У точці ${pt(f)} ${even(f)?`<b>відбивається</b>: ${f.k==='m'?'модуль':'квадрат'} не буває від’ємним, знак той самий`:`<b>проходить</b> на інший бік: дужка${f.k===3?' в кубі':''} змінює знак`}.`).join('<br>')
   :`У кожній точці вона переходить на інший бік: там рівно одна дужка змінює знак, а з нею — і весь вираз.`)};
 const tAnswer=(p,S,strict,want,inc)=>{const ans=answer(p,S,want,inc),dn=p.filter(f=>f.den),lone=p.filter((f,i)=>inc(f)&&S[i]!==want&&S[i+1]!==want),gap=p.filter((f,i)=>!inc(f)&&S[i]===want&&S[i+1]===want);
  return `Знак ${sg.replace('<','&lt;')} 0 — беремо <b>${want>0?'гірки (де змійка над прямою)':'западинки (де змійка під прямою)'}</b>.<br>`+
   (dn.length?`${dn.map(pt).join(', ')} — зі знаменника: точка порожня за будь-якого знака.<br>`:'')+
   lone.map(f=>`У точці ${pt(f)} вираз дорівнює 0, а знак ${sg.replace('<','&lt;')} дозволяє нуль — беремо й саму точку.<br>`).join('')+
   gap.filter(f=>!f.den).map(f=>`Точку ${pt(f)} викидаємо: там вираз дорівнює 0, а знак строгий.<br>`).join('')+
   `Відповідь: <b style="color:${C.ok}">${ans}</b>`};
 /* exact answer: stretches with the needed sign plus the filled points, neighbours glued together */
 function answer(p,S,want,inc){const it=[];S.forEach((s,i)=>{it.push({on:s===want,a:i?p[i-1].r:-Infinity,b:i<p.length?p[i].r:Infinity});if(i<p.length)it.push({on:inc(p[i]),a:p[i].r,b:p[i].r,pt:1})});
  const out=[];for(let i=0;i<it.length;i++){if(!it[i].on)continue;let j=i;while(j+1<it.length&&it[j+1].on)j++;const a=it[i],b=it[j];
   if(i===j&&a.pt){const k=out.length-1;if(k>=0&&out[k][0]==='{')out[k]=out[k].slice(0,-1)+`; ${num(a.a)}}`;else out.push(`{${num(a.a)}}`);continue}
   out.push((a.a===-Infinity?'(−∞':(a.pt?'[':'(')+num(a.a))+'; '+(b.b===Infinity?'+∞)':num(b.b)+(b.pt?']':')')));i=j}
  return out.join(' ∪ ')||'розв’язків немає'}
 root.addEventListener('click',e=>{const q=k=>e.target.closest(`[data-${k}]`),t=q('t'),s=q('s'),b=q('b'),i=q('p');
  if(t){const was=step;step=+t.dataset.t;if(step<3)A.jump('p',0);else if(was<3||step===3)run()}
  else if(s)sg=s.dataset.s;
  else if(b){const f=F[+b.dataset.b];f.k=POW[(POW.indexOf(f.k)+1)%POW.length];sync()}
  else if(i){load(+i.dataset.p);sync(1);if(step>2)run()}
  else return;
  if(step<4)A.jump('f',0);else{if(!b)A.jump('f',0);A.to('f',1.25,{tau:420})}
  draw()});
 draw()}});
const interval=snakeLab({name:'Метод інтервалів',step:1,sg:'<',desc:'Чотири кроки: точки на прямій, мільйон замість x, хвиляста лінія-змійка справа наліво, гірки або западинки. Натискай кроки по черзі.',
 sets:[[{r:1},{r:-3}],[{r:-2},{r:4,den:1}],[{r:3,neg:1},{r:-1}],[{r:-1},{r:2},{r:5}]]});
const bounce=snakeLab({name:'Змійка відбивається',step:3,sg:'>',tap:1,desc:'Що робить змійка, коли дужка у квадраті, в кубі чи під модулем? Торкайся дужок і дивись, де вона проходить, а де відбивається.',
 sets:[[{r:2,k:2},{r:-1}],[{r:1,k:'m'},{r:5}],[{r:-4},{r:1,den:1,k:2}],[{r:-1},{r:2,k:2},{r:4}]]});

/* ---------- domain (ОДЗ) and solution as brackets over one number line ----------
   log_b(px + q) ⋈ n, or log_b(px + q) ⋈ log_b(rx + s). Switching the base to 1/b also negates n, so the compared number stays bⁿ
   and only the direction of the sign changes. All bounds in the presets are integers, so every number shown is exact. */
const odz={name:'ОДЗ і розв’язок на прямій',island:0,desc:'Кожна умова — дужечка над прямою. Відповідь там, де накладаються всі дужечки. Натискай кроки по черзі, змінюй знак і основу.',
mount(root){
 const P=[{f:[1,-3],n:2,b:2},{f:[-1,6],n:1,b:3},{f:[2,-4],g:[1,1],b:2},{f:[1,-4],g:[2,-2],b:2},{f:[1,-4],g:[-1,2],b:2}];
 const STEPS=['ОДЗ','Розв’язок','Накладання'],FL={'>':'<','<':'>','≥':'≤','≤':'≥','=':'='},L=14,R=286,y0=148,on='border-color:var(--ok);color:var(--ok)';
 let pi=0,sg='<',inv=false,step=1;
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 190"><g id="og"></g></svg><div class="lab-f" id="of"></div><div class="lab-btns four" style="grid-template-columns:repeat(3,1fr)" id="ot"></div><div class="lab-info" id="oi"></div>
  <div class="sm mu" style="margin-top:12px">Знак:</div><div class="lab-btns" id="os"></div><div class="sm mu" style="margin-top:12px">Основа логарифма:</div><div class="lab-btns" id="ob"></div><div class="sm mu" style="margin-top:12px">Інший приклад:</div><div class="lab-btns" id="op"></div>`;
 const A=animOf(root,draw),h=s=>s.replace('<','&lt;').replace('>','&gt;');
 const lin=([p,q])=>{const x=(Math.abs(p)===1?'':num(Math.abs(p)))+'x';return p<0?`${num(q)} − ${x}`:x+(q?(q<0?' − ':' + ')+num(Math.abs(q)):'')};
 const base=p=>inv?`1/${p.b}`:String(p.b),lg=(p,f)=>`log<sub>${base(p)}</sub>(${lin(f)})`,nn=p=>num(inv?-p.n:p.n);
 const expr=(p,s)=>`${lg(p,p.f)} ${h(s)} ${p.g?lg(p,p.g):nn(p)}`;
 /* exact solution: domain rays, then the ray (or root) of the inequality without logarithms */
 const ray=(s,v)=>s==='>'||s==='≥'?{a:v,b:Infinity,s,v}:{a:-Infinity,b:v,s,v};
 function solve(p){const dom=[p.f,p.g].filter(Boolean).map(([k,q])=>ray(k>0?'>':'<',-q/k));
  const c=p.g||[0,p.b**p.n],s1=inv?FL[sg]:sg,k=p.f[0]-c[0],v=(c[1]-p.f[1])/k,s2=k<0?FL[s1]:s1,all=sg==='='?dom:[...dom,ray(s2,v)];
  const cut=r=>({a:Math.max(...r.map(x=>x.a)),b:Math.min(...r.map(x=>x.b))}),d=cut(dom),t=cut(all);
  return {dom,s1,s2,v,c,d,t,empty:t.a>=t.b,dEmpty:d.a>=d.b,rootOk:v>d.a&&v<d.b,sol:sg==='='?null:ray(s2,v)}}
 const go=from=>{if(from<=1){A.jump('o',0);A.to('o',1.2,{tau:380})}
  if(step<2)A.jump('s',0);else if(from<=2){A.jump('s',from<=1?-1.2:0);A.to('s',1.2,{tau:from<=1?520:380})}
  if(step<3)A.jump('f',0);else{A.jump('f',from<=1?-3:from===2?-1.4:0);A.to('f',1.25,{tau:420})}};
 A.jump('o',1.2);A.jump('s',0);A.jump('f',0);
 function draw(){const p=P[pi],Z=solve(p),pts=[...Z.dom.map(d=>d.v),Z.v],lo=Math.min(...pts)-3,hi=Math.max(...pts)+3,X=x=>L+(x-lo)*(R-L)/(hi-lo),pr=n=>clamp(A.v(n),0,1),px=v=>isFinite(v)?X(v):null;
  let g='';const cols=[C.c,C.b],rows=Z.dom.map((d,i)=>({...d,col:cols[i],k:pr('o'),lab:`ОДЗ: x ${h(d.s)} ${num(d.v)}`}));
  if(Z.sol)rows.push({...Z.sol,col:C.a,k:pr('s'),lab:`розв’язок: x ${h(Z.s2)} ${num(Z.v)}`});
  const F=pr('f');
  if(F>0.005&&sg!=='='&&!Z.empty){const a=isFinite(Z.t.a)?X(Z.t.a):L,b=isFinite(Z.t.b)?X(Z.t.b):R,e=a+(b-a)*F;
   g+=`<rect x="${a.toFixed(1)}" y="${y0-32}" width="${(e-a).toFixed(1)}" height="32" fill="${C.ok}" opacity=".28"/><line x1="${a.toFixed(1)}" y1="${y0}" x2="${e.toFixed(1)}" y2="${y0}" stroke="${C.ok}" stroke-width="7"/>`}
  g+=`<line x1="8" y1="${y0}" x2="290" y2="${y0}" stroke="${C.mu}" stroke-width="2"/><path d="M290 ${y0-5}L298 ${y0}L290 ${y0+5}Z" fill="${C.mu}"/><text x="4" y="${y0+19}" fill="${C.mu}" font-size="12" font-weight="700">−∞</text><text x="296" y="${y0+19}" text-anchor="end" fill="${C.mu}" font-size="12" font-weight="700">+∞</text>`;
  if(F>0.005&&sg!=='='&&!Z.empty){const a=isFinite(Z.t.a)?X(Z.t.a):L,b=isFinite(Z.t.b)?X(Z.t.b):R;g+=`<line x1="${a.toFixed(1)}" y1="${y0}" x2="${(a+(b-a)*F).toFixed(1)}" y2="${y0}" stroke="${C.ok}" stroke-width="6"/>`}
  rows.forEach((r,i)=>{if(r.k<0.01)return;const H=36+i*27,right=isFinite(r.a),d=DRAW.arch(px(r.a),px(r.b),y0,H,L,R);
   g+=[[10,.15],[3.5,1]].map(([w,op])=>`<path d="${d}" pathLength="1" fill="none" stroke="${r.col}" stroke-width="${w}" opacity="${op}" stroke-linecap="round" stroke-dasharray="1.02" stroke-dashoffset="${(1.02*(1-r.k)).toFixed(3)}"/>`).join('')+
    `<text x="${right?R+8:L-6}" y="${y0-H-7}" text-anchor="${right?'end':'start'}" fill="${r.col}" font-size="12.5" font-weight="800" opacity="${r.k.toFixed(2)}">${r.lab}</text>`});
  rows.forEach(r=>{if(r.k<0.01)return;const inc=r.s==='≥'||r.s==='≤';g+=`<circle cx="${X(r.v)}" cy="${y0}" r="6" fill="${inc?r.col:'#0e2833'}" stroke="${r.col}" stroke-width="2.5"/><text x="${X(r.v)}" y="${y0+23}" text-anchor="middle" fill="${r.col}" font-size="14" font-weight="800">${num(r.v)}</text>`});
  if(sg==='='&&step>1){const c=step<3?C.a:Z.rootOk?C.ok:C.ac;g+=`<circle cx="${X(Z.v)}" cy="${y0}" r="7" fill="${c}"/><text x="${X(Z.v)}" y="${y0+24}" text-anchor="middle" fill="${c}" font-size="14" font-weight="800">${num(Z.v)}${step<3?'':Z.rootOk?' ✓':' ✗'}</text>`}
  put(root,'og',g);put(root,'of',expr(p,sg));
  put(root,'ot',STEPS.map((t,i)=>`<button data-t="${i+1}" aria-pressed="${step===i+1}" style="${step===i+1?on:''}"><b>${i+1}</b>${t}</button>`).join(''));
  put(root,'os',['=','>','≥','<','≤'].map(s=>`<button data-s="${s}" style="min-width:46px;${s===sg?on:''}">${s}</button>`).join(''));
  put(root,'ob',[false,true].map(v=>`<button data-v="${v?1:0}" style="${v===inv?on:''}">${v?`1/${p.b} — менша за 1`:`${p.b} — більша за 1`}</button>`).join(''));
  put(root,'op',P.map((q,i)=>`<button data-p="${i}" style="${i===pi?on:''}">${expr(q,sg)}</button>`).join(''));
  put(root,'oi',[tDom,tSol,tAns][step-1](p,Z))}
 const iv=(t,l,r)=>(isFinite(t.a)?(l?'[':'(')+num(t.a):'(−∞')+'; '+(isFinite(t.b)?num(t.b)+(r?']':')'):'+∞)'),col=(c,t)=>`<b style="color:${c}">${t}</b>`;
 const tDom=(p,Z)=>`Логарифм існує лише для <b>додатних</b> чисел:<br>`+[p.f,p.g].filter(Boolean).map((f,i)=>`${lin(f)} &gt; 0 &nbsp;⇒&nbsp; ${col(i?C.b:C.c,`x ${h(Z.dom[i].s)} ${num(Z.dom[i].v)}`)}`).join('<br>')+
  (p.g?`<br>${Z.dEmpty?'Дужечки ніде не накладаються: немає жодного x, для якого існують <b>обидва</b> логарифми.':`Потрібні обидві умови, тож ОДЗ там, де дужечки накладаються: <b>${iv(Z.d)}</b>`}`:`<br><span class="mu">Дужечка йде від ${num(Z.dom[0].v)} вгору і ${Z.dom[0].s==='>'?'вправо':'вліво'}. Точка порожня: логарифма нуля немає.</span>`);
 const tSol=(p,Z)=>{const rhs=p.g?lin(p.g):num(Z.c[1]);
  return (p.g?'':`Число праворуч — теж логарифм: ${nn(p)} = log<sub>${base(p)}</sub> ${rhs}.<br>`)+
   (sg==='='?`Логарифми рівні — рівні й вирази під ними:<br>${lin(p.f)} = ${rhs}`:`Основа ${base(p)} ${inv?`менша за 1 — знак ${col(C.ac,'перевертається')}`:'більша за 1 — знак той самий'}:<br>${lin(p.f)} ${h(Z.s1)} ${rhs}`)+` &nbsp;⇒&nbsp; ${col(C.a,`x ${h(Z.s2)} ${num(Z.v)}`)}`};
 const tAns=(p,Z)=>{if(sg==='=')return `${Z.rootOk?`${num(Z.v)} лежить в ОДЗ — це справжній корінь.`:Z.dEmpty?'ОДЗ порожня, тож підходити нічому.':`${num(Z.v)} не потрапляє в ОДЗ — корінь сторонній.`}<br>Відповідь: ${col(C.ok,Z.rootOk?`x = ${num(Z.v)}`:'коренів немає')}`;
  if(Z.empty)return `Немає місця, де накладаються <b>всі</b> дужечки.<br>Відповідь: ${col(C.ok,'розв’язків немає')}`;
  const inc=sg==='≥'||sg==='≤',l=inc&&Z.t.a===Z.sol.a,r=inc&&Z.t.b===Z.sol.b,cut=Z.t.a!==Z.sol.a||Z.t.b!==Z.sol.b;
  return `Відповідь там, де накладаються <b>всі</b> дужечки.<br>${cut?`Самого x ${h(Z.s2)} ${num(Z.v)} замало: ОДЗ відрізає зайве.`:'Тут розв’язок цілком лежить в ОДЗ, відрізати нічого.'}<br>Відповідь: ${col(C.ok,iv(Z.t,l,r))}`};
 root.addEventListener('click',e=>{const q=k=>e.target.closest(`[data-${k}]`),t=q('t'),s=q('s'),v=q('v'),i=q('p');
  if(t){const was=step;step=+t.dataset.t;go(step>was?was+1:step)}
  else if(s){sg=s.dataset.s;go(2)}
  else if(v){inv=v.dataset.v==='1';go(2)}
  else if(i){pi=+i.dataset.p;go(1)}
  else return;draw()});
 draw()}};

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

/* ---------- two lines and a transversal ---------- */
const transversal={name:'Паралельні прямі й січна',island:2,desc:'Крути січну й нахиляй другу пряму. Поки прямі паралельні, відповідні й різносторонні кути рівні, а односторонні разом дають 180°.',
mount(root){
 const P=[['corr','Відповідні'],['alt','Різносторонні'],['co','Односторонні'],['vert','Вертикальні']];
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 230"><g id="tvg"></g></svg>
  <div class="lab-btns" id="tvb" style="margin:0 0 8px">${P.map(([k,n],i)=>`<button data-k="${k}">${n}</button>`).join('')}</div>
  ${slider('tt','кут січної',35,145,1,62)}${slider('tb','нахил прямої b',-20,20,1,0)}<div class="lab-info" id="tvi"></div>`;
 let mode='corr';
 const pt=(P,a,r)=>[P[0]+r*Math.cos(a*Math.PI/180),P[1]-r*Math.sin(a*Math.PI/180)];
 const wedge=(P,a1,a2,r,col,op)=>{const p=pt(P,a1,r),q=pt(P,a2,r);return `<path d="M${P[0].toFixed(1)} ${P[1].toFixed(1)} L${p[0].toFixed(1)} ${p[1].toFixed(1)} A${r} ${r} 0 0 0 ${q[0].toFixed(1)} ${q[1].toFixed(1)}Z" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="${op>.3?2:1}"/>`};
 /* 4 angles at a crossing: line direction f, transversal up-direction t (degrees) */
 const four=(f,t)=>({UR:[f,t],UL:[t,f+180],DL:[f+180,t+180],DR:[t+180,f+360]});
 function draw(){const th=sv(root,'tt'),ph=sv(root,'tb'),T=val(root,'tt'),F=val(root,'tb');
  const O=[150,120],d=[Math.cos(th*Math.PI/180),-Math.sin(th*Math.PI/180)];
  const Pa=[O[0]+d[0]*(70-O[1])/d[1],70];
  const B0=[150,172],e=[Math.cos(ph*Math.PI/180),-Math.sin(ph*Math.PI/180)];
  /* O + s·d = B0 + u·e */
  const det=d[0]*(-e[1])-d[1]*(-e[0]),s=((B0[0]-O[0])*(-e[1])-(B0[1]-O[1])*(-e[0]))/det,Pb=[O[0]+s*d[0],O[1]+s*d[1]];
  let g=`<line x1="0" y1="70" x2="300" y2="70" stroke="${C.b}" stroke-width="3"/><text x="290" y="62" fill="${C.b}" font-size="13" font-weight="800" text-anchor="end">a</text>`;
  g+=`<line x1="${B0[0]-200*e[0]}" y1="${B0[1]-200*e[1]}" x2="${B0[0]+200*e[0]}" y2="${B0[1]+200*e[1]}" stroke="${F?C.ac:C.b}" stroke-width="3"/><text x="${(B0[0]+140*e[0]).toFixed(1)}" y="${(B0[1]+140*e[1]+18).toFixed(1)}" fill="${F?C.ac:C.b}" font-size="13" font-weight="800" text-anchor="end">b</text>`;
  g+=`<line x1="${O[0]-220*d[0]}" y1="${O[1]-220*d[1]}" x2="${O[0]+220*d[0]}" y2="${O[1]+220*d[1]}" stroke="${C.tx}" stroke-width="2.5"/>`;
  const A4=four(0,th),B4=four(ph,th),sel={corr:[['a','UR'],['b','UR']],alt:[['a','DR'],['b','UL']],co:[['a','DR'],['b','UR']],vert:[['a','UR'],['a','DL']]}[mode];
  const isSel=(w,k)=>sel.some(([x,y])=>x===w&&y===k);
  ['UR','UL','DL','DR'].forEach(k=>{g+=wedge(Pa,A4[k][0],A4[k][1],isSel('a',k)?26:18,isSel('a',k)?(sel[0][0]==='a'&&sel[0][1]===k?C.a:C.c):C.mu,isSel('a',k)?.5:.12);
   g+=wedge(Pb,B4[k][0],B4[k][1],isSel('b',k)?26:18,isSel('b',k)?C.c:C.mu,isSel('b',k)?.5:.12)});
  g+=`<circle cx="${Pa[0]}" cy="${Pa[1]}" r="3.5" fill="${C.tx}"/><circle cx="${Pb[0]}" cy="${Pb[1]}" r="3.5" fill="${C.tx}"/>`;
  root.querySelector('#tvg').innerHTML=g;
  /* exact values from the snapped sliders */
  const v={a:{UR:T,UL:180-T,DL:T,DR:180-T},b:{UR:T-F,UL:180-T+F,DL:T-F,DR:180-T+F}};
  const x=v[sel[0][0]][sel[0][1]],y=v[sel[1][0]][sel[1][1]];
  const why={corr:'займають однакове місце біля кожної прямої: січна перетинає паралельні прямі під тим самим кутом.',alt:'лежать між прямими «навхрест», по різні боки від січної.',co:'лежать між прямими з одного боку від січної.',vert:'утворені двома тими самими прямими, просто «дивляться» в протилежні боки.'}[mode];
  let res;if(mode==='co')res=`<span style="color:${C.a}">${x}°</span> + <span style="color:${C.c}">${y}°</span> = <b>${x+y}°</b>`;else res=`<span style="color:${C.a}">${x}°</span> ${x===y?'=':'≠'} <span style="color:${C.c}">${y}°</span>`;
  const note=mode==='vert'?'Вертикальні кути рівні завжди — паралельні прямі тут ні до чого.':F?`<span style="color:${C.ac}">Пряма b нахилена на ${num(Math.abs(F))}° — прямі не паралельні, і рівність ламається.</span> Поверни нахил на 0.`:mode==='co'?'Прямі паралельні — односторонні кути разом дають рівно 180°. Це й ознака: сума 180° ⇒ прямі паралельні.':'Прямі паралельні — кути рівні. Це й ознака: кути рівні ⇒ прямі паралельні.';
  put(root,'tvi',`<b>${P.find(p=>p[0]===mode)[1]}</b> кути ${why}<br>${res}<br><span class="mu">${note}</span>`);
  root.querySelectorAll('#tvb [data-k]').forEach(b=>{const on=b.dataset.k===mode;b.style.borderColor=on?'var(--ok)':'';b.style.color=on?'var(--ok)':''})}
 root.querySelector('#tvb').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;mode=b.dataset.k;draw()});
 sliders(root,['tt','tb'],draw)}};

/* ---------- medians, bisectors, altitudes, circumcircle ---------- */
const tricenters={name:'Чудові точки трикутника',island:2,desc:'Тягни вершини. Медіани, бісектриси, висоти й серединні перпендикуляри завжди сходяться в одній точці.',
mount(root){
 const M=[['med','Медіани'],['bis','Бісектриси'],['alt','Висоти'],['circ','Описане коло']];
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 240"><g id="tcg"></g></svg>
  <div class="lab-btns" id="tcb" style="margin:0 0 8px">${M.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('')}</div><div class="lab-info" id="tci"></div>`;
 const svg=root.querySelector('svg'),U=20,V={A:{x:60,y:160},B:{x:240,y:160},C:{x:120,y:40}};let mode='med';
 const P=n=>[V[n].x,V[n].y],L=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]),mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2];
 const ln=(p,q,col,w=2,dash)=>`<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${col}" stroke-width="${w}"${dash?' stroke-dasharray="5 4"':''} stroke-linecap="round"/>`;
 const dt=(p,col,r=4)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${col}"/>`;
 const foot=(p,a,b)=>{const d=[b[0]-a[0],b[1]-a[1]],t=((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1])/(d[0]*d[0]+d[1]*d[1]);return [a[0]+t*d[0],a[1]+t*d[1],t]};
 const n2=x=>num(x/U);
 function draw(){const A=P('A'),B=P('B'),Cc=P('C'),a=L(B,Cc),b=L(A,Cc),c=L(A,B);
  const S2=Math.abs((B[0]-A[0])*(Cc[1]-A[1])-(B[1]-A[1])*(Cc[0]-A[0]));/* 2·area in px² */
  let g='';for(let x=0;x<=300;x+=U)g+=`<line x1="${x}" y1="0" x2="${x}" y2="240" stroke="${C.grid}"/>`;for(let y=0;y<=240;y+=U)g+=`<line x1="0" y1="${y}" x2="300" y2="${y}" stroke="${C.grid}"/>`;
  g+=`<polygon points="${A} ${B} ${Cc}" fill="#173a48" stroke="${C.tx}" stroke-width="2.5" stroke-linejoin="round"/>`;
  let info='';
  if(S2<1){info='Вершини на одній прямій — це вже не трикутник. Посунь будь-яку вершину.'}
  else if(mode==='med'){const Ma=mid(B,Cc),Mb=mid(A,Cc),Mc=mid(A,B),G=[(A[0]+B[0]+Cc[0])/3,(A[1]+B[1]+Cc[1])/3];
   g+=ln(A,Ma,C.a,2.5)+ln(B,Mb,C.b,2)+ln(Cc,Mc,C.c,2)+dt(Ma,C.a)+dt(Mb,C.b)+dt(Mc,C.c)+dt(G,C.lt,5)+`<text x="${G[0]+8}" y="${G[1]-6}" fill="${C.lt}" font-size="12" font-weight="800">G</text><text x="${Ma[0]+6}" y="${Ma[1]-4}" fill="${C.a}" font-size="12" font-weight="800">M</text>`;
   info=`Медіана йде з вершини в <b>середину</b> протилежної сторони. Усі три сходяться в точці G.<br><span style="color:${C.a}">AG ≈ ${n2(L(A,G))}, GM ≈ ${n2(L(G,Ma))}</span> — рівно 2 : 1 від вершини.<br><span class="mu">Кожна медіана ділить трикутник на дві частини однакової площі.</span>`}
  else if(mode==='bis'){const per=a+b+c,I=[(a*A[0]+b*B[0]+c*Cc[0])/per,(a*A[1]+b*B[1]+c*Cc[1])/per],r=S2/per;
   const fa=[(b*B[0]+c*Cc[0])/(b+c),(b*B[1]+c*Cc[1])/(b+c)],fb=[(a*A[0]+c*Cc[0])/(a+c),(a*A[1]+c*Cc[1])/(a+c)],fc=[(a*A[0]+b*B[0])/(a+b),(a*A[1]+b*B[1])/(a+b)];
   g+=`<circle cx="${I[0].toFixed(1)}" cy="${I[1].toFixed(1)}" r="${r.toFixed(1)}" fill="${C.d}" fill-opacity=".12" stroke="${C.d}" stroke-width="2.5"/>`+ln(A,fa,C.a)+ln(B,fb,C.b)+ln(Cc,fc,C.c)+dt(I,C.d,5)+`<text x="${I[0]+8}" y="${I[1]-6}" fill="${C.d}" font-size="12" font-weight="800">I</text>`;
   const ft=foot(I,A,B);g+=ln(I,ft,C.d,1.5,1);
   info=`Бісектриса ділить кут <b>навпіл</b>. Три бісектриси сходяться в точці I — центрі <span style="color:${C.d}">вписаного кола</span>: вона однаково далеко від усіх сторін.<br>S = ${num(S2/2/U/U)}, p = ${n2(per/2)}, r = S / p ≈ ${n2(r)}`}
  else if(mode==='alt'){const fa=foot(A,B,Cc),fb=foot(B,A,Cc),fc=foot(Cc,A,B);
   /* orthocenter: intersection of altitudes from A and B */
   const d1=[fa[0]-A[0],fa[1]-A[1]],d2=[fb[0]-B[0],fb[1]-B[1]],den=d1[0]*d2[1]-d1[1]*d2[0];
   const s=((B[0]-A[0])*d2[1]-(B[1]-A[1])*d2[0])/den,H=[A[0]+s*d1[0],A[1]+s*d1[1]];
   const ext=(V0,f,p,q)=>(f[2]<0?ln(p,f,C.mu,1.5,1):f[2]>1?ln(q,f,C.mu,1.5,1):'');
   g+=ext(A,fa,B,Cc)+ext(B,fb,A,Cc)+ext(Cc,fc,A,B)+ln(A,fa,C.a)+ln(B,fb,C.b)+ln(Cc,fc,C.c);
   [H].forEach(h=>{g+=ln(A,h,C.a,1,1)+ln(B,h,C.b,1,1)+ln(Cc,h,C.c,1,1)});
   g+=dt(fa,C.a,3)+dt(fb,C.b,3)+dt(fc,C.c,3)+dt(H,C.ac,5)+`<text x="${H[0]+8}" y="${H[1]-6}" fill="${C.ac}" font-size="12" font-weight="800">H</text>`;
   const cosMax=Math.min((b*b+c*c-a*a)/(2*b*c),(a*a+c*c-b*b)/(2*a*c),(a*a+b*b-c*c)/(2*a*b));
   const kind=Math.abs(cosMax)<1e-6?'прямокутний — дві висоти збігаються з катетами, H у вершині прямого кута':cosMax<0?'тупокутний — висоти падають на продовження сторін (пунктир), H поза трикутником':'гострокутний — H усередині';
   info=`Висота — <b>перпендикуляр</b> з вершини на пряму, що містить протилежну сторону. Прямі, на яких лежать висоти, сходяться в одній точці H.<br><span class="mu">Зараз трикутник ${kind}.</span>`}
  else{const D=2*(A[0]*(B[1]-Cc[1])+B[0]*(Cc[1]-A[1])+Cc[0]*(A[1]-B[1])),q=p=>p[0]*p[0]+p[1]*p[1];
   const O=[(q(A)*(B[1]-Cc[1])+q(B)*(Cc[1]-A[1])+q(Cc)*(A[1]-B[1]))/D,(q(A)*(Cc[0]-B[0])+q(B)*(A[0]-Cc[0])+q(Cc)*(B[0]-A[0]))/D],R=L(O,A);
   g+=`<circle cx="${O[0].toFixed(1)}" cy="${O[1].toFixed(1)}" r="${R.toFixed(1)}" fill="none" stroke="${C.b}" stroke-width="2.5"/>`;
   [[A,B],[B,Cc],[A,Cc]].forEach(([p,s])=>{const m=mid(p,s);g+=ln(O,m,C.mu,1.5,1)+dt(m,C.mu,3)});
   g+=ln(O,A,C.b,1.5)+ln(O,B,C.b,1.5)+ln(O,Cc,C.b,1.5)+dt(O,C.b,5)+`<text x="${O[0]+8}" y="${O[1]-6}" fill="${C.b}" font-size="12" font-weight="800">O</text>`;
   const hyp=[[a,'BC'],[b,'AC'],[c,'AB']].find(([s])=>Math.abs(s*s-(a*a+b*b+c*c-s*s))<1e-3);
   info=`Центр <span style="color:${C.b}">описаного кола</span> O однаково далеко від усіх вершин: R ≈ ${n2(R)}. Він лежить на серединних перпендикулярах до сторін (пунктир).<br><span class="mu">${hyp?`Трикутник прямокутний: O — середина гіпотенузи ${hyp[1]}, R = ${hyp[1]} / 2.`:'Зроби прямий кут — O стане серединою гіпотенузи.'}</span>`}
  ['A','B','C'].forEach(n=>{const [x,y]=P(n);g+=`<circle data-h="${n}" cx="${x}" cy="${y}" r="12" fill="${C.tx}" fill-opacity=".18" stroke="${C.tx}" stroke-width="1.5" style="cursor:grab"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="800" fill="${C.tx}" pointer-events="none">${n}</text>`});
  root.querySelector('#tcg').innerHTML=g;put(root,'tci',info);
  root.querySelectorAll('#tcb [data-k]').forEach(b=>{const on=b.dataset.k===mode;b.style.borderColor=on?'var(--ok)':'';b.style.color=on?'var(--ok)':''})}
 root.querySelector('#tcb').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;mode=b.dataset.k;draw()});
 drag(svg,(h,p)=>{V[h]={x:clamp(Math.round(p.x/U)*U,U,300-U),y:clamp(Math.round(p.y/U)*U,U,240-U)};draw()});draw()}};

/* ---------- polygon: sum of angles ---------- */
const polygon={name:'Кути многокутника',island:2,desc:'Діагоналі з однієї вершини ріжуть многокутник на трикутники. Звідси сума кутів — і кут правильного многокутника.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 230"><g id="pgg"></g></svg>
  <div class="lab-btns" style="margin:0 0 8px"><button id="pgx">Показати зовнішні кути</button></div>
  ${slider('pn','кількість сторін n',3,12,1,6)}<div class="lab-info" id="pgi"></div>`;
 let ext=false;const cols=[C.a,C.b,C.c,C.d];
 function draw(){const n=val(root,'pn'),O=[150,118],R=92,ex=root._A.v('e');
  const V=[...Array(n)].map((_,k)=>{const t=Math.PI/2+Math.PI/n+2*Math.PI*k/n;return [O[0]+R*Math.cos(t),O[1]+R*Math.sin(t)]});
  let g='';for(let k=1;k<n-1;k++)g+=`<polygon points="${[V[0],V[k],V[k+1]].map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="${cols[(k-1)%4]}" fill-opacity="${.35*(1-ex)+.06}" stroke="${cols[(k-1)%4]}" stroke-width="1.5"/>`;
  g+=`<polygon points="${V.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${C.tx}" stroke-width="2.5" stroke-linejoin="round"/>`;
  if(ex>0.01)V.forEach((p,k)=>{const q=V[(k+1)%n],pr=V[(k-1+n)%n],d=[p[0]-pr[0],p[1]-pr[1]],L=Math.hypot(...d),u=[d[0]/L,d[1]/L];
   const e2=[p[0]+u[0]*34,p[1]+u[1]*34],a1=Math.atan2(u[1],u[0]),a2=Math.atan2(q[1]-p[1],q[0]-p[0]),r=16;
   g+=`<g opacity="${ex.toFixed(2)}"><line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${e2[0].toFixed(1)}" y2="${e2[1].toFixed(1)}" stroke="${C.mu}" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} L${(p[0]+r*Math.cos(a1)).toFixed(1)} ${(p[1]+r*Math.sin(a1)).toFixed(1)} A${r} ${r} 0 0 1 ${(p[0]+r*Math.cos(a2)).toFixed(1)} ${(p[1]+r*Math.sin(a2)).toFixed(1)}Z" fill="${C.ac}" fill-opacity=".5" stroke="${C.ac}"/></g>`});
  g+=`<circle cx="${V[0][0].toFixed(1)}" cy="${V[0][1].toFixed(1)}" r="5" fill="${C.lt}"/>`;
  root.querySelector('#pgg').innerHTML=g;
  const sum=(n-2)*180,one=sum/n,oneS=Number.isInteger(one)?`${one}°`:`${sum}° / ${n} ≈ ${num(one)}°`,exS=Number.isInteger(360/n)?`${360/n}°`:`360° / ${n} ≈ ${num(360/n)}°`;
  put(root,'pgi',ext?`<span style="color:${C.ac}">Зовнішній кут</span> правильного ${n}-кутника: ${exS}. Обійди многокутник по колу — повернешся на повний оберт: усі зовнішні кути разом <b>360°</b> за будь-якого n.<br><span class="mu">Тому кут правильного многокутника = 180° − зовнішній: ${oneS}.</span>`:
   `З однієї вершини діагоналі ріжуть ${n}-кутник на <b>${n-2}</b> ${n-2===1?'трикутник':n-2<5?'трикутники':'трикутників'}. У кожному 180°, тож сума кутів:<br>(${n} − 2) · 180° = <b>${sum}°</b><br><span class="mu">У правильного ${n}-кутника всі кути рівні: кожен ${oneS}.</span>`);
  const b=root.querySelector('#pgx');b.textContent=ext?'Сховати зовнішні кути':'Показати зовнішні кути';b.style.borderColor=ext?'var(--ok)':'';b.style.color=ext?'var(--ok)':''}
 const A=animOf(root,draw);A.jump('e',0);sliders(root,['pn'],draw);
 root.querySelector('#pgx').addEventListener('click',()=>{ext=!ext;A.to('e',ext?1:0,{tau:140})});draw()}};

/* ---------- arc length and sector area ---------- */
const arc={name:'Дуга й сектор',island:2,desc:'Сектор — частина круга, дуга — частина кола. Яка частина — каже кут: α / 360°.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 220"><g id="arg"></g></svg>${slider('aa','кут α',15,345,15,120)}${slider('ar','радіус R',1,6,1,5)}<div class="lab-info" id="ari"></div>`;
 const gcd=(x,y)=>y?gcd(y,x%y):x;
 const pi=(n,d)=>{const k=gcd(n,d);n/=k;d/=k;return d===1?`${n===1?'':n}π`:`${n===1?'':n}π / ${d}`};
 function draw(){const a=sv(root,'aa'),r=sv(root,'ar'),A=val(root,'aa'),R=val(root,'ar'),u=16,O=[150,110],rr=r*u;
  const p=t=>[O[0]+rr*Math.cos(t*Math.PI/180),O[1]-rr*Math.sin(t*Math.PI/180)],s=p(0),e=p(a),big=a>180?1:0;
  let g=`<circle cx="${O[0]}" cy="${O[1]}" r="${rr.toFixed(1)}" fill="${C.ln}" fill-opacity=".5" stroke="${C.mu}" stroke-width="1.5"/>`;
  g+=`<path d="M${O[0]} ${O[1]} L${s[0].toFixed(1)} ${s[1].toFixed(1)} A${rr.toFixed(1)} ${rr.toFixed(1)} 0 ${big} 0 ${e[0].toFixed(1)} ${e[1].toFixed(1)}Z" fill="${C.b}" fill-opacity=".35" stroke="${C.b}" stroke-width="1.5"/>`;
  g+=`<path d="M${s[0].toFixed(1)} ${s[1].toFixed(1)} A${rr.toFixed(1)} ${rr.toFixed(1)} 0 ${big} 0 ${e[0].toFixed(1)} ${e[1].toFixed(1)}" fill="none" stroke="${C.a}" stroke-width="5" stroke-linecap="round"/>`;
  const m=Math.min(18,rr*.6),q1=[O[0]+m,O[1]],q2=[O[0]+m*Math.cos(a*Math.PI/180),O[1]-m*Math.sin(a*Math.PI/180)];
  g+=`<path d="M${q1[0].toFixed(1)} ${q1[1].toFixed(1)} A${m} ${m} 0 ${big} 0 ${q2[0].toFixed(1)} ${q2[1].toFixed(1)}" fill="none" stroke="${C.lt}" stroke-width="2"/><circle cx="${O[0]}" cy="${O[1]}" r="3.5" fill="${C.tx}"/>`;
  root.querySelector('#arg').innerHTML=g;
  const k=gcd(A,360);
  put(root,'ari',`Кут ${A}° — це <b>${A/k}/${360/k}</b> повного оберту, тож беремо таку саму частину кола й круга.<br><span style="color:${C.a}">Дуга</span> l = 2π · ${R} · ${A/k}/${360/k} = <b>${pi(2*R*A,360)}</b><br><span style="color:${C.b}">Сектор</span> S = π · ${R}² · ${A/k}/${360/k} = <b>${pi(R*R*A,360)}</b><br><span class="mu">Усе коло 2πR = ${pi(2*R,1)}, увесь круг πR² = ${pi(R*R,1)}.</span>`)}
 sliders(root,['aa','ar'],draw)}};

/* ---------- moves: symmetry, rotation, translation ---------- */
const moves={name:'Переміщення на площині',island:2,desc:'Тягни точку й обирай переміщення: симетрію, поворот чи перенесення. Дивись, що стається з координатами.',
mount(root){
 const K=[['ox','Відносно Ox'],['oy','Відносно Oy'],['o','Відносно O'],['rot','Поворот 90°'],['tr','Перенесення (3; −2)']];
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 240"><g id="mvg"></g></svg>
  <div class="lab-btns" id="mvb" style="margin:0 0 8px">${K.map(([k,n])=>`<button data-k="${k}">${n}</button>`).join('')}</div><div class="lab-info" id="mvi"></div>`;
 const svg=root.querySelector('svg'),u=20,O=[150,120];let P=[3,2],mode='ox';
 const img=([x,y])=>({ox:[x,-y],oy:[-x,y],o:[-x,-y],rot:[-y,x],tr:[x+3,y-2]})[mode];
 const X=x=>O[0]+x*u,Y=y=>O[1]-y*u,f=v=>(v<0?'−':'')+Math.abs(v),cs=p=>`(${f(p[0])}; ${f(p[1])})`;
 function draw(){const A=animOf(root,draw),t=A.v('t'),Q=img(P);
  let cur;if(mode==='rot'){const r=Math.hypot(...P),a0=Math.atan2(P[1],P[0]),a=a0+t*Math.PI/2;cur=[r*Math.cos(a),r*Math.sin(a)]}else cur=[P[0]+(Q[0]-P[0])*t,P[1]+(Q[1]-P[1])*t];
  let g=plane(300,240,u,O[0],O[1]);
  if(mode==='ox')g+=`<line x1="0" y1="${O[1]}" x2="300" y2="${O[1]}" stroke="${C.c}" stroke-width="3"/>`;
  if(mode==='oy')g+=`<line x1="${O[0]}" y1="0" x2="${O[0]}" y2="240" stroke="${C.c}" stroke-width="3"/>`;
  if(mode==='o'||mode==='rot')g+=`<circle cx="${O[0]}" cy="${O[1]}" r="5" fill="${C.c}"/>`;
  if(mode==='rot'){const r=Math.hypot(...P)*u;if(r>0){const a0=Math.atan2(P[1],P[0]);g+=`<path d="M${X(P[0])} ${Y(P[1])} A${r} ${r} 0 0 0 ${X(Q[0])} ${Y(Q[1])}" fill="none" stroke="${C.mu}" stroke-width="1.5" stroke-dasharray="5 4"/>`+`<line x1="${O[0]}" y1="${O[1]}" x2="${X(P[0])}" y2="${Y(P[1])}" stroke="${C.a}" stroke-width="1.5" stroke-dasharray="4 3"/><line x1="${O[0]}" y1="${O[1]}" x2="${X(cur[0]).toFixed(1)}" y2="${Y(cur[1]).toFixed(1)}" stroke="${C.b}" stroke-width="1.5" stroke-dasharray="4 3"/>`}}
  else g+=`<line x1="${X(P[0])}" y1="${Y(P[1])}" x2="${X(Q[0])}" y2="${Y(Q[1])}" stroke="${C.mu}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  g+=`<circle cx="${X(cur[0]).toFixed(1)}" cy="${Y(cur[1]).toFixed(1)}" r="7" fill="${C.b}"/><text x="${(X(cur[0])+10).toFixed(1)}" y="${(Y(cur[1])-8).toFixed(1)}" fill="${C.b}" font-size="12" font-weight="800">P′</text>`;
  g+=`<circle data-h="P" cx="${X(P[0])}" cy="${Y(P[1])}" r="12" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2" style="cursor:grab"/><text x="${X(P[0])+12}" y="${Y(P[1])-10}" fill="${C.a}" font-size="12" font-weight="800" pointer-events="none">P</text>`;
  root.querySelector('#mvg').innerHTML=g;
  const rule={ox:'змінюється лише знак y: (x; y) → (x; −y)',oy:'змінюється лише знак x: (x; y) → (−x; y)',o:'змінюються знаки обох координат: (x; y) → (−x; −y)',rot:'проти годинникової стрілки: (x; y) → (−y; x). Відстань до O та сама',tr:'до координат додаємо вектор: (x; y) → (x + 3; y − 2)'}[mode];
  put(root,'mvi',`<span style="color:${C.a}">P${cs(P)}</span> → <span style="color:${C.b}">P′${cs(Q)}</span><br>${K.find(k=>k[0]===mode)[1]}: ${rule}.<br><span class="mu">Будь-яке переміщення зберігає відстані: фігура не розтягується й не стискається.</span>`);
  root.querySelectorAll('#mvb [data-k]').forEach(b=>{const on=b.dataset.k===mode;b.style.borderColor=on?'var(--ok)':'';b.style.color=on?'var(--ok)':''})}
 const A=animOf(root,draw);A.jump('t',1);
 const go=()=>{A.jump('t',0);A.to('t',1,{tau:170})};
 root.querySelector('#mvb').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;mode=b.dataset.k;go()});
 drag(svg,(h,p)=>{const np=[clamp(Math.round((p.x-O[0])/u),-6,6),clamp(Math.round((O[1]-p.y)/u),-5,5)];if(np[0]!==P[0]||np[1]!==P[1]){P=np;A.jump('t',1);draw()}});draw()}};

/* ---------- shared 3D camera for the space labs ----------
   World: x right, y up, z toward the viewer. Drag turns the picture; a short press without moving calls onTap(target). */
function cam3(svg,draw,o={}){let yaw=o.yaw??-.5,pitch=o.pitch??.38,last=null,moved=0,hit=null;const cx=o.cx||150,cy=o.cy||125,sc=o.sc||20;
 const rot=([x,y,z])=>{const c=Math.cos(yaw),s=Math.sin(yaw),X=x*c+z*s,Z=-x*s+z*c,C2=Math.cos(pitch),S2=Math.sin(pitch);return [X,y*C2-Z*S2,y*S2+Z*C2]};
 const pr=v=>{const r=rot(v);return [cx+r[0]*sc,cy-r[1]*sc]},f=n=>n.toFixed(1);
 svg.addEventListener('pointerdown',e=>{last=[e.clientX,e.clientY];moved=0;hit=e.target;try{svg.setPointerCapture(e.pointerId)}catch(x){}});
 svg.addEventListener('pointermove',e=>{if(!last)return;const dx=e.clientX-last[0],dy=e.clientY-last[1];moved+=Math.abs(dx)+Math.abs(dy);last=[e.clientX,e.clientY];if(moved<6)return;yaw+=dx*.011;pitch=clamp(pitch+dy*.011,-.2,1.35);draw()});
 svg.addEventListener('pointerup',()=>{if(last&&moved<6&&o.onTap)o.onTap(hit);last=null});svg.addEventListener('pointercancel',()=>{last=null});
 const seg=(p,q,col,w=2,dash,extra='')=>{const a=pr(p),b=pr(q);return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${col}" stroke-width="${w}"${dash?' stroke-dasharray="4 4"':''} stroke-linecap="round"${extra}/>`};
 const face=(P,col,op,st)=>`<polygon points="${P.map(v=>pr(v).map(f).join(',')).join(' ')}" fill="${col}" fill-opacity="${op}" stroke="${st||'none'}" stroke-width="2" stroke-linejoin="round"/>`;
 const text=(p,t,col,dx=0,dy=0,size=13)=>{const a=pr(p);return `<text x="${f(a[0]+dx)}" y="${f(a[1]+dy)}" text-anchor="middle" fill="${col}" font-size="${size}" font-weight="800" pointer-events="none">${t}</text>`};
 const dot=(p,col,r=4)=>{const a=pr(p);return `<circle cx="${f(a[0])}" cy="${f(a[1])}" r="${r}" fill="${col}"/>`};
 const right=(P,Q,R,s)=>{const un=T=>{const v=T.map((t,i)=>t-P[i]),n=Math.hypot(...v)||1;return v.map(t=>t/n*s)},a=un(Q),b=un(R);
  return `<polyline points="${[P.map((t,i)=>t+a[i]),P.map((t,i)=>t+a[i]+b[i]),P.map((t,i)=>t+b[i])].map(v=>pr(v).map(f).join(',')).join(' ')}" fill="none" stroke="${C.tx}" stroke-width="1.5"/>`};
 /* convex solid: edges between two back faces are dashed */
 const solid=(V,F,col,op=.16)=>{const m=[0,1,2].map(i=>V.reduce((s,v)=>s+v[i],0)/V.length),E={};let g='';
  const vis=F.map(q=>{const [a,b,c]=q.map(i=>V[i]),u=b.map((t,i)=>t-a[i]),w=c.map((t,i)=>t-a[i]);let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];if(n.reduce((s,t,i)=>s+t*(a[i]-m[i]),0)<0)n=n.map(t=>-t);
   const k=rot(n)[2]>1e-9;q.forEach((i,j)=>{const e=q[(j+1)%q.length],key=Math.min(i,e)+'_'+Math.max(i,e);E[key]=E[key]||k});return k});
  F.forEach((q,i)=>{if(vis[i])g+=face(q.map(j=>V[j]),col,op)});
  for(const e in E){const [i,j]=e.split('_');g+=seg(V[i],V[j],col,E[e]?2:1.4,!E[e])}return g};
 return {pr,seg,face,text,dot,right,solid}}

/* ---------- two lines in a cube ---------- */
const spacelines={name:'Прямі в кубі',island:2,desc:'Торкнись двох ребер чи діагоналей і дізнайся, як розташовані прямі. Куб можна крутити пальцем.',
mount(root){
 const V={A:[-1,-1,1],B:[1,-1,1],C:[1,-1,-1],D:[-1,-1,-1],'A₁':[-1,1,1],'B₁':[1,1,1],'C₁':[1,1,-1],'D₁':[-1,1,-1]};
 const E=[['A','B'],['B','C'],['C','D'],['A','D'],['A₁','B₁'],['B₁','C₁'],['C₁','D₁'],['A₁','D₁'],['A','A₁'],['B','B₁'],['C','C₁'],['D','D₁']];
 const DG=[['A','C'],['A','B₁'],['A','D₁'],['B','C₁'],['A','C₁']];
 const PRE=[['Паралельні',0,4],['Перетинаються',0,1],['Мимобіжні',0,10],['Мимобіжні, 60°',13,15]];
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 240"><g id="slg"></g></svg><div class="lab-btns" id="slb" style="margin:0 0 8px">${PRE.map((p,i)=>`<button data-p="${i}">${p[0]}</button>`).join('')}</div>
  <label class="chk"><input type="checkbox" id="sld"> діагоналі, яких теж можна торкнутися</label><div class="lab-info" id="sli"></div>`;
 const svg=root.querySelector('svg'),L=[...E,...DG];let sel=[0,10],diag=false;
 const sub=(a,b)=>a.map((t,i)=>t-b[i]),dt=(a,b)=>a.reduce((s,t,i)=>s+t*b[i],0),cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const nm=i=>L[i].join('');
 /* exact relation: all coordinates are ±1, so every product is an integer */
 function rel(i,j){const [a,b]=L[i].map(k=>V[k]),[c,d]=L[j].map(k=>V[k]),u=sub(b,a),v=sub(d,c),n=cr(u,v),cos=Math.abs(dt(u,v))/Math.sqrt(dt(u,u)*dt(v,v)),ang=deg(Math.acos(Math.min(1,cos)));
  const kind=dt(n,n)===0?'par':dt(n,sub(c,a))===0?'cross':'skew';return {kind,ang}}
 const cam=cam3(svg,()=>draw(),{sc:51,yaw:-.45,pitch:.36,cy:122,onTap:t=>{const e=t&&t.closest&&t.closest('[data-e]');if(!e)return;const i=+e.dataset.e;if(sel.includes(i)){if(sel.length>1)sel=sel.filter(x=>x!==i)}else sel=[...sel,i].slice(-2);draw()}});
 function draw(){let g='';const cols=[C.a,C.ac],K=Object.keys(V),ix=k=>K.indexOf(k);
  g+=cam.solid(K.map(k=>V[k]),[['A','B','C','D'],['A₁','B₁','C₁','D₁'],['A','B','B₁','A₁'],['B','C','C₁','B₁'],['C','D','D₁','C₁'],['D','A','A₁','D₁']].map(f=>f.map(ix)),C.axis,.07);
  const on=L.map((_,i)=>i).filter(i=>i<12||diag||sel.includes(i));
  on.forEach(i=>{if(i>=12&&!sel.includes(i))g+=cam.seg(V[L[i][0]],V[L[i][1]],C.c,1.6,true)});
  if(sel.length===2){const r=rel(...sel);if(r.kind!=='skew'){const P=[...new Set([...L[sel[0]],...L[sel[1]]])];if(P.length>2){const Q=P.length===4?[L[sel[0]][0],L[sel[0]][1],...(dt(sub(V[L[sel[0]][1]],V[L[sel[0]][0]]),sub(V[L[sel[1]][1]],V[L[sel[1]][0]]))>0?[L[sel[1]][1],L[sel[1]][0]]:L[sel[1]])]:P;g+=cam.face(Q.map(k=>V[k]),C.d,.22)}}}
  sel.forEach((i,k)=>{const [p,q]=L[i].map(n=>V[n]),e=(s,t)=>s.map((x,m)=>x+(x-t[m])*.12);g+=cam.seg(e(p,q),e(q,p),cols[k],5)});
  K.forEach(k=>{g+=cam.text(V[k].map(t=>t*1.23),k,C.lt,0,4)});
  on.forEach(i=>{g+=cam.seg(V[L[i][0]],V[L[i][1]],'transparent',22,false,` data-e="${i}" pointer-events="stroke" style="cursor:pointer"`)});
  $(root,'slg').innerHTML=g;
  let h;if(sel.length<2)h=`Обрано <b style="color:${cols[0]}">${nm(sel[0])}</b>. Торкнись другої прямої.`;
  else{const r=rel(...sel),ra=Math.round(r.ang),ex=Math.abs(r.ang-ra)<1e-6,a=ex?`${ra}°`:`≈ ${num(r.ang)}°`,[x,y]=sel.map(nm);
   h=`<b style="color:${cols[0]}">${x}</b> і <b style="color:${cols[1]}">${y}</b> — <b>${{par:'паралельні',cross:'перетинаються',skew:'мимобіжні'}[r.kind]}</b>${r.kind==='par'?'':`, кут ${a}`}<br><span class="mu">${{par:'Напрямок однаковий, спільних точок немає. Зелена площина містить обидві.',cross:'Мають спільну точку, тож лежать в одній площині — вона зелена.',skew:'Спільної точки немає, напрямки різні. Площини, що містить обидві, не існує.'}[r.kind]}</span>`}
  put(root,'sli',h)}
 $(root,'sld').onchange=e=>{diag=e.target.checked;if(!diag)sel=sel.filter(i=>i<12);if(!sel.length)sel=[0];draw()};
 root.querySelector('#slb').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;const p=PRE[+b.dataset.p];sel=[p[1],p[2]];draw()});
 draw()}};

/* ---------- distance to a plane and to a line in it ---------- */
const threeperp={name:'Похила й три перпендикуляри',island:2,desc:'S висить над площиною, M ковзає по прямій a. Знайди положення, де SM найкоротша, і подивись на кути.',
mount(root){
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 230"><g id="tpg"></g></svg>${slider('th','SO',1,6,1,4)}${slider('td','відстань від O до прямої a',1,6,1,3)}${slider('tm','зсув точки M уздовж a',-4,4,1,3)}<div class="lab-info" id="tpi"></div>`;
 const svg=root.querySelector('svg'),cam=cam3(svg,()=>draw(),{sc:21,yaw:-.55,pitch:.42,cy:158});
 const rt=n=>{const r=Math.sqrt(n);return Number.isInteger(r)?`${r}`:`√${n} ≈ ${num(r)}`};
 function draw(){const h=sv(root,'th'),d=sv(root,'td'),m=sv(root,'tm'),H=val(root,'th'),D=val(root,'td'),Mm=val(root,'tm');
  const X=-2.5,O=[X,0,0],S=[X,h,0],K=[X+d,0,0],M=[X+d,0,m];let g=cam.face([[-4,0,-4.6],[4.4,0,-4.6],[4.4,0,4.6],[-4,0,4.6]],C.b,.13,C.b);
  g+=cam.seg([X+d,0,-4.6],[X+d,0,4.6],C.c,4)+cam.text([X+d,0,-4.6],'a',C.c,6,-6);
  if(Mm)g+=cam.seg(O,K,C.mu,1.5,true)+cam.seg(S,K,C.mu,1.5,true);
  g+=cam.face([S,O,M],C.a,.12)+cam.seg(O,S,C.ac,3.5)+cam.seg(O,M,C.d,3.5)+cam.seg(S,M,C.a,3.5)+cam.right(O,S,M,.5);
  if(!Mm&&Math.abs(m)<.02)g+=cam.right(M,O,[X+d,0,4],.55)+cam.right(M,S,[X+d,0,-4],.55);
  g+=cam.dot(S,C.lt)+cam.dot(O,C.lt)+cam.dot(M,C.lt,5)+cam.text(S,'S',C.lt,-11,0)+cam.text(O,'O',C.lt,-11,10)+cam.text(M,'M',C.lt,13,13);
  $(root,'tpg').innerHTML=g;
  const om=D*D+Mm*Mm,sm=om+H*H,a1=deg(Math.acos(Math.abs(Mm)/Math.sqrt(om))),a2=deg(Math.acos(Math.abs(Mm)/Math.sqrt(sm))),fi=deg(Math.atan(H/Math.sqrt(om)));const dg=x=>Math.abs(x-Math.round(x))<1e-9?`${Math.round(x)}°`:`≈ ${num(Math.round(x*10)/10)}°`;
  put(root,'tpi',`<b style="color:${C.d}">OM</b> = ${rt(om)}, &nbsp; <b style="color:${C.a}">SM</b> = √(${H*H} + ${om}) = ${rt(sm)}<br>Кут між OM і a: <b>${dg(a1)}</b>, між SM і a: <b>${dg(a2)}</b><br>`+
   (Mm?`<span class="mu">SM ще не найкоротша. Посунь M так, щоб зсув став 0.</span>`:`<b style="color:${C.ok}">Обидва кути прямі одночасно.</b> Це і є відстань від S до прямої a.`)+
   `<br><span class="mu">Кут між SM і площиною (∠SMO): ${dg(fi)}</span>`)}
 sliders(root,['th','td','tm'],draw)}};

/* ---------- prism, pyramid and a section parallel to the base ---------- */
const prismpyr={name:'Призма, піраміда і переріз',island:2,desc:'Зміни основу, висоту й положення ножа. Порівняй призму з пірамідою: та сама основа й висота, а об’єм утричі різний.',
mount(root){
 root.innerHTML=`<div class="seg" id="ppk"><button data-k="0">Призма</button><button data-k="1">Піраміда</button></div><div class="seg" id="ppn">${[[3,'Трикутник'],[4,'Квадрат'],[6,'Шестикутник']].map(([n,t])=>`<button data-n="${n}">${t}</button>`).join('')}</div>
  <svg class="lab-svg drag" viewBox="0 0 300 240"><g id="ppg"></g></svg>${slider('pa','сторона основи a',1,6,1,6)}${slider('ph','висота h',1,8,1,4)}${slider('pk','переріз: частка висоти від вершини k',.25,1,.25,.5)}<div class="lab-f" id="ppf"></div><div class="lab-info" id="ppi"></div>`;
 let py=1,n=4;const svg=root.querySelector('svg'),cam=cam3(svg,()=>draw(),{sc:16.5,yaw:-.42,pitch:.34,cy:126});
 const R={3:1/Math.sqrt(3),4:Math.SQRT1_2,6:1};
 /* base area = q·a² (square) or q·a²·√3; inradius² = w·a² */
 const q={3:1/4,4:1,6:3/2},w={3:1/12,4:1/4,6:3/4};
 const is=x=>Math.abs(x*100-Math.round(x*100))<1e-7;
 const ar=(k,s)=>{/* k or k√3 */const t=s?'√3':'',c=is(k)?(k===1&&s?'':num(k)):null,v=k*(s?Math.sqrt(3):1);return c!==null?`${c}${t}`+(s?` ≈ ${num(v)}`:''):`≈ ${num(v)}`};
 const eq=t=>t[0]==='≈'?t:'= '+t;
 function draw(){const a=sv(root,'pa'),h=sv(root,'ph'),k=sv(root,'pk'),A=val(root,'pa'),H=val(root,'ph'),Kx=val(root,'pk'),s=n!==4;
  const ring=(r,y)=>[...Array(n).keys()].map(i=>{const t=(i+.5)/n*2*Math.PI+Math.PI/2;return [r*Math.cos(t),y,r*Math.sin(t)]}),y0=-h/2,y1=h/2,I=[...Array(n).keys()],B=ring(a*R[n],y0);let g='';
  if(py)g+=cam.solid([...B,[0,y1,0]],[I,...I.map(i=>[i,(i+1)%n,n])],C.a,.14);else g+=cam.solid([...B,...ring(a*R[n],y1)],[I,I.map(i=>i+n),...I.map(i=>[i,(i+1)%n,(i+1)%n+n,i+n])],C.b,.14);
  if(k<.99)g+=cam.face(ring(a*R[n]*(py?k:1),y1-h*k),C.d,.5,C.d);
  g+=cam.seg([0,y0,0],[0,y1,0],C.ac,2,true);
  if(py){const M=[0,1,2].map(i=>(B[0][i]+B[n-1][i])/2);g+=cam.seg([0,y0,0],M,C.lt,2)+cam.seg([0,y1,0],M,C.lt,3)+cam.right([0,y0,0],M,[0,y1,0],.45)+cam.text(M,'m',C.lt,12,-10)}
  $(root,'ppg').innerHTML=g;
  const Sb=q[n]*A*A,P=n*A,m2=H*H+w[n]*A*A,m=Math.sqrt(m2),mi=Math.abs(m-Math.round(m))<1e-9,sec=Sb*(py?Kx*Kx:1),V=py?Sb*H/3:Sb*H;
  put(root,'ppf',`V ${py?'= ⅓·S·h':'= S·h'} ${eq(ar(V,s))}`);
  let t=`Основа: S ${eq(ar(Sb,s))}, P = ${P}<br>`;
  if(py){const side=P*m/2;t+=`Апофема <b>m</b> ${mi?'= '+Math.round(m):'≈ '+num(m)}, бічна поверхня ½·P·m ${mi?'= '+num(side):'≈ '+num(side)}<br>`;
   t+=Kx<1?`<span style="color:${C.d}">Переріз</span>: k = ${num(Kx)}, площа k²·S ${eq(ar(sec,s))}. Мала піраміда вгорі — k³ = ${String(Kx**3).replace('.',',')} від об’єму.`:`<span class="mu">k = 1 — це сама основа. Зменш k, щоб відрізати верхівку.</span>`;
   t+=`<br><span class="mu">Призма з тією самою основою й висотою: V ${eq(ar(Sb*H,s))} — утричі більше.</span>`}
  else t+=`Бічна поверхня P·h = ${P*H}<br><span class="mu">У призми кожен переріз, паралельний основі, такий самий, як основа. Тому V = S·h.</span>`;
  put(root,'ppi',t);
  root.querySelectorAll('#ppk button').forEach(b=>b.classList.toggle('on',+b.dataset.k===py));root.querySelectorAll('#ppn button').forEach(b=>b.classList.toggle('on',+b.dataset.n===n))}
 root.querySelector('#ppk').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){py=+b.dataset.k;draw()}});
 root.querySelector('#ppn').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b){n=+b.dataset.n;draw()}});
 sliders(root,['pa','ph','pk'],draw)}};

/* ---------- a point in space ---------- */
const coord3={name:'Точка в просторі',island:2,desc:'Три повзунки — три координати. Подивись, де точка, яка її тінь на підлозі й звідки береться √(x² + y² + z²).',
mount(root){
 const MR=[['','Без дзеркала'],['xy','Площина xy'],['z','Вісь z'],['o','Точка O']];
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 240"><g id="c3g"></g></svg><div class="lab-btns" id="c3b" style="margin:0 0 8px">${MR.map(([k,t])=>`<button data-k="${k}">${t}</button>`).join('')}</div>${slider('cx','x',-4,4,1,2)}${slider('cy','y',-4,4,1,3)}${slider('cz','z',-4,4,1,4)}<div class="lab-info" id="c3i"></div>`;
 let mode='';const svg=root.querySelector('svg'),cam=cam3(svg,()=>draw(),{sc:19,yaw:-.55,pitch:.36,cy:122}),W3=(x,y,z)=>[y,z,x]; /* school axes -> camera world */
 const rt=v=>{const r=Math.sqrt(v);return Number.isInteger(r)?`${r}`:`√${v} ≈ ${num(r)}`},cs=p=>`(${p.map(num).join('; ')})`,par=v=>v<0?`(${num(v)})²`:`${v}²`;
 const img=([x,y,z])=>({xy:[x,y,-z],z:[-x,-y,z],o:[-x,-y,-z]})[mode];
 function draw(){const p=['cx','cy','cz'].map(i=>sv(root,i)),X=['cx','cy','cz'].map(i=>val(root,i)),[x,y,z]=p;let g=cam.face([W3(-4,-4,0),W3(4,-4,0),W3(4,4,0),W3(-4,4,0)],C.b,.12,C.ln);
  [['x',5,0,0],['y',0,5,0],['z',0,0,5]].forEach(([n,a,b,c])=>{g+=cam.seg(W3(-a*.9,-b*.9,-c*.9),W3(a,b,c),C.axis,1.6)+cam.text(W3(a*1.08,b*1.08,c*1.08),n,C.mu,0,4)});
  g+=cam.seg(W3(0,0,0),W3(x,0,0),C.a,4)+cam.seg(W3(x,0,0),W3(x,y,0),C.b,4)+cam.seg(W3(x,y,0),W3(x,y,z),C.ac,4)+cam.seg(W3(0,0,0),W3(x,y,0),C.mu,1.5,true)+cam.seg(W3(0,0,0),W3(x,y,z),C.d,2.5);
  if(mode){const q=img(p);g+=cam.seg(W3(x,y,z),W3(...q),C.c,1.5,true)+cam.dot(W3(...q),C.c,6)+cam.text(W3(...q),'A′',C.c,14,4)}
  g+=cam.dot(W3(x,y,z),C.d,6)+cam.text(W3(x,y,z),'A',C.d,12,-6);$(root,'c3g').innerHTML=g;
  const [a,b,c]=X,s=a*a+b*b;
  put(root,'c3i',`<b style="color:${C.d}">A${cs(X)}</b>: OA = √(${par(a)} + ${par(b)} + ${par(c)}) = ${rt(s+c*c)}<br>До площини xy: |z| = ${Math.abs(c)}, до осі z: √(x² + y²) = ${rt(s)}`+
   (mode?`<br><b style="color:${C.c}">A′${cs(img(X))}</b> — <span class="mu">${{xy:'симетрія відносно площини xy змінює лише знак z',z:'симетрія відносно осі z змінює знаки x і y',o:'симетрія відносно O змінює всі три знаки'}[mode]}</span>`:''));
  root.querySelectorAll('#c3b [data-k]').forEach(b=>{const on=b.dataset.k===mode;b.style.borderColor=on?'var(--ok)':'';b.style.color=on?'var(--ok)':''})}
 root.querySelector('#c3b').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){mode=b.dataset.k;draw()}});
 sliders(root,['cx','cy','cz'],draw)}};

/* ---------- gcd: cut the largest squares off a rectangle ---------- */
const tiles={name:'Плитка без різання',island:0,desc:'Відкладай від прямокутника найбільші квадрати, поки він не скінчиться. Сторона останнього квадрата — НСД.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 190"><g id="tlg"></g></svg>${slider('tla','a',2,48,1,36)}${slider('tlb','b',2,48,1,24)}<div class="lab-btns"><button id="tlm"></button></div><div class="lab-info" id="tli"></div>`;
 let grid=false;const gcd=(a,b)=>b?gcd(b,a%b):a,COL=[C.b,C.a,C.c,C.d,C.ac];
 function draw(){const a=val(root,'tla'),b=val(root,'tlb'),g=gcd(a,b),u=Math.min(270/a,160/b),x0=150-a*u/2,y0=95-b*u/2;let s='';
  const sq=(x,y,z,col,t)=>`<rect x="${(x0+x*u).toFixed(1)}" y="${(y0+y*u).toFixed(1)}" width="${(z*u).toFixed(1)}" height="${(z*u).toFixed(1)}" fill="${col}" fill-opacity=".4" stroke="${C.tx}" stroke-width="1"/>`+(t&&z*u>17?`<text x="${(x0+(x+z/2)*u).toFixed(1)}" y="${(y0+(y+z/2)*u+5).toFixed(1)}" text-anchor="middle" fill="${C.tx}" font-size="13" font-weight="800">${z}</text>`:'');
  if(grid)for(let i=0;i<a/g;i++)for(let j=0;j<b/g;j++)s+=sq(i*g,j*g,g,(i+j)%2?C.a:C.b,true);
  else{let x=0,y=0,w=a,h=b,k=0;while(w>0&&h>0){const z=Math.min(w,h);if(w>=h)while(w>=z){s+=sq(x,y,z,COL[k%5],true);x+=z;w-=z}else while(h>=z){s+=sq(x,y,z,COL[k%5],true);y+=z;h-=z}k++}}
  put(root,'tlg',s+`<rect x="${x0}" y="${y0}" width="${a*u}" height="${b*u}" fill="none" stroke="${C.tx}" stroke-width="2.5"/>`);
  put(root,'tlm',grid?'Показати ділення з остачею':'Викласти однаковою плиткою');
  const st=[];let p=Math.max(a,b),q=Math.min(a,b);while(q){st.push(`${p} = ${q} · ${Math.floor(p/q)}${p%q?' + '+p%q:''}`);[p,q]=[q,p%q]}
  put(root,'tli',(grid?`Однакові квадрати ${g} × ${g}: ${a/g} на ${b/g}.`:st.join('<br>'))+`<br>НСД(${a}; ${b}) = <b style="color:${C.ok}">${g}</b>${g===1?' — числа взаємно прості':''}, НСК = ${a} · ${b} : ${g} = <b style="color:${C.a}">${a*b/g}</b>`)}
 root.querySelector('#tlm').onclick=()=>{grid=!grid;draw()};
 sliders(root,['tla','tlb'],draw)}};

/* ---------- division with remainder and divisibility tests ---------- */
const remain={name:'Ряди й остача',island:0,desc:'Розклади кульки рядами. Що не вмістилося в повний ряд — остача.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 190"><g id="rmg"></g></svg>${slider('rma','Кульок',1,99,1,47)}${slider('rmb','У ряду',2,10,1,6)}<div class="lab-info" id="rmi"></div>`;
 function draw(){const a=val(root,'rma'),b=val(root,'rmb'),q=Math.floor(a/b),r=a%b,rows=Math.ceil(a/b);let s='';
  /* long piles go into several columns of rows */
  const per=rows>30?17:rows>20?15:rows>10?10:rows,cols=Math.ceil(rows/per),d=Math.min(18,176/per,276/(cols*b+(cols-1)*.8)),x0=150-(cols*b+(cols-1)*.8)*d/2,y0=95-per*d/2;
  for(let i=0;i<a;i++){const row=Math.floor(i/b),c=Math.floor(row/per);s+=`<circle cx="${(x0+(c*(b+.8)+i%b+.5)*d).toFixed(1)}" cy="${(y0+(row%per+.5)*d).toFixed(1)}" r="${(d*.41).toFixed(1)}" fill="${row<q?C.b:C.ac}" fill-opacity=".85"/>`}
  put(root,'rmg',s);const ds=String(a).split('').map(Number),sum=ds.reduce((x,y)=>x+y,0);
  const why=b===3||b===9?`Сума цифр: ${ds.join(' + ')}${ds.length>1?' = '+sum:''} — на ${b} ${sum%b?'не ділиться':'ділиться'}.`:b===2||b===5||b===10?`Остання цифра ${ds[ds.length-1]} — на ${b} ${r?'не ділиться':'ділиться'}.`:'';
  put(root,'rmi',`${a} = ${b} · ${q} + <b style="color:${r?C.ac:C.ok}">${r}</b> &nbsp;<span class="mu">повних рядів ${q}, остача ${r}</span><br>${r?`Остача менша за ${b}, тож ще один ряд не зібрати.`:`<b style="color:${C.ok}">${a} ділиться на ${b}</b> без остачі.`}${why?`<br><span class="mu">${why}</span>`:''}`)}
 sliders(root,['rma','rmb'],draw)}};

/* ---------- arrangements vs combinations ---------- */
const choose={name:'Обрати k з n',island:3,desc:'Усі варіанти перед очима. Увімкни й вимкни порядок — побачиш, чому ділимо на k!.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 200"><g id="chg"></g></svg>${slider('chn','n',2,6,1,4)}${slider('chk','k',1,4,1,2)}<div class="lab-btns"><button data-o="1">Порядок важливий</button><button data-o="0">Порядок неважливий</button></div><div class="lab-info" id="chi"></div>`;
 let ord=true;const L='АБВГДЕ',COL=[C.a,C.b,C.c,C.d,C.ac,C.lt];
 const perms=(a,k)=>k?a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i),k-1).map(p=>[x,...p])):[[]];
 function draw(){const n=val(root,'chn'),k=val(root,'chk');
  if(k>n){put(root,'chg',`<text x="150" y="105" text-anchor="middle" fill="${C.mu}" font-size="15" font-weight="800">З ${n} не обрати ${k}</text>`);put(root,'chi','Обрати можна щонайбільше всі n предметів: зменш k або збільш n.');return}
  const all=perms([...Array(n).keys()],k),key=p=>[...p].sort().join(''),keys=[...new Set(all.map(key))];
  /* with order: arrangements of one set stand next to each other and share a colour */
  const list=ord?keys.flatMap((q,i)=>all.filter(p=>key(p)===q).map(p=>[p,i])):keys.map((q,i)=>[q.split('').map(Number),i]);
  let best=null;for(let c=1;c<=list.length;c++){const r=Math.ceil(list.length/c),w=284/c,h=188/r,f=Math.min(26,h*.72,w/(k*.78+.5));if(!best||f>best.f)best={c,r,f}}
  const {c,r,f}=best,w=Math.min(284/c,f*(k*.78+1)),h=Math.min(188/r,f*1.7);let s='';
  list.forEach(([p,i],m)=>{const x=150+(m%c-(c-1)/2)*w,y=100+(Math.floor(m/c)-(r-1)/2)*h;s+=`<text x="${x.toFixed(1)}" y="${(y+f*.35).toFixed(1)}" text-anchor="middle" font-size="${f.toFixed(1)}" font-weight="800" fill="${COL[i%6]}">${p.map(t=>L[t]).join('')}</text>`});
  put(root,'chg',s);const pr=Array.from({length:k},(_,i)=>n-i).join(' · '),kf=Array.from({length:k},(_,i)=>k-i).reduce((x,y)=>x*y,1);
  put(root,'chi',ord?`Розміщень: ${pr}${k>1?' = ':' '}<b style="color:${C.a}">${k>1?all.length:''}</b>${k===n&&k>1?` — це ${n}!, усі перестановки`:''}<br><span class="mu">${kf>1?`Поруч і одним кольором — той самий набір у різному порядку, по ${kf}.`:'Один предмет — порядку ще немає.'}</span>`
   :`Комбінацій: ${all.length} : ${kf} = <b style="color:${C.ok}">${keys.length}</b><br><span class="mu">${kf>1?`З порядком кожен набір траплявся ${kf} ${kf<5?'рази':'разів'}, тому ділимо на ${k}! = ${kf}.`:'Один предмет — порядку немає, ділити нічого.'}</span>`);
  root.querySelectorAll('[data-o]').forEach(b=>{const on=(b.dataset.o==='1')===ord;b.style.borderColor=on?'var(--ok)':'';b.style.color=on?'var(--ok)':''})}
 root.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{ord=b.dataset.o==='1';draw()});
 sliders(root,['chn','chk'],draw)}};

/* ---------- bar chart <-> pie chart ---------- */
const chart={name:'Стовпчики й круг',island:3,desc:'Ті самі числа — двома способами. Зміни одне й подивись, як перерозподіляються сектори.',
mount(root){
 const ids=['ct1','ct2','ct3','ct4'],COL=[C.b,C.a,C.c,C.d];
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 150"><g id="ctg"></g></svg>${ids.map((id,i)=>slider(id,`<i class="dot" style="background:${COL[i]}"></i>Група ${i+1}`,0,10,1,[5,8,3,4][i])).join('')}<div class="lab-info" id="cti"></div>`;
 function draw(){const v=ids.map(i=>val(root,i)),w=ids.map(i=>sv(root,i)),S=v.reduce((a,b)=>a+b,0),Q=w.reduce((a,b)=>a+b,0);let g='';
  for(let k=0;k<=10;k+=2)g+=`<line x1="22" y1="${135-k*12}" x2="140" y2="${135-k*12}" stroke="${C.ln}"/><text x="17" y="${139-k*12}" text-anchor="end" font-size="10" fill="${C.mu}">${k}</text>`;
  w.forEach((x,i)=>g+=`<rect x="${28+i*28}" y="${135-x*12}" width="21" height="${x*12}" rx="3" fill="${COL[i]}" fill-opacity=".8"/>`);
  const cx=222,cy=75,r=62;let a=-Math.PI/2;
  if(Q>1e-6)w.forEach((x,i)=>{if(x<1e-6)return;const f=x/Q;if(f>.9999){g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${COL[i]}" fill-opacity=".8"/>`;return}const b=a+f*2*Math.PI;g+=`<path d="M${cx} ${cy}L${cx+r*Math.cos(a)} ${cy+r*Math.sin(a)}A${r} ${r} 0 ${f>.5?1:0} 1 ${cx+r*Math.cos(b)} ${cy+r*Math.sin(b)}Z" fill="${COL[i]}" fill-opacity=".8" stroke="#0f2f3c" stroke-width="2"/>`;a=b});
  else g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.mu}" stroke-dasharray="5 4"/>`;
  put(root,'ctg',g);const ap=(x,d)=>(Math.abs(x*100-Math.round(x*100))<1e-9?'= ':'≈ ')+num(x)+d;
  put(root,'cti',S?`Усього ${S}. `+v.map((x,i)=>`<br><span style="color:${COL[i]}">${x} : ${S}</span> ${ap(x/S*100,'%')}, кут ${ap(x/S*360,'°')}`).join('')+`<br>Розмах: ${Math.max(...v)} − ${Math.min(...v)} = <b>${Math.max(...v)-Math.min(...v)}</b>, середнє ${ap(S/4,'')}`:'Усі групи порожні — ділити нічого.')}
 sliders(root,ids,draw)}};

/* ---------- how many roots: y = a against a fixed graph ---------- */
const param={name:'Рухома пряма',island:0,desc:'Рухай пряму y = a вгору й униз. Спільні точки з графіком — це корені рівняння f(x) = a.',
mount(root){
 /* roots(a) is exact: list of [value, label] */
 const rt=(m,v)=>{const r=Math.sqrt(v);return Math.abs(r-Math.round(r))<1e-9?null:`√${num(v)}`};
 const pm=(c,v)=>{if(v<0)return [];if(v===0)return [[c,num(c)]];const r=Math.sqrt(v),t=rt(c,v);return [[c-r,t?(c?num(c)+' − ':'−')+t:num(c-r)],[c+r,t?(c?num(c)+' + ':'')+t:num(c+r)]]};
 const FS=[{n:'x² − 4x + 1',f:x=>x*x-4*x+1,r:a=>pm(2,a+3),c:2},{n:'|x|',f:x=>Math.abs(x),r:a=>a<0?[]:a===0?[[0,'0']]:[[-a,num(-a)],[a,num(a)]],c:0},{n:'|x² − 4|',f:x=>Math.abs(x*x-4),r:a=>a<0?[]:a===0?pm(0,4):[...pm(0,4+a),...pm(0,4-a)],c:0}];
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="pmg"></g></svg><div class="lab-btns">${FS.map((q,i)=>`<button data-f="${i}">${q.n}</button>`).join('')}</div>${slider('pma','a',-4,6,0.5,2)}<div class="lab-info" id="pmi"></div>`;
 let fi=0;const u=22,oy=145;
 const A=animOf(root,draw);A.jump('ox',106);
 function draw(){const q=FS[fi],a=val(root,'pma'),as=sv(root,'pma');A.to('ox',150-q.c*u);const ox=A.v('ox'),X=x=>ox+x*u,Y=y=>oy-y*u;
  const R=q.r(a).sort((p,s)=>p[0]-s[0]),cs=q.r(Math.abs(as-a)<1e-6?a:as);
  let g=plane(300,240,u,ox,oy)+`<path d="${curve(q.f,X,Y,-8,10)}" fill="none" stroke="${C.b}" stroke-width="3"/><line x1="0" y1="${Y(as)}" x2="300" y2="${Y(as)}" stroke="${C.a}" stroke-width="2.5"/><text x="292" y="${Y(as)-6}" text-anchor="end" fill="${C.a}" font-size="13" font-weight="800">y = a</text>`;
  cs.forEach(([x])=>g+=`<circle cx="${X(x)}" cy="${Y(as)}" r="5.5" fill="${C.ok}"/>`);
  put(root,'pmg',g);const n=R.length;
  put(root,'pmi',`${q.n} = ${num(a)}: &nbsp;<b style="color:${n?C.ok:C.ac}">${['коренів немає','один корінь','два корені','три корені','чотири корені'][n]}</b>${n?`<br>x = ${R.map(r=>r[1]).join('; &nbsp;')}`:''}`);
  root.querySelectorAll('[data-f]').forEach(b=>{const on=+b.dataset.f===fi;b.style.borderColor=on?'var(--ok)':'';b.style.color=on?'var(--ok)':''})}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){fi=+b.dataset.f;draw()}});
 sliders(root,['pma'],draw)}};

/* ---------- sin(α + β) cut into two heights ---------- */
const addang={name:'Синус суми',island:1,desc:'Висота точки P — це sin(α + β). Вона складається з двох частин: зеленої й фіолетової.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 220"><g id="aag"></g></svg>${slider('aaa','α',5,60,5,30)}${slider('aab','β',5,60,5,35)}<div class="lab-info" id="aai"></div>`;
 const D=Math.PI/180,f3=x=>{const v=Math.round(x*1000)/1000;return (Math.abs(v)<5e-4?0:v).toString().replace('.',',').replace('-','−')};
 function draw(){const a=sv(root,'aaa')*D,b=sv(root,'aab')*D,L=175,ox=105,oy=200,p=(x,y)=>[+(ox+x*L).toFixed(1),+(oy-y*L).toFixed(1)];
  const O=p(0,0),Q=p(Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a)),P=p(Math.cos(a+b),Math.sin(a+b)),G=[Q[0],oy],H=[P[0],Q[1]],F=[P[0],oy];
  const ln=(s,t,c,w,d)=>`<line x1="${s[0]}" y1="${s[1]}" x2="${t[0]}" y2="${t[1]}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${d?' stroke-dasharray="4 4"':''}/>`,pg=(q,c)=>`<polygon points="${q.map(t=>t.join()).join(' ')}" fill="${c}" fill-opacity=".2" stroke="${c}" stroke-width="2"/>`,t=(x,y,s,c)=>`<text x="${x}" y="${y}" fill="${c}" font-size="14" font-weight="800" text-anchor="middle">${s}</text>`;
  const m=(r,an)=>[ox+r*Math.cos(an),oy-r*Math.sin(an)+5];
  put(root,'aag',ln([10,oy],[292,oy],C.axis,1.5)+pg([O,G,Q],C.b)+pg([O,Q,P],C.a)+ln(H,Q,C.mu,1.5,1)+ln(G,Q,C.ok,3)+ln(F,H,C.ok,5)+ln(H,P,C.c,5)+t(...m(40,a/2),'α',C.b)+t(...m(40,a+b/2),'β',C.a)+t(P[0]-12,P[1]+2,'P',C.tx));
  const A0=val(root,'aaa'),B0=val(root,'aab'),x=A0*D,y=B0*D,s1=Math.sin(x)*Math.cos(y),s2=Math.cos(x)*Math.sin(y),c1=Math.cos(x)*Math.cos(y),c2=Math.sin(x)*Math.sin(y);
  put(root,'aai',`<span style="color:${C.ok}">sin α cos β ≈ ${f3(s1)}</span>, <span style="color:${C.c}">cos α sin β ≈ ${f3(s2)}</span><br>sin(α + β) = sin ${A0+B0}° ≈ <b>${f3(Math.sin(x+y))}</b><br>cos(α + β) = cos α cos β − sin α sin β ≈ <b>${f3(Math.cos(x+y))}</b><br><span class="mu">А sin α + sin β ≈ ${f3(Math.sin(x)+Math.sin(y))} — це інше число.</span>`)}
 sliders(root,['aaa','aab'],draw)}};

/* ---------- line through two points ---------- */
const twopts={name:'Пряма через дві точки',island:2,desc:'Тягни точки A і B. Нахил — підйом поділити на крок, а b видно на осі Oy.',
mount(root){
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 240"><g id="t2g"></g></svg><div class="lab-info" id="t2i"></div>`;
 const svg=root.querySelector('svg'),u=20,ox=140,oy=120,X=x=>ox+x*u,Y=y=>oy-y*u,P={A:{x:-1,y:-1},B:{x:2,y:5}};
 const A=animOf(root,draw);for(const k in P){A.jump(k+'x',P[k].x);A.jump(k+'y',P[k].y)}
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),frac=(a,b)=>{if(b<0){a=-a;b=-b}const g=gcd(a,b)||1;a/=g;b/=g;return b===1?num(a):`${a<0?'−':''}${Math.abs(a)}/${b}`},sg=v=>v<0?`(${num(v)})`:num(v);
 function draw(){const a=[A.v('Ax'),A.v('Ay')],b=[A.v('Bx'),A.v('By')],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=[(b[0]-a[0])/d*30,(b[1]-a[1])/d*30];let g=plane(300,240,u,ox,oy);
  g+=`<line x1="${X(a[0]-e[0])}" y1="${Y(a[1]-e[1])}" x2="${X(a[0]+e[0])}" y2="${Y(a[1]+e[1])}" stroke="${C.a}" stroke-width="3"/><path d="M${X(a[0])} ${Y(a[1])}H${X(b[0])}V${Y(b[1])}" fill="none" stroke="${C.lt}" stroke-width="2" stroke-dasharray="4 4"/>`;
  [['A',a,C.b],['B',b,C.d]].forEach(([n,p,c])=>g+=`<circle data-h="${n}" cx="${X(p[0])}" cy="${Y(p[1])}" r="20" fill="transparent"/><circle data-h="${n}" cx="${X(p[0])}" cy="${Y(p[1])}" r="8" fill="${c}"/><text x="${X(p[0])+12}" y="${Y(p[1])-10}" fill="${c}" font-size="15" font-weight="800">${n}</text>`);
  $(root,'t2g').innerHTML=g;const p=P.A,q=P.B,dx=q.x-p.x,dy=q.y-p.y;
  const head=`A(${num(p.x)}; ${num(p.y)}), B(${num(q.x)}; ${num(q.y)})<br>`;
  if(!dx){put(root,'t2i',head+`x однаковий — пряма вертикальна: <b style="color:${C.a}">x = ${num(p.x)}</b>. Нахилу в неї немає.`);return}
  const bn=p.y*dx-dy*p.x,k=frac(dy,dx),kx=dy===0?'':k==='1'?'x':k==='−1'?'−x':k.includes('/')?`${k} · x`:k+'x',bs=frac(bn,dx),eqn=dy===0?num(p.y):kx+(bn===0?'':bs[0]==='−'?' − '+bs.slice(1):' + '+bs);
  put(root,'t2i',head+`k = (${num(q.y)} − ${sg(p.y)}) : (${num(q.x)} − ${sg(p.x)}) = ${num(dy)} : ${sg(dx)} = <b>${k}</b><br>b = ${num(p.y)} − ${k.includes('/')||k[0]==='−'?`(${k})`:k} · ${sg(p.x)} = <b>${bs}</b><br><b style="color:${C.a}">y = ${eqn}</b>`)}
 drag(svg,(n,pt)=>{const x=clamp(Math.round((pt.x-ox)/u),-6,7),y=clamp(Math.round((oy-pt.y)/u),-5,5),o=P[n==='A'?'B':'A'];if(o.x===x&&o.y===y)return;P[n]={x,y};A.to(n+'x',x,{tau:60});A.to(n+'y',y,{tau:60});draw()});
 draw()}};

/* ---------- small helpers for the labs below ---------- */
const onB='border-color:var(--ok);color:var(--ok)';
const btns=(attr,items,cur)=>items.map(([v,t])=>`<button data-${attr}="${v}" aria-pressed="${v===cur}" style="${v===cur?onB:''}">${t}</button>`).join('');
const cT=(c,t)=>`<b style="color:${c}">${t}</b>`;
const esc=s=>s.replace('<','&lt;').replace('>','&gt;');
/* interval from ends: iv(a, b, a included, b included) */
const ivl=(a,b,l,r)=>(isFinite(a)?(l?'[':'(')+num(a):'(−∞')+'; '+(isFinite(b)?num(b)+(r?']':')'):'+∞)');
const lineAx=(y,l,r)=>`<line x1="${l}" y1="${y}" x2="${r-6}" y2="${y}" stroke="${C.mu}" stroke-width="2"/><path d="M${r-8} ${y-5}L${r} ${y}L${r-8} ${y+5}Z" fill="${C.mu}"/>`;
const pin=(x,y,inc,col,lab)=>`<circle cx="${x.toFixed(1)}" cy="${y}" r="6.5" fill="${inc?col:'#0e2833'}" stroke="${col}" stroke-width="2.5"/>`+(lab===undefined?'':`<text x="${x.toFixed(1)}" y="${y+24}" text-anchor="middle" fill="${col}" font-size="14" font-weight="800">${lab}</text>`);

/* ---------- two conditions at once ---------- */
const overlap={name:'Дві умови — одна відповідь',island:0,desc:'Рухай межі й міняй знаки. Система бере лише те, що накрили обидві дужечки.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 160"><g id="vlg"></g></svg><div class="lab-f" id="vlf"></div>
  <div class="sm mu" style="margin-top:10px">Перша умова:</div><div class="lab-btns" id="vl0"></div>${slider('vla','межа a',-6,6,1,-2)}
  <div class="sm mu" style="margin-top:10px">Друга умова:</div><div class="lab-btns" id="vl1"></div>${slider('vlb','межа b',-6,6,1,3)}<div class="lab-info" id="vli"></div>`;
 const S=['>','≤'],L=12,R=292,y0=122,X=x=>150+x*20,cols=[C.c,C.a];
 const up=s=>s==='>'||s==='≥',inc=s=>s==='≥'||s==='≤';
 function draw(){const v=[val(root,'vla'),val(root,'vlb')],w=[sv(root,'vla'),sv(root,'vlb')];
  const ray=(s,x)=>up(s)?[x,Infinity]:[-Infinity,x],E=[ray(S[0],v[0]),ray(S[1],v[1])],G=[ray(S[0],w[0]),ray(S[1],w[1])];
  const a=Math.max(E[0][0],E[1][0]),b=Math.min(E[0][1],E[1][1]),holds=x=>[0,1].every(i=>S[i]==='>'?x>v[i]:S[i]==='≥'?x>=v[i]:S[i]==='<'?x<v[i]:x<=v[i]);
  const one=a===b&&holds(a),none=a>b||(a===b&&!one),ga=Math.max(G[0][0],G[1][0]),gb=Math.min(G[0][1],G[1][1]);let g='';
  if(gb>ga&&!none){const p=isFinite(ga)?X(ga):L,q=isFinite(gb)?X(gb):R-6;g+=`<rect x="${p.toFixed(1)}" y="${y0-32}" width="${(q-p).toFixed(1)}" height="32" fill="${C.ok}" opacity=".26"/>`}
  g+=lineAx(y0,8,298);for(let x=-6;x<=6;x++)g+=`<line x1="${X(x)}" y1="${y0-3}" x2="${X(x)}" y2="${y0+3}" stroke="${C.mu}"/>`;
  if(gb>ga&&!none){const p=isFinite(ga)?X(ga):L,q=isFinite(gb)?X(gb):R-6;g+=`<line x1="${p.toFixed(1)}" y1="${y0}" x2="${q.toFixed(1)}" y2="${y0}" stroke="${C.ok}" stroke-width="7"/>`}
  [0,1].forEach(i=>{const H=38+i*30,r=up(S[i]),d=DRAW.arch(r?X(w[i]):null,r?null:X(w[i]),y0,H,L,R);
   g+=`<path d="${d}" fill="none" stroke="${cols[i]}" stroke-width="10" opacity=".14"/><path d="${d}" fill="none" stroke="${cols[i]}" stroke-width="3.5" stroke-linecap="round"/><text x="${r?298:4}" y="${y0-H-8}" text-anchor="${r?'end':'start'}" fill="${cols[i]}" font-size="13" font-weight="800">x ${esc(S[i])} ${num(v[i])}</text>`});
  const same=v[0]===v[1];[0,1].forEach(i=>g+=pin(X(w[i]),y0,inc(S[i]),cols[i],same&&i?undefined:num(v[i])));if(one)g+=pin(X(w[0]),y0,1,C.ok);
  put(root,'vlg',g);[0,1].forEach(i=>put(root,'vl'+i,['>','≥','<','≤'].map(s=>`<button data-i="${i}" data-s="${s}" aria-pressed="${s===S[i]}" style="min-width:46px;${s===S[i]?onB:''}">${esc(s)}</button>`).join('')));
  const la=(isFinite(a)&&holds(a)),lb=(isFinite(b)&&holds(b)),ans=none?'розв’язків немає':one?`x = ${num(a)}`:ivl(a,b,la,lb);
  put(root,'vlf',ans);
  const dir=up(S[0])===up(S[1]);
  put(root,'vli',none?(a===b?`Дужечки зустрілися в точці ${num(a)}, але вона не підходить до обох умов одразу. Спільного немає.`:'Дужечки розійшлися в різні боки: жодне число не потрапляє під обидві. Це теж відповідь.')
   :one?`Спільна лише одна точка: ${num(a)}. Обидва знаки нестрогі, тому вона входить.`
   :dir?(same?`Межа одна на двох. ${inc(S[0])===inc(S[1])?'Умови однакові.':`Строгий знак суворіший, тож ${num(a===-Infinity?b:a)} не входить.`}`:`Обидві дужечки в один бік. Спільну частину задає <b>суворіша</b> межа: ${num(isFinite(a)?a:b)}.`)
   :`Дужечки назустріч: спільне — між ${num(a)} і ${num(b)}. ${la&&lb?'Обидва кінці входять.':la||lb?`Входить лише ${num(la?a:b)}.`:'Кінці не входять.'}`)}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;S[+b.dataset.i]=b.dataset.s;draw()});
 sliders(root,['vla','vlb'],draw)}};

/* ---------- modulus as a distance ---------- */
const absdist={name:'Модуль — це відстань',island:0,desc:'|x − a| — відстань від x до точки a. Рухай центр і відстань, міняй знак і дивись, хто підходить.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 140"><g id="mdg"></g></svg><div class="lab-f" id="mdf"></div><div class="lab-btns" id="mds"></div>${slider('mda','центр a',-4,4,1,1)}${slider('mdb','відстань b',0,5,1,3)}<div class="lab-info" id="mdi"></div>`;
 let sg='<';const y=92,X=x=>150+x*14.6;
 function draw(){const a=val(root,'mda'),b=val(root,'mdb'),as=sv(root,'mda'),bs=sv(root,'mdb'),l=a-b,r=a+b,ls=X(as-bs),rs=X(as+bs),inc=sg==='='||sg==='≤'||sg==='≥',out=sg==='>'||sg==='≥';let g=lineAx(y,4,298);
  for(let x=-9;x<=9;x++)g+=`<line x1="${X(x)}" y1="${y-3}" x2="${X(x)}" y2="${y+3}" stroke="${C.mu}"/>`;
  const thick=(p,q)=>`<line x1="${p.toFixed(1)}" y1="${y}" x2="${q.toFixed(1)}" y2="${y}" stroke="${C.ok}" stroke-width="7"/>`;
  if(out)g+=thick(6,ls)+thick(rs,288);else if(sg!=='='&&rs-ls>1)g+=thick(ls,rs);
  if(bs>.05)[[X(as),rs],[X(as),ls]].forEach(([p,q])=>g+=`<path d="M${p.toFixed(1)} ${y-8}Q${((p+q)/2).toFixed(1)} ${y-8-Math.min(56,Math.abs(q-p)*.9)} ${q.toFixed(1)} ${y-8}" fill="none" stroke="${C.a}" stroke-width="2.5"/>${b?`<text x="${((p+q)/2).toFixed(1)}" y="${(y-15-Math.min(28,Math.abs(q-p)*.45)).toFixed(1)}" text-anchor="middle" fill="${C.a}" font-size="14" font-weight="800">${num(b)}</text>`:''}`);
  if(b)g+=pin(ls,y,inc,C.ok,num(l))+pin(rs,y,inc,C.ok,num(r));
  g+=b?`<circle cx="${X(as).toFixed(1)}" cy="${y}" r="5" fill="${C.b}"/><text x="${X(as).toFixed(1)}" y="${y+24}" text-anchor="middle" fill="${C.b}" font-size="14" font-weight="800">${num(a)}</text>`:pin(X(as),y,inc,sg==='<'?C.mu:C.ok,num(a));
  put(root,'mdg',g);
  const m=a===0?'|x|':a>0?`|x − ${a}|`:`|x + ${-a}|`;put(root,'mdf',`${m} ${esc(sg)} ${num(b)}`);
  put(root,'mds',['=','<','≤','>','≥'].map(s=>`<button data-s="${s}" aria-pressed="${s===sg}" style="min-width:46px;${s===sg?onB:''}">${esc(s)}</button>`).join(''));
  const A=(t)=>`<br>Відповідь: ${cT(C.ok,t)}`,ctr=a<0?`${m} — це |x − (${num(a)})|, тож центр у точці ${cT(C.b,num(a))}. `:`Центр — точка ${cT(C.b,num(a))}. `;
  put(root,'mdi',ctr+(b===0?{'=':`На відстані 0 — лише сам центр.${A('x = '+num(a))}`,'<':`Ближче, ніж на 0, не буває нікого.${A('розв’язків немає')}`,'≤':`Відстань не буває меншою за 0, а рівна нулю — лише в центрі.${A('x = '+num(a))}`,'>':`Далі, ніж на 0, — усі, крім самого центра.${A(`x ≠ ${num(a)}`)}`,'≥':`Відстань завжди ≥ 0.${A('будь-яке x')}`}[sg]
   :{'=':`Хто стоїть <b>рівно</b> на відстані ${b}? Двоє: ${num(a)} − ${b} і ${num(a)} + ${b}.${A(`x = ${num(l)} або x = ${num(r)}`)}`,'<':`Хто <b>ближче</b>, ніж на ${b}? Усі між двома точками.${A(ivl(l,r))}`,'≤':`Не далі ніж ${b}: усі між точками й вони самі.${A(ivl(l,r,1,1))}`,'>':`Хто <b>далі</b>, ніж на ${b}? Два промені зовні.${A(`(−∞; ${num(l)}) ∪ (${num(r)}; +∞)`)}`,'≥':`На ${b} або далі: два промені разом із кінцями.${A(`(−∞; ${num(l)}] ∪ [${num(r)}; +∞)`)}`}[sg]))}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;sg=b.dataset.s;draw()});
 sliders(root,['mda','mdb'],draw)}};

/* ---------- the snake of f′ above the graph of f ---------- */
/* f′ = k(x − p)(x − q); the graph of f is drawn by the exact antiderivative */
const dsnake={name:'Змійка веде графік',island:1,desc:'Угорі — змійка похідної, внизу — сама функція. Рухай корені f′ і йди вздовж графіка: змійка каже, куди він поверне.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 250"><g id="dsg"></g></svg><div class="lab-f" id="dsf"></div>${slider('dsx','іди вздовж x',-4,4,0.5,-3)}${slider('dsp','перший корінь f′',-3,0,1,-2)}${slider('dsq','другий корінь f′',0,3,1,2)}<div class="lab-btns" id="dsb"></div><div class="lab-info" id="dsi"></div>`;
 let k=1;const X=x=>150+x*34,y0=48,A=animOf(root,draw);A.jump('k',1);
 const F=(x,p,q)=>x**3/3-(p+q)*x*x/2+p*q*x;
 function draw(){const x=val(root,'dsx'),p=val(root,'dsp'),q=val(root,'dsq'),xs=sv(root,'dsx'),ps=sv(root,'dsp'),qs=sv(root,'dsq'),K=A.v('k'),dbl=qs-ps<.02;
  const amp=dbl?[K,K]:[K,-K,K],zs=dbl?[X(ps)]:[X(ps),X(qs)],sn=DRAW.snake(zs,amp,y0,32,8,292);let g='';
  g+=`<line x1="4" y1="${y0}" x2="296" y2="${y0}" stroke="${C.mu}" stroke-width="2"/>`;
  sn.forEach((s,i)=>{const col=amp[i]>0?C.ok:C.ac;g+=`<path d="${DRAW.path(s)}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
   const m=((i?zs[i-1]:8)+(i<zs.length?zs[i]:292))/2;if((i<zs.length?zs[i]:292)-(i?zs[i-1]:8)>26)g+=`<text x="${m.toFixed(1)}" y="${y0-amp[i]*13+6}" text-anchor="middle" fill="${col}" font-size="18" font-weight="800">${amp[i]>0?'+':'−'}</text>`});
  g+=`<text x="6" y="14" fill="${C.mu}" font-size="12" font-weight="800">f′</text><text x="6" y="106" fill="${C.mu}" font-size="12" font-weight="800">f</text>`;
  /* graph of f, scaled so that both turning points fit the window */
  const mid=(F(ps,ps,qs)+F(qs,ps,qs))/2,sc=52/(Math.abs(F(ps,ps,qs)-F(qs,ps,qs))/2+3.4),Y=v=>170-(v-mid)*sc*K;
  let run='',prev=0,out='';const flush=()=>{if(run)out+=`<path d="${run}" fill="none" stroke="${prev>0?C.ok:C.ac}" stroke-width="3.5" stroke-linecap="round"/>`;run=''};
  for(let t=-4.4;t<=4.4001;t+=.05){const s=Math.sign(K*(t-ps)*(t-qs))||prev||1,yy=Math.max(80,Math.min(260,Y(F(t,ps,qs))));if(s!==prev&&run){run+=`L${X(t).toFixed(1)} ${yy.toFixed(1)}`;flush()}prev=s;run+=(run?'L':'M')+X(t).toFixed(1)+' '+yy.toFixed(1)}flush();
  g+=`<svg x="0" y="96" width="300" height="154" viewBox="0 96 300 154">${out}</svg>`;
  zs.forEach((z,i)=>{const v=i?qs:ps;g+=`<line x1="${z.toFixed(1)}" y1="${y0}" x2="${z.toFixed(1)}" y2="${Y(F(v,ps,qs)).toFixed(1)}" stroke="${C.lt}" stroke-dasharray="4 4" opacity=".6"/><circle cx="${z.toFixed(1)}" cy="${y0}" r="6" fill="${C.lt}"/><circle cx="${z.toFixed(1)}" cy="${Y(F(v,ps,qs)).toFixed(1)}" r="5" fill="${C.lt}"/><text x="${(z+(amp[i]>0?-9:9)).toFixed(1)}" y="${y0+(dbl&&K<0?-12:19)}" text-anchor="${amp[i]>0?'end':'start'}" fill="${C.lt}" font-size="13" font-weight="800">${num(i?q:p)}</text>`});
  /* walker with its tangent */
  const yw=Y(F(xs,ps,qs)),sl=-K*(xs-ps)*(xs-qs)*sc/34,L=24/Math.sqrt(1+sl*sl);
  if(yw>98&&yw<248)g+=`<line x1="${(X(xs)-L).toFixed(1)}" y1="${(yw-sl*L).toFixed(1)}" x2="${(X(xs)+L).toFixed(1)}" y2="${(yw+sl*L).toFixed(1)}" stroke="${C.a}" stroke-width="3"/><circle cx="${X(xs).toFixed(1)}" cy="${yw.toFixed(1)}" r="7" fill="${C.a}"/>`;
  g+=`<circle cx="${X(xs).toFixed(1)}" cy="${y0}" r="6" fill="${C.a}" stroke="#0e2833" stroke-width="2"/>`;
  put(root,'dsg',g);
  const br=v=>v===0?'x':v>0?`(x − ${v})`:`(x + ${-v})`;put(root,'dsf',`f′ = ${k<0?'−':''}${p===q?`${br(p)}²`:br(p)+br(q)}`);
  put(root,'dsb',`<button data-k="1">Перевернути знак f′</button>`);
  const d=k*(x-p)*(x-q),val1=num(d),cl=d>0?C.ok:C.ac;
  put(root,'dsi',(d===0?`У точці x = ${num(x)} f′ = 0: дотична горизонтальна.`:`У точці x = ${num(x)} f′ = ${cT(cl,val1)} ${d>0?'&gt;':'&lt;'} 0 — графік іде ${cT(cl,d>0?'вгору':'вниз')}.`)+
   (p===q?`<br>Корінь ${num(p)} подвійний: змійка відбилася, знак не змінився — вершини <b>немає</b>.`:`<br>Точка ${k>0?'максимуму':'мінімуму'} x = ${num(p)}, точка ${k>0?'мінімуму':'максимуму'} x = ${num(q)}.`))}
 root.addEventListener('click',e=>{if(!e.target.closest('[data-k]'))return;k=-k;A.to('k',k,{tau:150});draw()});
 sliders(root,['dsx','dsp','dsq'],draw)}};

/* ---------- area between two graphs ---------- */
/* top − bottom = m(x − a)(b − x), so the exact area is m(b − a)³/6 */
const between={name:'Площа між графіками',island:1,desc:'Смужки стоять на нижньому графіку й дістають до верхнього. Підніми обидва графіки разом — площа не зміниться.',
mount(root){
 const P=[{n:'x + 2 і x²',f:x=>x+2,g:x=>x*x,a:-1,b:2,m:1,d:'x + 2 − x²'},{n:'2x і x²',f:x=>2*x,g:x=>x*x,a:0,b:2,m:1,d:'2x − x²'},{n:'4 − x² і x + 2',f:x=>4-x*x,g:x=>x+2,a:-2,b:1,m:1,d:'2 − x − x²'},{n:'0 і x² − 4x',f:()=>0,g:x=>x*x-4*x,a:0,b:4,m:1,d:'4x − x²'}];
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="btg"></g></svg><div class="lab-f" id="btf"></div><div class="lab-btns" id="btb"></div>${slider('btn','смужок n',2,40,1,8)}${slider('btc','підняти обидва на c',-1,1,1,0)}<div class="lab-info" id="bti"></div>`;
 let pi=0;const u=30,ox=120,oy=166,X=x=>ox+x*u,Y=y=>oy-y*u;
 function draw(){const n=val(root,'btn'),c=val(root,'btc'),cs=sv(root,'btc'),p=P[pi],w=(p.b-p.a)/n,lift=pi===3?2:0;let g=plane(300,240,u,ox,oy-lift*u),sum=0;const Yl=y=>Y(y+cs+lift);
  for(let i=0;i<n;i++){const x=p.a+(i+.5)*w,t=p.f(x),b=p.g(x);sum+=(t-b)*w;g+=`<rect x="${X(x-w/2).toFixed(1)}" y="${Yl(t).toFixed(1)}" width="${(w*u).toFixed(2)}" height="${((t-b)*u).toFixed(1)}" fill="${C.ok}" fill-opacity=".36" stroke="${C.ok}" stroke-width="${n>20?.5:1.2}"/>`}
  g+=`<path d="${curve(p.g,X,Yl,-4.2,6.2)}" fill="none" stroke="${C.b}" stroke-width="3"/><path d="${curve(p.f,X,Yl,-4.2,6.2)}" fill="none" stroke="${C.a}" stroke-width="3"/>`;
  [p.a,p.b].forEach(x=>g+=`<circle cx="${X(x)}" cy="${Yl(p.f(x)).toFixed(1)}" r="5.5" fill="${C.lt}"/>`);
  put(root,'btg',g);put(root,'btb',btns('p',P.map((q,i)=>[i,q.n]),pi));put(root,'btf',`${cT(C.a,'верхня')} − ${cT(C.b,'нижня')} = ${p.d}`);
  const ex=p.m*(p.b-p.a)**3/6,exact=Math.abs(ex*100-Math.round(ex*100))<1e-9;
  put(root,'bti',`Межі: графіки зустрічаються при x = ${num(p.a)} і x = ${num(p.b)}.<br>Сума ${n} смужок ≈ ${num(sum)}<br>Точна площа ${exact?'=':'≈'} ${cT(C.ok,num(ex))}<br><span class="mu">${c?'Обидва графіки '+(c>0?'піднялися':'опустилися')+' на 1, а різниця між ними та сама — і площа теж.':'Спробуй підняти чи опустити обидва графіки разом.'}</span>`)}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;pi=+b.dataset.p;draw()});
 sliders(root,['btn','btc'],draw)}};

/* ---------- cuts of a cylinder, a cone and a ball ---------- */
const slices={name:'Розріж тіло',island:2,desc:'Ліворуч — тіло й ніж, праворуч — сам зріз у справжній формі.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 200"><g id="scg"></g></svg><div class="lab-f" id="scf"></div><div class="lab-btns" id="scb"></div><div id="scs"></div><div class="lab-info" id="sci"></div>`;
 let md='cyl';const RY=.3,T=(x,y,t,c,a='middle')=>`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" fill="${c}" font-size="14" font-weight="800">${t}</text>`,ell=(x,y,r,c,op)=>`<ellipse cx="${x}" cy="${y}" rx="${Math.max(0,r).toFixed(1)}" ry="${Math.max(0,r*RY).toFixed(1)}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-width="2"/>`;
 const rt=v=>{const r=Math.sqrt(v);return Number.isInteger(r)?`= ${r}`:`= √${v} ≈ ${num(r)}`};
 function set(){$(root,'scs').innerHTML=md==='ball'?slider('scd','відстань d від центра',0,10,1,6):slider('scr','R',1,6,1,3)+slider('sch','h',1,8,1,4);sliders(root,md==='ball'?['scd']:['scr','sch'],draw)}
 function draw(){let g='',f='',t='';
  if(md==='ball'){const el=$(root,'scd');if(!el)return;const d=val(root,'scd'),ds=sv(root,'scd'),R=80,cx=92,cy=104,k=8,rs=Math.sqrt(Math.max(0,100-ds*ds))*k,y=cy-ds*k,v=100-d*d;
   g+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="${C.c}" fill-opacity=".2" stroke="${C.c}" stroke-width="2"/><path d="M${cx-R} ${cy}A${R} ${R*RY} 0 0 0 ${cx+R} ${cy}" fill="none" stroke="${C.c}" stroke-width="1.3"/>`+ell(cx,y,rs,C.a,.45);
   g+=`<path d="M${cx} ${cy}V${y.toFixed(1)}" stroke="${C.b}" stroke-width="3"/><path d="M${cx} ${y.toFixed(1)}H${(cx+rs).toFixed(1)}" stroke="${C.ok}" stroke-width="3"/><path d="M${cx} ${cy}L${(cx+rs).toFixed(1)} ${y.toFixed(1)}" stroke="${C.lt}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="4" fill="${C.lt}"/>`+(d?T(cx-9,(cy+y)/2+5,'d',C.b,'end'):'')+(v?T(cx+rs/2,y-6,'r',C.ok):'')+T(cx+rs/2+12,(cy+y)/2+14,'R',C.lt);
   g+=`<circle cx="236" cy="104" r="${Math.max(2,rs*.62).toFixed(1)}" fill="${C.a}" fill-opacity=".4" stroke="${C.a}" stroke-width="2"/>`+T(236,190,'зріз',C.mu);
   f='r² = R² − d²';t=`R = 10, d = ${d}<br>r² = 100 − ${d*d} = ${v}, &nbsp;r ${rt(v)}<br>`+(d===0?'Площина йде через центр: це найбільший можливий круг.':d===10?'d = R: лишилася одна точка, площина <b>дотикається</b> до кулі.':`Площа зрізу πr² = <b>${v}π</b>. Чим далі від центра, тим круг менший.`)}
  else{const el=$(root,'scr');if(!el)return;const R=val(root,'scr'),H=val(root,'sch'),Rs=sv(root,'scr')*10.5,Hs=sv(root,'sch')*18,cx=80,by=172,top=by-Hs,cone=md==='cone',s2=218;
   g+=ell(cx,by,Rs,C.b,.15);
   if(cone){g+=`<path d="M${cx-Rs} ${by}L${cx} ${top}L${cx+Rs} ${by}A${Rs} ${Rs*RY} 0 0 1 ${cx-Rs} ${by}Z" fill="${C.b}" fill-opacity=".2" stroke="${C.b}" stroke-width="2"/><path d="M${cx-Rs} ${by}L${cx} ${top}L${cx+Rs} ${by}Z" fill="${C.a}" fill-opacity=".35" stroke="${C.a}" stroke-width="2"/>`;
    g+=`<path d="M${s2-Rs} ${by}L${s2} ${top}L${s2+Rs} ${by}Z" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/><path d="M${s2} ${top}V${by}" stroke="${C.lt}" stroke-width="2" stroke-dasharray="5 4"/>`+T(s2+Rs/2+12,(top+by)/2,'l',C.ok,'start')+T(s2-6,(top+by)/2+12,'h',C.lt,'end')+T(s2+Rs/2,by+17,'R',C.b)}
   else{g+=`<path d="M${cx-Rs} ${top}V${by}A${Rs} ${Rs*RY} 0 0 0 ${cx+Rs} ${by}V${top}" fill="${C.b}" fill-opacity=".2" stroke="${C.b}" stroke-width="2"/>`+ell(cx,top,Rs,C.b,.3)+`<rect x="${cx-Rs}" y="${top}" width="${2*Rs}" height="${Hs}" fill="${C.a}" fill-opacity=".35" stroke="${C.a}" stroke-width="2"/>`;
    g+=`<rect x="${s2-Rs}" y="${top}" width="${2*Rs}" height="${Hs}" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/>`+T(s2,by+17,'2R',C.b)+T(s2-Rs-7,(top+by)/2+5,'h',C.lt,'end')}
   const L2=R*R+H*H,li=Math.sqrt(L2),int=Number.isInteger(li);
   if(cone){f='l² = R² + h²';t=`Осьовий переріз — рівнобедрений трикутник: основа 2R = ${2*R}, висота ${H}, площа ${R*H}.<br>Твірна: l² = ${R*R} + ${H*H} = ${L2}, &nbsp;l ${rt(L2)}<br>Бічна поверхня πRl = <b>${int?R*li+'π':`${R===1?'':R}√${L2} π`}</b>`}
   else{f='переріз = 2R · h';t=`Осьовий переріз — прямокутник ${2*R} × ${H}, площа <b>${2*R*H}</b>.<br>`+(2*R===H?'2R = h — переріз вийшов <b>квадратом</b>.':'Ширина — діаметр 2R, а не радіус.')+`<br><span class="mu">Об’єм πR²h = ${R*R*H}π, бічна поверхня 2πRh = ${2*R*H}π.</span>`}}
  put(root,'scg',g);put(root,'scf',f);put(root,'sci',t);put(root,'scb',btns('m',[['cyl','Циліндр'],['cone','Конус'],['ball','Куля']],md))}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b||b.dataset.m===md)return;md=b.dataset.m;set()});
 animOf(root,draw);set()}};

/* ---------- reading a graph ---------- */
const readgraph={name:'Читаємо графік',island:1,desc:'Обери запитання — і подивись, яка частина графіка на нього відповідає та на яку вісь опускати погляд.',
mount(root){
 const G=[[[-5,-1],[-4,0],[-2,3],[1,0],[3,-2],[5,0]],[[-5,2],[-4,3],[-1,0],[1,-2],[3,0],[5,3]],[[-5,3],[-3,0],[-1,-3],[2,0],[3,1],[4,0],[5,-1]]];
 const Q=[['dom','Область і значення'],['zero','Нулі'],['pos','f(x) &gt; 0'],['mono','Зростання'],['ext','Найвище й найнижче']];
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 200"><g id="rdg"></g></svg>${slider('rdx','x',-5,5,0.5,-5)}<div class="lab-btns" id="rdq"></div><div class="lab-info" id="rdi"></div><div class="lab-btns" id="rdb"></div>`;
 let gi=0,q='dom';const u=26,ox=150,oy=100,X=x=>ox+x*u,Y=y=>oy-y*u;
 function draw(){const P=G[gi],f=pch(P),x=val(root,'rdx'),xs=sv(root,'rdx'),n=P.length;let g=plane(300,200,u,ox,oy),t='';
  for(let i=-5;i<=5;i++)if(i)g+=`<text x="${X(i)}" y="${oy+13}" text-anchor="middle" fill="${C.mu}" font-size="10">${num(i)}</text>`;for(let i=-3;i<=3;i++)if(i)g+=`<text x="${ox-5}" y="${Y(i)+4}" text-anchor="end" fill="${C.mu}" font-size="10">${num(i)}</text>`;
  const seg=(a,b,c,w)=>{let d='';for(let k=0;k<=80;k++){const v=a+(b-a)*k/80;d+=(k?'L':'M')+X(v).toFixed(1)+' '+Y(f(v)).toFixed(1)}return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`};
  const bar=(a,b,c)=>`<line x1="${X(a)}" y1="${oy}" x2="${X(b)}" y2="${oy}" stroke="${c}" stroke-width="6" opacity=".85"/>`;
  g+=seg(-5,5,q==='dom'||q==='zero'||q==='ext'?C.b:C.mu,3);
  const ys=P.map(p=>p[1]),mx=Math.max(...ys),mn=Math.min(...ys),at=v=>P.filter(p=>p[1]===v).map(p=>num(p[0])).join(' і '),Z=P.filter(p=>p[1]===0).map(p=>p[0]);
  if(q==='dom'){g+=bar(-5,5,C.a)+`<line x1="${ox}" y1="${Y(mx)}" x2="${ox}" y2="${Y(mn)}" stroke="${C.c}" stroke-width="6" opacity=".85"/>`;t=`Тінь на осі Ox: область визначення ${cT(C.a,'[−5; 5]')}.<br>Тінь на осі Oy: множина значень ${cT(C.c,`[${num(mn)}; ${num(mx)}]`)}.`}
  if(q==='zero'){Z.forEach(z=>g+=`<circle cx="${X(z)}" cy="${oy}" r="7" fill="${C.a}"/>`);t=`Графік на осі Ox, коли ${cT(C.a,'x = '+Z.map(num).join('; '))}. Стільки ж коренів у рівняння f(x) = 0: ${Z.length}.`}
  if(q==='pos'){const c=[-5,...Z.filter(z=>z>-5&&z<5),5],pos=[],neg=[];for(let i=0;i<c.length-1;i++)(f((c[i]+c[i+1])/2)>0?pos:neg).push([c[i],c[i+1]]);
   const wr=(L,s)=>L.map(([a,b])=>ivl(a,b,a===-5&&f(-5)!==0,b===5&&f(5)!==0)).join(' ∪ ');
   pos.forEach(([a,b])=>g+=seg(a,b,C.ok,5)+bar(a,b,C.ok));neg.forEach(([a,b])=>g+=seg(a,b,C.ac,5));t=`Над віссю Ox: f(x) &gt; 0 на ${cT(C.ok,wr(pos))}.<br>Під віссю: f(x) &lt; 0 на ${cT(C.ac,wr(neg))}.<br><span class="mu">Та сама змійка, лише вже намальована.</span>`}
  if(q==='mono'){const M=[];for(let i=0;i<n-1;i++){const s=Math.sign(P[i+1][1]-P[i][1]);const l=M[M.length-1];if(l&&l.s===s)l.b=P[i+1][0];else M.push({a:P[i][0],b:P[i+1][0],s})}
   M.forEach(m=>g+=seg(m.a,m.b,m.s>0?C.ok:C.ac,5));const w=s=>M.filter(m=>m.s===s).map(m=>ivl(m.a,m.b,1,1)).join(' і ');t=`Іде вгору — зростає: ${cT(C.ok,w(1))}.<br>Іде вниз — спадає: ${cT(C.ac,w(-1))}.<br><span class="mu">Проміжки записуємо за віссю Ox.</span>`}
  if(q==='ext'){P.filter(p=>p[1]===mx||p[1]===mn).forEach(p=>g+=`<path d="M${X(p[0])} ${oy}V${Y(p[1])}H${ox}" fill="none" stroke="${C.lt}" stroke-width="1.5" stroke-dasharray="4 4"/><circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" fill="${p[1]===mx?C.a:C.ac}"/>`);t=`Найбільше значення ${cT(C.a,num(mx))} — при x = ${at(mx)}.<br>Найменше значення ${cT(C.ac,num(mn))} — при x = ${at(mn)}.<br><span class="mu">Значення читаємо на осі Oy, а x — на осі Ox.</span>`}
  const yv=f(x),ex=Math.abs(yv*100-Math.round(yv*100))<1e-7,ysm=f(Math.max(-5,Math.min(5,xs)));
  g+=`<path d="M${X(xs).toFixed(1)} ${oy}V${Y(ysm).toFixed(1)}" stroke="${C.lt}" stroke-width="1.5"/><circle cx="${X(xs).toFixed(1)}" cy="${Y(ysm).toFixed(1)}" r="6" fill="${C.lt}" stroke="#0e2833" stroke-width="2"/>`;
  put(root,'rdg',g);put(root,'rdq',btns('q',Q,q));put(root,'rdb',btns('g',[[0,'Графік 1'],[1,'Графік 2'],[2,'Графік 3']],gi));
  put(root,'rdi',`f(${num(x)}) ${ex?'=':'≈'} <b>${num(yv)}</b><br>${t}`)}
 root.addEventListener('click',e=>{const a=e.target.closest('[data-q]'),b=e.target.closest('[data-g]');if(a)q=a.dataset.q;else if(b)gi=+b.dataset.g;else return;draw()});
 sliders(root,['rdx'],draw)}};

return {parabola,line,system,tangent,area,prog,unit,pyth,angles,circle,solids,percent,balance,tarea,midline,ratio,square,hundred,radian,ineq,trap,sectors,onplot,powers,nets,meet,pool,urn,stats,expo,trigeq,vec,cosine,fsm,interval,bounce,odz,transform,transversal,tricenters,polygon,arc,moves,spacelines,threeperp,prismpyr,coord3,tiles,remain,choose,chart,param,addang,twopts,overlap,absdist,dsnake,between,slices,readgraph};
})();
