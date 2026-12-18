/* Mathland labs: small interactive explanations ("живі пояснення").
   Each lab: {name, island, desc, mount(root)}. mount() renders into root and wires events.
   All math shown to the learner is computed here, so keep formulas exact. */
const LABS=(()=>{
const SVGNS='http://www.w3.org/2000/svg';
const C={grid:'#1a3d4b',axis:'#4f7684',tx:'#eef5f6',mu:'#8fb0b8',lt:'#fff3c4',ac:'#ff5a4e',ok:'#46d39a',a:'#ffd166',b:'#5fd4e6',c:'#b9a6ff',d:'#7ee08a'};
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
function slider(id,label,min,max,step,val){return `<label class="sl"><span>${label} = <b id="${id}v"></b></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`}
const $=(root,id)=>root.querySelector('#'+id);
function sliders(root,ids,draw){ids.forEach(id=>{const el=$(root,id);el.addEventListener('input',draw)});draw()}
const val=(root,id)=>{const el=$(root,id);const v=+el.value;$(root,id+'v').textContent=num(v);return v};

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
 sliders(root,['pa','pb','pc'],()=>{const a=val(root,'pa'),b=val(root,'pb'),c=val(root,'pc');
  const f=x=>a*x*x+b*x+c;let g=plane(300,240,u,ox,oy),info='';
  $(root,'pf').innerHTML=polyStr([[a,'x²'],[b,'x'],[c,'']]);
  g+=`<path d="${curve(f,X,Y,-7.6,7.6)}" fill="none" stroke="${C.b}" stroke-width="3" stroke-linecap="round"/>`;
  if(a===0){info=`<b>a = 0</b> — x² зник, і це вже не парабола, а пряма. Тому в квадратному рівнянні завжди a ≠ 0.`}
  else{const x0=-b/(2*a),y0=f(x0),D=b*b-4*a*c;
   g+=`<line x1="${X(x0)}" y1="0" x2="${X(x0)}" y2="240" stroke="${C.lt}" stroke-dasharray="4 4" opacity=".45"/>`;
   g+=`<circle cx="${X(x0)}" cy="${Y(y0)}" r="5" fill="${C.lt}"/>`;
   let roots='';
   if(D>0){const s=Math.sqrt(D),x1=(-b-s)/(2*a),x2=(-b+s)/(2*a);
    [x1,x2].forEach(x=>g+=`<circle cx="${X(x)}" cy="${oy}" r="5" fill="${C.ac}"/>`);
    const ex=[x1,x2].every(x=>Math.abs(r2(x)-x)<1e-9);
    roots=`<b style="color:${C.ac}">D = ${num(D)} &gt; 0</b> — два корені: x ${ex?'=':'≈'} ${num(Math.min(x1,x2))} і ${num(Math.max(x1,x2))}`}
   else if(D===0){g+=`<circle cx="${X(x0)}" cy="${oy}" r="6" fill="${C.ac}"/>`;roots=`<b style="color:${C.ac}">D = 0</b> — один корінь x = ${num(x0)} (вершина торкається осі)`}
   else roots=`<b style="color:${C.ac}">D = ${num(D)} &lt; 0</b> — коренів немає: парабола не перетинає вісь Ox`;
   info=`Гілки <b>${a>0?'вгору':'вниз'}</b>, бо a ${a>0?'&gt;':'&lt;'} 0. Вершина <b style="color:${C.lt}">(${num(x0)}; ${num(y0)})</b>, x₀ = −b / 2a.<br>${roots}.<br><span class="mu">Перетин з Oy — точка (0; ${num(c)}), це завжди c.</span>`}
  g+=`<circle cx="${ox}" cy="${Y(c)}" r="4" fill="none" stroke="${C.tx}" stroke-width="1.5"/>`;
  $(root,'pg').innerHTML=g;$(root,'pi').innerHTML=info})}};

/* ---------- line ---------- */
const line={name:'Пряма y = kx + b',island:1,desc:'k нахиляє пряму, b піднімає її вгору чи вниз.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="lg"></g></svg>
  <div class="lab-f" id="lf"></div>${slider('lk','k',-3,3,0.5,2)}${slider('lb','b',-4,4,1,-3)}<div class="lab-info" id="li"></div>`;
 const u=20,ox=150,oy=120,X=x=>ox+x*u,Y=y=>oy-y*u;
 sliders(root,['lk','lb'],()=>{const k=val(root,'lk'),b=val(root,'lb');let g=plane(300,240,u,ox,oy);
  $(root,'lf').innerHTML=polyStr([[k,'x'],[b,'']]);
  g+=`<path d="${curve(x=>k*x+b,X,Y,-7.6,7.6)}" stroke="${C.a}" stroke-width="3" fill="none"/>`;
  /* slope triangle from x=1 to x=2 */
  if(k!==0){g+=`<path d="M${X(1)} ${Y(k+b)} H${X(2)} V${Y(2*k+b)}" fill="none" stroke="${C.lt}" stroke-dasharray="3 3"/>`;
   g+=`<text x="${X(1.5)-6}" y="${Y(k+b)+(k>0?14:-6)}" fill="${C.lt}" font-size="11">1</text><text x="${X(2)+5}" y="${Y(1.5*k+b)+4}" fill="${C.lt}" font-size="11">${num(k)}</text>`}
  g+=`<circle cx="${ox}" cy="${Y(b)}" r="5" fill="${C.ac}"/>`;
  let info=`<b style="color:${C.ac}">(0; ${num(b)})</b> — перетин з Oy, це завжди b.<br>`;
  info+=k>0?'k &gt; 0 — функція <b>зростає</b>: крок праворуч на 1 → вгору на k.':k<0?'k &lt; 0 — функція <b>спадає</b>: крок праворуч на 1 → вниз на |k|.':'k = 0 — пряма горизонтальна: y завжди дорівнює b.';
  if(k!==0){const x0=-b/k;g+=`<circle cx="${X(x0)}" cy="${oy}" r="4" fill="${C.tx}"/>`;info+=`<br><span class="mu">Перетин з Ox: kx + b = 0 ⇒ x = ${num(x0)}.</span>`}
  $(root,'lg').innerHTML=g;$(root,'li').innerHTML=info})}};

/* ---------- Pythagoras ---------- */
const pyth={name:'Теорема Піфагора',island:2,desc:'Квадрати на катетах разом мають рівно таку площу, як квадрат на гіпотенузі.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 260"><g id="yg"></g></svg>${slider('ya','a',1,8,1,3)}${slider('yb','b',1,8,1,4)}<div class="lab-info" id="yi"></div>`;
 sliders(root,['ya','yb'],()=>{const a=val(root,'ya'),b=val(root,'yb'),c2=a*a+b*b,c=Math.sqrt(c2);
  /* geometry in units, y up; C at origin, A=(a,0), B=(0,b) */
  const minX=-b,maxX=a+b,minY=-a,maxY=a+b,pad=14,s=Math.min((300-2*pad)/(maxX-minX),(260-2*pad)/(maxY-minY));
  const ox=pad+(300-2*pad-(maxX-minX)*s)/2-minX*s,oy=260-pad-(260-2*pad-(maxY-minY)*s)/2+minY*s;
  const P=(x,y)=>`${(ox+x*s).toFixed(1)},${(oy-y*s).toFixed(1)}`;
  const poly=(pts,fill,op)=>`<polygon points="${pts.map(p=>P(...p)).join(' ')}" fill="${fill}" fill-opacity="${op}" stroke="${fill}" stroke-width="1.5"/>`;
  const lab=(x,y,t,col)=>`<text x="${ox+x*s}" y="${oy-y*s+5}" text-anchor="middle" fill="${col}" font-size="${Math.max(11,Math.min(16,s*0.9))}" font-weight="800">${t}</text>`;
  let g=poly([[0,0],[a,0],[a,-a],[0,-a]],C.a,.25)+poly([[0,0],[0,b],[-b,b],[-b,0]],C.b,.25)+poly([[a,0],[0,b],[b,a+b],[a+b,a]],C.c,.22);
  g+=poly([[0,0],[a,0],[0,b]],C.tx,.9);
  const q=Math.min(a,b)*0.18;g+=`<polyline points="${P(q,0)} ${P(q,q)} ${P(0,q)}" fill="none" stroke="#0b222c" stroke-width="1.5"/>`;
  g+=lab(a/2,-a/2,a*a,C.a)+lab(-b/2,b/2,b*b,C.b)+lab((a+b)/2,(a+b)/2,c2,C.c);
  $(root,'yg').innerHTML=g;
  const exact=Number.isInteger(c);
  $(root,'yi').innerHTML=`<span style="color:${C.a}">a²</span> + <span style="color:${C.b}">b²</span> = <span style="color:${C.c}">c²</span>: &nbsp;<span style="color:${C.a}">${a*a}</span> + <span style="color:${C.b}">${b*b}</span> = <span style="color:${C.c}">${c2}</span><br>
   Гіпотенуза c = √${c2} ${exact?`= <b>${c}</b>`:`≈ ${num(c)}`}${exact?` <span class="lab-tag">Піфагорова трійка ${Math.min(a,b)}-${Math.max(a,b)}-${c}</span>`:''}`})}};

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
 function draw(){const t=d*Math.PI/180,c=Math.cos(t),s=Math.sin(t),P={x:O.x+R*c,y:O.y-R*s};
  let g=plane(300,260,R/2,O.x,O.y);
  g+=`<circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="${C.axis}" stroke-width="2"/>`;
  [30,45,60,90,120,135,150,180,210,225,240,270,300,315,330].forEach(k=>{const q=k*Math.PI/180;g+=`<circle cx="${O.x+R*Math.cos(q)}" cy="${O.y-R*Math.sin(q)}" r="2" fill="${C.mu}"/>`});
  g+=`<path d="M${O.x+22} ${O.y} A22 22 0 ${d>180?1:0} 0 ${O.x+22*c} ${O.y-22*s}" fill="none" stroke="${C.lt}" stroke-width="2"/>`;
  g+=`<line x1="${O.x}" y1="${O.y}" x2="${P.x}" y2="${P.y}" stroke="${C.tx}" stroke-width="2"/>`;
  g+=`<line x1="${O.x}" y1="${O.y}" x2="${P.x}" y2="${O.y}" stroke="${C.b}" stroke-width="5" stroke-linecap="round"/>`;
  g+=`<line x1="${P.x}" y1="${O.y}" x2="${P.x}" y2="${P.y}" stroke="${C.ac}" stroke-width="5" stroke-linecap="round"/>`;
  g+=`<circle data-h="P" cx="${P.x}" cy="${P.y}" r="13" fill="${C.lt}" fill-opacity=".3" stroke="${C.lt}" stroke-width="2" style="cursor:grab"/>`;
  root.querySelector('#ug').innerHTML=g;
  const ec=exact(c),es=exact(s),sp=d%30===0||d%45===0;
  const tg=Math.abs(c)<1e-9?'не існує':sp&&Math.abs(Math.abs(s/c)-1.7320508)<1e-4?(s/c<0?'−':'')+'√3':sp&&Math.abs(Math.abs(s/c)-0.5773503)<1e-4?(s/c<0?'−':'')+'√3 / 3':num(s/c);
  const q=d===0||d%90===0?'на осі':d<90?'I чверть: усі додатні':d<180?'II чверть: sin &gt; 0, cos &lt; 0':d<270?'III чверть: sin &lt; 0, cos &lt; 0':'IV чверть: sin &lt; 0, cos &gt; 0';
  root.querySelector('#ui').innerHTML=`Кут <b style="color:${C.lt}">${d}°</b> = ${rad(d)} рад · <span class="mu">${q}</span><br>
   <span style="color:${C.b}">cos ${d}° = ${sp&&ec?ec:'≈ '+num(c)}</span> &nbsp; <span style="color:${C.ac}">sin ${d}° = ${sp&&es?es:'≈ '+num(s)}</span><br>
   <span class="mu">tg ${d}° = sin / cos = ${tg}</span>`}
 drag(svg,(h,p)=>{let a=Math.round(deg(Math.atan2(O.y-p.y,p.x-O.x)));if(a<0)a+=360;
  const snaps=[0,30,45,60,90,120,135,150,180,210,225,240,270,300,315,330,360];for(const k of snaps)if(Math.abs(a-k)<=4){a=k%360;break}
  d=a;draw()});draw()}};

/* ---------- 3D solids ---------- */
const solids={name:'Тіла, які можна покрутити',island:2,desc:'Тягни фігуру пальцем, щоб повернути. Порівняй конус із циліндром — він рівно втричі менший.',
mount(root){
 root.innerHTML=`<div class="seg" id="ss">${['Куб','Паралелепіпед','Циліндр','Конус','Куля'].map((n,i)=>`<button data-s="${i}" class="${i===3?'on':''}">${n}</button>`).join('')}</div>
  <svg class="lab-svg drag" viewBox="0 0 300 240"><g id="sg"></g></svg><div class="lab-f" id="sf"></div><div id="sl"></div><div class="lab-info" id="si"></div>`;
 const svg=root.querySelector('svg');let shape=3,yaw=0.6,pitch=0.35,auto=true,last=null;
 const S={a:3,b:4,c:2,R:2,h:4,ghost:1};
 const ctl={0:[['a','a',1,5,1]],1:[['a','a',1,5,1],['b','b',1,5,1],['c','c',1,5,1]],2:[['R','R',1,4,1],['h','h',1,6,1]],3:[['R','R',1,4,1],['h','h',1,6,1]],4:[['R','R',1,4,1]]};
 function controls(){root.querySelector('#sl').innerHTML=ctl[shape].map(([k,l,mn,mx,st])=>slider('s_'+k,l,mn,mx,st,S[k])).join('')+(shape===3?`<label class="chk"><input type="checkbox" id="gh" ${S.ghost?'checked':''}> показати циліндр з тією самою основою</label>`:'');
  ctl[shape].forEach(([k])=>{const el=$(root,'s_'+k);$(root,'s_'+k+'v').textContent=S[k];el.oninput=()=>{S[k]=+el.value;$(root,'s_'+k+'v').textContent=S[k];draw()}});
  const gh=$(root,'gh');if(gh)gh.onchange=()=>{S.ghost=gh.checked?1:0;draw()}}
 const sc=18,cx=150,cy=125;
 function pr([x,y,z]){const c1=Math.cos(yaw),s1=Math.sin(yaw),x1=x*c1+z*s1,z1=-x*s1+z*c1;const c2=Math.cos(pitch),s2=Math.sin(pitch),y2=y*c2-z1*s2;return [cx+x1*sc,cy-y2*sc]}
 const seg=(p,q,col,w,dash)=>{const[a,b]=pr(p),[c,d]=pr(q);return `<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${c.toFixed(1)}" y2="${d.toFixed(1)}" stroke="${col}" stroke-width="${w||2}" ${dash?'stroke-dasharray="4 4"':''} stroke-linecap="round"/>`};
 const ring=(r,y,col,w,op)=>{let d='';for(let i=0;i<=48;i++){const t=i/48*2*Math.PI,[a,b]=pr([r*Math.cos(t),y,r*Math.sin(t)]);d+=(i?'L':'M')+a.toFixed(1)+' '+b.toFixed(1)}return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w||2}" opacity="${op||1}"/>`};
 function draw(){let g='',f='',info='';const P=Math.PI;
  if(shape<2){const a=S.a,b=shape?S.b:a,c=shape?S.c:a,x=a/2,y=c/2,z=b/2;
   const V=[[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],[-x,y,-z],[x,y,-z],[x,y,z],[-x,y,z]];
   [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([i,j])=>g+=seg(V[i],V[j],shape?C.d:C.c,2.2));
   g+=seg(V[0],V[6],C.ac,2.5,true);
   const d2=a*a+b*b+c*c,d=Math.sqrt(d2);
   f=shape?`V = a·b·c = ${a}·${b}·${c} = <b>${a*b*c}</b>`:`V = a³ = ${a}³ = <b>${a*a*a}</b> &nbsp; S = 6a² = <b>${6*a*a}</b>`;
   info=`<span style="color:${C.ac}">Діагональ</span>: d² = ${shape?`a² + b² + c² = ${a*a} + ${b*b} + ${c*c}`:`3a² = 3·${a*a}`} = ${d2}, d ${Number.isInteger(d)?'= '+d:'≈ '+num(d)}`}
  else if(shape<4){const R=S.R,h=S.h,y0=-h/2,y1=h/2;
   if(shape===2||S.ghost){const col=shape===2?C.b:C.mu,op=shape===2?1:.45;g+=ring(R,y0,col,2,op)+ring(R,y1,col,2,op);for(let i=0;i<8;i++){const t=i/8*2*P;g+=`<g opacity="${op}">${seg([R*Math.cos(t),y0,R*Math.sin(t)],[R*Math.cos(t),y1,R*Math.sin(t)],col,1.2)}</g>`}}
   if(shape===3){g+=ring(R,y0,C.a,2.2);for(let i=0;i<12;i++){const t=i/12*2*P;g+=seg([R*Math.cos(t),y0,R*Math.sin(t)],[0,y1,0],C.a,1.4)}}
   g+=seg([0,y0,0],[0,y1,0],C.ac,2,true)+seg([0,y0,0],[R,y0,0],C.lt,2.5);
   const vc=R*R*h;
   f=shape===2?`V = πR²h = π·${R*R}·${h} = <b>${vc}π</b>`:`V = ⅓πR²h = ⅓·π·${R*R}·${h} = <b>${vc%3?vc+'π / 3':vc/3+'π'}</b>`;
   info=shape===2?`<span style="color:${C.lt}">R</span> — радіус основи, <span style="color:${C.ac}">h</span> — висота. Основа — круг площею πR² = ${R*R}π, і вона «тягнеться» на висоту h.`:
    `Циліндр з тією самою основою й висотою: ${vc}π. Конус — рівно третина: ${vc}π : 3.${S.ghost?'':' <span class="mu">Увімкни циліндр, щоб побачити.</span>'}`}
  else{const R=S.R;g+=ring(R,0,C.c,2.2);for(let k=-2;k<=2;k++){if(!k)continue;const y=R*k/3;g+=ring(Math.sqrt(R*R-y*y),y,C.c,1.2,.6)}
   for(let i=0;i<6;i++){const t=i/6*P;let d='';for(let j=0;j<=48;j++){const u=j/48*2*P,[a,b]=pr([R*Math.cos(u)*Math.cos(t),R*Math.sin(u),R*Math.cos(u)*Math.sin(t)]);d+=(j?'L':'M')+a.toFixed(1)+' '+b.toFixed(1)}g+=`<path d="${d}" fill="none" stroke="${C.c}" stroke-width="1.2" opacity=".6"/>`}
   g+=seg([0,0,0],[R,0,0],C.lt,2.5);const v=4*R*R*R;
   f=`V = ⁴⁄₃πR³ = ⁴⁄₃·π·${R*R*R} = <b>${v%3?v+'π / 3':v/3+'π'}</b>`;info=`Площа поверхні кулі S = 4πR² = <b>${4*R*R}π</b>.`}
  root.querySelector('#sg').innerHTML=g;$(root,'sf').innerHTML=f;$(root,'si').innerHTML=info}
 root.querySelectorAll('#ss button').forEach(b=>b.onclick=()=>{shape=+b.dataset.s;root.querySelectorAll('#ss button').forEach(x=>x.classList.toggle('on',x===b));controls();draw()});
 svg.addEventListener('pointerdown',e=>{auto=false;last={x:e.clientX,y:e.clientY};try{svg.setPointerCapture(e.pointerId)}catch(x){}});
 svg.addEventListener('pointermove',e=>{if(!last)return;yaw+=(e.clientX-last.x)*0.012;pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.clientY-last.y)*0.012));last={x:e.clientX,y:e.clientY};draw()});
 const up=()=>{last=null};svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
 const spin=()=>{if(!root.isConnected)return;if(auto&&!matchMedia('(prefers-reduced-motion:reduce)').matches){yaw+=0.008;draw()}requestAnimationFrame(spin)};
 controls();draw();requestAnimationFrame(spin)}};

/* ---------- percent ---------- */
const percent={name:'Відсотки поспіль',island:3,desc:'Чому −20%, а потім +20% не повертає ціну назад.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 200"><g id="rg"></g></svg>${slider('r1','Перша зміна, %',-50,50,5,-20)}${slider('r2','Друга зміна, %',-50,50,5,20)}<div class="lab-info" id="ri"></div>`;
 sliders(root,['r1','r2'],()=>{const p1=val(root,'r1'),p2=val(root,'r2'),v1=100*(1+p1/100),v2=v1*(1+p2/100);
  const H=v=>v*0.6,base=180,bars=[[100,'Було',C.mu],[v1,'Після 1-ї',C.b],[v2,'Після 2-ї',v2>=100?C.ok:C.ac]];
  let g=`<line x1="10" y1="${base-H(100)}" x2="290" y2="${base-H(100)}" stroke="${C.lt}" stroke-dasharray="4 4" opacity=".5"/>`;
  bars.forEach(([v,l,col],i)=>{const x=30+i*90;g+=`<rect x="${x}" y="${base-H(v)}" width="60" height="${H(v)}" rx="6" fill="${col}" fill-opacity=".8"/><text x="${x+30}" y="${base-H(v)-6}" text-anchor="middle" fill="${C.tx}" font-size="13" font-weight="800">${num(v)}</text><text x="${x+30}" y="${base+15}" text-anchor="middle" fill="${C.mu}" font-size="11">${l}</text>`});
  $(root,'rg').innerHTML=g;const tot=r2(v2-100);
  $(root,'ri').innerHTML=`100 · ${num(1+p1/100)} · ${num(1+p2/100)} = <b>${num(v2)}</b><br>Разом ціна ${tot===0?'<b>не змінилась</b>':tot>0?`<b style="color:${C.ok}">зросла на ${num(tot)}%</b>`:`<b style="color:${C.ac}">знизилась на ${num(-tot)}%</b>`}.<br><span class="mu">Друга зміна рахується від уже нової ціни (${num(v1)}), а не від 100.</span>`})}};

return {parabola,line,unit,pyth,angles,circle,solids,percent};
})();
