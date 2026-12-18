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
   <span class="mu">tg ${d}° = sin / cos = ${tg}</span><br>
   <span class="mu">cos² + sin² ${Math.abs(r2(c*c)-c*c)<1e-9?'=':'≈'} ${num(r2(c*c))} + ${num(r2(1-r2(c*c)))} = 1 — так завжди: це Піфагор у трикутнику з гіпотенузою 1.</span>`}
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

/* ---------- balance scales (linear equations) ---------- */
const EQS=[[3,2,0,11],[4,1,2,7],[5,3,2,12],[2,5,0,13]];
function side(a,b){const t=[];if(a)t.push((a===1?'':a)+'x');if(b||!a)t.push(String(b));return t.join(' + ')}
const balance={name:'Терези рівнянь',island:0,desc:'Знімай однакове з обох шальок — і знайди, скільки важить x.',
mount(root){let k=0,E,hist,broken;
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 320 200"><g id="bg"></g></svg><div class="lab-f" id="bf"></div><div class="lab-btns" id="bb"></div><div class="lab-info" id="bi"></div>`;
 function reset(){const[a,b,c,d]=EQS[k%EQS.length];E={aL:a,bL:b,aR:c,bR:d};hist=[];broken=false;draw()}
 function op(fn){hist.push({...E});fn();draw()}
 function draw(){const solved=(E.aL===1&&E.bL===0&&E.aR===0)||(E.aR===1&&E.bR===0&&E.aL===0);
  $(root,'bg').innerHTML=DRAW.scales({x:E.aL,n:E.bL+(broken?0:0)},{x:E.aR,n:E.bR},{tilt:broken?-12:0});
  $(root,'bf').innerHTML=broken?`${side(E.aL,E.bL)} ≠ ${side(E.aR,E.bR)}`:`${side(E.aL,E.bL)} = ${side(E.aR,E.bR)}`;
  const xs=E.aL&&E.aR,ws=E.bL&&E.bR,canDiv=(E.bL===0&&E.aR===0&&E.aL>1&&E.bR%E.aL===0)?E.aL:(E.bR===0&&E.aL===0&&E.aR>1&&E.bL%E.aR===0)?E.aR:0;
  const btn=(id,label,on)=>`<button data-op="${id}" ${on?'':'disabled'}>${label}</button>`;
  $(root,'bb').innerHTML=broken?btn('undo','↩ Повернути гирю',1):
   btn('w','− 1 гиря з обох',ws&&!solved)+btn('x','− 1 x з обох',xs&&!solved)+btn('d',canDiv?`÷ ${canDiv} обидві шальки`:'÷ поділити',canDiv&&!solved)+btn('bad','− 1 гиря лише зліва',E.bL>0&&!solved)+btn('back','↩ Крок назад',hist.length)+btn('next','Інше рівняння',1);
  $(root,'bi').innerHTML=broken?'<b style="color:#ff5a4e">Рівновагу зламано!</b> Зняли гирю лише з одного боку — і рівність перестала бути правдою. Тому дії завжди робимо з <b>обома</b> частинами.':
   solved?`<b style="color:#46d39a">Розв’язано: x = ${E.aL?E.bR:E.bL}.</b> Перевір: підстав у початкове рівняння ${side(...EQS[k%EQS.length].slice(0,2))} = ${side(...EQS[k%EQS.length].slice(2))}.`:
   xs?'Коробки є на обох шальках. Зніми однакову кількість x з обох боків.':ws?'Зніми однакову кількість гир з обох боків, щоб x лишились самі.':canDiv?`Лишились тільки x з одного боку. Поділи обидві шальки на ${canDiv}.`:'Подумай, яку дію можна зробити з обома шальками.';
  root.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{const o=b.dataset.op;
   if(o==='w')op(()=>{E.bL--;E.bR--});else if(o==='x')op(()=>{E.aL--;E.aR--});
   else if(o==='d')op(()=>{E.bR/=canDiv;E.bL/=canDiv;E.aL/=canDiv;E.aR/=canDiv});
   else if(o==='bad'){E.bL--;broken=true;draw()}else if(o==='undo'){E.bL++;broken=false;draw()}
   else if(o==='back'){E=hist.pop();draw()}else if(o==='next'){k++;reset()}})}
 reset()}};

/* ---------- triangle area: drag the apex ---------- */
const tarea={name:'Площа трикутника',island:2,desc:'Тягни вершину вздовж пунктирної лінії — площа не змінюється, бо основа й висота ті самі.',
mount(root){
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 230"><g id="tg"></g></svg>${slider('ta','Основа a',2,10,1,6)}<div class="lab-info" id="ti"></div>`;
 const svg=root.querySelector('svg'),u=20,ox=20,oy=205,X=x=>ox+x*u,Y=y=>oy-y*u;let Cp={x:5,y:5};
 function draw(){const a=val(root,'ta'),x0=1,x1=1+a,h=Cp.y,S=a*h/2;
  let g=plane(300,230,u,ox,oy);
  g+=`<line x1="0" y1="${Y(h)}" x2="300" y2="${Y(h)}" stroke="${C.lt}" stroke-dasharray="5 5" opacity=".5"/>`;
  g+=`<rect x="${X(x0)}" y="${Y(h)}" width="${a*u}" height="${h*u}" fill="none" stroke="${C.mu}" stroke-dasharray="4 4"/>`;
  g+=`<polygon points="${X(x0)},${Y(0)} ${X(x1)},${Y(0)} ${X(Cp.x)},${Y(h)}" fill="${C.d}" fill-opacity=".35" stroke="${C.d}" stroke-width="2.5"/>`;
  if(Cp.x<x0||Cp.x>x1)g+=`<line x1="${X(Math.min(Cp.x,x0))}" y1="${Y(0)}" x2="${X(Math.max(Cp.x,x1))}" y2="${Y(0)}" stroke="${C.mu}" stroke-dasharray="3 3"/>`;
  g+=`<line x1="${X(Cp.x)}" y1="${Y(h)}" x2="${X(Cp.x)}" y2="${Y(0)}" stroke="${C.ac}" stroke-width="2" stroke-dasharray="4 3"/>`;
  g+=`<text x="${X(Cp.x)+6}" y="${Y(h/2)}" fill="${C.ac}" font-size="13" font-weight="800">h = ${num(h)}</text><text x="${X(x0+a/2)}" y="${Y(0)+16}" text-anchor="middle" fill="${C.a}" font-size="13" font-weight="800">a = ${a}</text>`;
  g+=`<circle data-h="C" cx="${X(Cp.x)}" cy="${Y(h)}" r="13" fill="${C.lt}" fill-opacity=".3" stroke="${C.lt}" stroke-width="2" style="cursor:grab"/>`;
  $(root,'tg').innerHTML=g;
  $(root,'ti').innerHTML=`S = ½ · a · h = ½ · ${a} · ${num(h)} = <b>${num(S)}</b><br><span class="mu">Пунктирний прямокутник — це a · h = ${num(a*h)}. Трикутник завжди рівно його половина, навіть коли вершина «виїжджає» за основу.</span>`}
 $(root,'ta').addEventListener('input',draw);
 drag(svg,(hd,p)=>{Cp={x:Math.max(0,Math.min(13.5,Math.round((p.x-ox)/u*2)/2)),y:Math.max(1,Math.min(9.5,Math.round((oy-p.y)/u*2)/2))};draw()});draw()}};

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
  const opp=h*Math.sin(t),adj=h*Math.cos(t),A=[ox,oy],Cc=[ox+adj*u,oy],B=[ox+adj*u,oy-opp*u];
  let g=`<polygon points="${A} ${Cc} ${B}" fill="#173a48" stroke="none"/>`;
  g+=`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${C.c}" stroke-width="4"/><line x1="${Cc[0]}" y1="${Cc[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${C.ac}" stroke-width="4"/><line x1="${A[0]}" y1="${A[1]}" x2="${Cc[0]}" y2="${Cc[1]}" stroke="${C.b}" stroke-width="4"/>`;
  g+=`<path d="M${ox+28} ${oy} A28 28 0 0 0 ${ox+28*Math.cos(t)} ${oy-28*Math.sin(t)}" fill="none" stroke="${C.a}" stroke-width="2.5"/><text x="${ox+36}" y="${oy-8}" fill="${C.a}" font-size="13" font-weight="800">α</text>`;
  g+=`<polyline points="${Cc[0]-10},${oy} ${Cc[0]-10},${oy-10} ${Cc[0]},${oy-10}" fill="none" stroke="${C.tx}" stroke-width="1.5"/>`;
  $(root,'qg').innerHTML=g;
  const fmt=(p,q,v,col,name)=>{const ex=Math.abs(r2(p)/r2(q)-v)<5e-3&&Math.abs(r2(v)-v)<1e-9;return `<span style="color:${col}">${name} α = ${num(p)} / ${num(q)} ${ex?'=':'≈'} <b>${num(v)}</b></span>`};
  $(root,'qi').innerHTML=`<span style="color:${C.ac}">протилежний ${Math.abs(r2(opp)-opp)<1e-9?'=':'≈'} ${num(opp)}</span> · <span style="color:${C.b}">прилеглий ${Math.abs(r2(adj)-adj)<1e-9?'=':'≈'} ${num(adj)}</span> · <span style="color:${C.c}">гіпотенуза ${h}</span><br>
   ${fmt(opp,h,Math.sin(t),C.ac,'sin')}<br>${fmt(adj,h,Math.cos(t),C.b,'cos')}<br>${fmt(opp,adj,Math.tan(t),C.a,'tg')}<br>
   <span class="mu">Посунь «Гіпотенузу»: сторони змінюються, а sin, cos і tg — ні. Вони залежать лише від кута.</span>`})}};

/* ---------- completing the square: x² + bx = k ---------- */
const square={name:'Добудуй до квадрата',island:0,desc:'Звідки береться формула коренів: смужки bx складаються навколо квадрата x², а бракує лише куточка.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 250"><g id="sqg"></g></svg>${slider('sb','b',2,10,2,6)}${slider('sk','k',-30,40,1,7)}<div class="lab-info" id="sqi"></div>`;
 sliders(root,['sb','sk'],()=>{const b=val(root,'sb'),k=val(root,'sk'),p=b/2,R=k+p*p,X=120,P=p*13,x0=(300-X-P)/2,y0=24;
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
 function draw(){const p=val(root,'hp'),a=val(root,'ha'),u=22,x0=40,y0=8;let g='';
  for(let k=0;k<100;k++){const r=Math.floor(k/10),c=k%10;g+=`<rect data-k="${k}" x="${x0+c*u+1}" y="${y0+r*u+1}" width="${u-2}" height="${u-2}" rx="3" fill="${k<p?C.a:'#21495a'}" style="cursor:pointer"/>`}
  g+=`<text x="150" y="245" text-anchor="middle" fill="${C.a}" font-size="14" font-weight="800">${p} зі 100 = ${p}%</text>`;
  $(root,'hg').innerHTML=g;
  $(root,'hi').innerHTML=`Ціле <b>${a}</b> = 100 клітинок, тож одна клітинка (1%) = ${a} : 100 = <b>${num(a/100)}</b><br>
   <span style="color:${C.a}">${p}% від ${a} = ${a} · ${num(p/100)} = <b>${num(a*p/100)}</b></span><br>
   <span class="mu">Навпаки: ${num(a*p/100)} від ${a} — це ${num(a*p/100)} : ${a} = ${num(p/100)} = ${p}%.</span>`}
 svg.addEventListener('click',e=>{const t=e.target.closest('[data-k]');if(!t)return;$(root,'hp').value=+t.dataset.k+1;draw()});
 sliders(root,['hp','ha'],draw)}};

/* ---------- radian: arc measured in radii ---------- */
const radian={name:'Радіан',island:1,desc:'Кут у радіанах — це скільки радіусів уміщається в дузі. Покрути кут і подивись на «розгорнуту» дугу.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 260"><g id="rdg"></g></svg>${slider('rd','Кут, °',0,360,15,60)}<div class="lab-info" id="rdi"></div>`;
 sliders(root,['rd'],()=>{const d=val(root,'rd'),t=d*Math.PI/180,O={x:150,y:95},R=70,u=R*0.36;
  const P={x:O.x+R*Math.cos(t),y:O.y-R*Math.sin(t)};
  let g=`<circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="${C.axis}" stroke-width="2"/><line x1="${O.x}" y1="${O.y}" x2="${O.x+R}" y2="${O.y}" stroke="${C.a}" stroke-width="3"/>`;
  if(d>0&&d<360)g+=`<path d="M${O.x+R} ${O.y} A${R} ${R} 0 ${d>180?1:0} 0 ${P.x} ${P.y}" fill="none" stroke="${C.lt}" stroke-width="5"/>`;
  if(d===360)g+=`<circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="${C.lt}" stroke-width="5"/>`;
  g+=`<line x1="${O.x}" y1="${O.y}" x2="${P.x}" y2="${P.y}" stroke="${C.tx}" stroke-width="2"/><text x="${O.x+R/2}" y="${O.y+15}" text-anchor="middle" fill="${C.a}" font-size="12" font-weight="800">r = 1</text>`;
  /* unrolled arc: ruler in radii, 0..2π */
  const y=215,x0=20,L=t*u*1.0;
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
 function draw(){const a=val(root,'ip'),b=val(root,'iq'),r1=Math.min(a,b),r2=Math.max(a,b),f=x=>(x-a)*(x-b);
  const lo=-7,hi=7,x0=15,x1=285,u=(x1-x0)/(hi-lo),X=v=>x0+(v-lo)*u,y0=95,k=3.2,Y=v=>Math.max(4,Math.min(175,y0-v*k));
  const good=y=>sg==='<'?y<0:sg==='≤'?y<=1e-9:sg==='>'?y>0:y>=-1e-9;
  let g=`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="${C.axis}" stroke-width="1.5"/>`;
  const pts=[];for(let v=lo;v<=hi+1e-9;v+=0.05)pts.push([v,f(v)]);
  const flush=(run,ok)=>{if(run.length>1)g+=`<polyline points="${run.map(([p,q])=>X(p).toFixed(1)+','+Y(q).toFixed(1)).join(' ')}" fill="none" stroke="${ok?C.ok:C.mu}" stroke-width="${ok?4:2}"/>`};
  let run=[],cur=null;pts.forEach(p=>{const ok=good(p[1]);if(cur===null)cur=ok;if(ok!==cur){run.push(p);flush(run,cur);run=[p];cur=ok}else run.push(p)});flush(run,cur);
  [r1,r2].forEach(r=>g+=`<circle cx="${X(r)}" cy="${y0}" r="4" fill="${C.lt}"/>`);
  /* number line with the answer */
  const ny=215;g+=`<line x1="${x0}" y1="${ny}" x2="${x1}" y2="${ny}" stroke="${C.axis}" stroke-width="1.5"/>`;
  for(let v=lo;v<=hi;v++)g+=`<line x1="${X(v)}" y1="${ny-4}" x2="${X(v)}" y2="${ny+4}" stroke="${C.axis}"/>`+(v%2===0||v===r1||v===r2?`<text x="${X(v)}" y="${ny+18}" text-anchor="middle" fill="${v===r1||v===r2?C.lt:C.mu}" font-size="11" font-weight="800">${fmt(v)}</text>`:'');
  const closed=sg==='≤'||sg==='≥',inside=sg==='<'||sg==='≤';let segs=[],ans;
  if(inside){if(r1===r2){ans=closed?`{${fmt(r1)}}`:'∅ — розв’язків немає';if(closed)segs=[[r1,r1]]}else{segs=[[r1,r2]];ans=closed?`[${fmt(r1)}; ${fmt(r2)}]`:`(${fmt(r1)}; ${fmt(r2)})`}}
  else{if(r1===r2&&closed){segs=[[lo,hi]];ans='(−∞; +∞) — будь-яке x'}else{segs=[[lo,r1],[r2,hi]];ans=closed?`(−∞; ${fmt(r1)}] ∪ [${fmt(r2)}; +∞)`:`(−∞; ${fmt(r1)}) ∪ (${fmt(r2)}; +∞)`}}
  segs.forEach(([p,q])=>{g+=`<line x1="${X(p)}" y1="${ny}" x2="${X(q)}" y2="${ny}" stroke="${C.ok}" stroke-width="6"/>`;
   [p,q].filter(v=>v===r1||v===r2).forEach(v=>g+=`<circle cx="${X(v)}" cy="${ny}" r="5.5" fill="${closed?C.ok:'#0e2833'}" stroke="${C.ok}" stroke-width="2.5"/>`)});
  $(root,'ig').innerHTML=g;
  const ps=v=>v===0?'x':v<0?`(x + ${fmt(-v)})`:`(x − ${fmt(v)})`;
  $(root,'if').innerHTML=a===b?`${ps(a)}² ${H[sg]} 0`:`${ps(a)}${ps(b)} ${H[sg]} 0`;
  $(root,'ib').innerHTML=S.map(s=>`<button data-s="${s}" style="${s===sg?'border-color:var(--ok);color:var(--ok)':''}">${H[s]} 0</button>`).join('');
  const ints=inside&&(r1<r2||closed)?(closed?r2-r1+1:Math.max(0,r2-r1-1)):null;
  $(root,'ii').innerHTML=`Відповідь: <b style="color:${C.ok}">${ans}</b>${ints!==null?`<br>Цілих розв’язків: ${ints}`:''}<br>
   <span class="mu">${inside?'«Менше нуля» — де парабола нижче осі: між коренями.':'«Більше нуля» — де парабола вище осі: зовні коренів.'} ${closed?'Знак нестрогий — корені входять, кружечки зафарбовані.':'Знак строгий — корені не входять.'}</span>`}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;sg=b.dataset.s;draw()});
 sliders(root,['ip','iq'],draw)}};

/* ---------- trapezoid area: two copies make a parallelogram ---------- */
const trap={name:'Площа трапеції',island:2,desc:'Дві однакові трапеції складаються в паралелограм з основою a + b. Покрути основи й висоту.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 200"><g id="tpg"></g></svg><div class="lab-btns"><button id="tpc">Показати копію</button></div>${slider('ta2','Нижня основа a',2,10,1,6)}${slider('tb2','Верхня основа b',1,8,1,3)}${slider('th2','Висота h',1,6,1,4)}<div class="lab-info" id="tpi"></div>`;
 let copy=false;
 function draw(){const a=val(root,'ta2'),b=val(root,'tb2'),h=val(root,'th2'),u=14,s=1.5,x0=12,y0=180;
  const P=(x,y)=>`${(x0+x*u).toFixed(1)},${(y0-y*u).toFixed(1)}`;
  let g=`<polygon points="${P(0,0)} ${P(a,0)} ${P(s+b,h)} ${P(s,h)}" fill="${C.a}" fill-opacity=".4" stroke="${C.a}" stroke-width="2"/>`;
  g+=`<line x1="${x0+s*u}" y1="${y0}" x2="${x0+s*u}" y2="${y0-h*u}" stroke="${C.ac}" stroke-dasharray="4 3" stroke-width="2"/><text x="${x0+s*u+4}" y="${y0-h*u/2}" fill="${C.ac}" font-size="12" font-weight="800">h</text>`;
  g+=`<text x="${x0+a*u/2}" y="${y0+14}" text-anchor="middle" fill="${C.a}" font-size="12" font-weight="800">a = ${a}</text><text x="${x0+(s+b/2)*u}" y="${y0-h*u-6}" text-anchor="middle" fill="${C.a}" font-size="12" font-weight="800">b = ${b}</text>`;
  if(copy){/* point reflection of the trapezoid about the midpoint of its right leg */
   g+=`<polygon points="${P(a,0)} ${P(a+b,0)} ${P(a+s+b,h)} ${P(s+b,h)}" fill="${C.b}" fill-opacity=".4" stroke="${C.b}" stroke-width="2"/>`;
   g+=`<line x1="${x0}" y1="${y0+22}" x2="${x0+(a+b)*u}" y2="${y0+22}" stroke="${C.lt}" stroke-width="2"/><line x1="${x0}" y1="${y0+17}" x2="${x0}" y2="${y0+27}" stroke="${C.lt}" stroke-width="2"/><line x1="${x0+(a+b)*u}" y1="${y0+17}" x2="${x0+(a+b)*u}" y2="${y0+27}" stroke="${C.lt}" stroke-width="2"/><text x="${x0+(a+b)*u/2}" y="${y0+40}" text-anchor="middle" fill="${C.lt}" font-size="12" font-weight="800">a + b = ${a+b}</text>`}
  $(root,'tpg').innerHTML=g;root.querySelector('svg').setAttribute('viewBox',`0 0 300 ${copy?226:200}`);
  $(root,'tpi').innerHTML=copy?`Дві трапеції = паралелограм: (a + b) · h = ${a+b} · ${h} = ${(a+b)*h}<br>Одна трапеція — половина: <b>S = ${(a+b)*h} : 2 = ${num((a+b)*h/2)}</b>`:
   `S = (a + b) / 2 · h = (${a} + ${b}) / 2 · ${h} = <b>${num((a+b)*h/2)}</b><br><span class="mu">Натисни «Показати копію» — побачиш, звідки ця формула.</span>`}
 $(root,'tpc').addEventListener('click',()=>{copy=!copy;$(root,'tpc').textContent=copy?'Сховати копію':'Показати копію';draw()});
 sliders(root,['ta2','tb2','th2'],draw)}};

/* ---------- circle area from sectors ---------- */
const sectors={name:'Круг із секторів',island:2,desc:'Розріж круг на сектори й склади їх «валетом». Чим більше секторів, тим ближче фігура до прямокутника πR × R.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 240"><g id="seg"></g></svg>${slider('sn','Секторів',4,40,2,8)}<div class="lab-info" id="sei"></div>`;
 sliders(root,['sn'],()=>{const n=val(root,'sn'),r=50,th=2*Math.PI/n,cols=[C.a,C.b];
  const sec=(ox,oy,a0)=>{let d=`M${ox.toFixed(1)} ${oy.toFixed(1)}`;const m=Math.max(4,Math.ceil(64/n));for(let k=0;k<=m;k++){const a=a0+th*k/m;d+=` L${(ox+r*Math.cos(a)).toFixed(1)} ${(oy+r*Math.sin(a)).toFixed(1)}`}return d+'Z'};
  let g='';for(let i=0;i<n;i++)g+=`<path d="${sec(70,62,i*th)}" fill="${cols[i%2]}" fill-opacity=".5" stroke="#0b222c" stroke-width=".8"/>`;
  g+=`<text x="200" y="58" fill="${C.mu}" font-size="13" font-weight="800">круг, R = 1</text><text x="200" y="78" fill="${C.mu}" font-size="13" font-weight="800">S = π ≈ 3,14</text>`;
  const w=r*Math.sin(th/2),x0=150-(n+1)*w/2,cy=180;
  for(let i=0;i<n;i++){const x=x0+w+i*w,down=i%2===0;g+=`<path d="${down?sec(x,cy-r/2,Math.PI/2-th/2):sec(x,cy+r/2,-Math.PI/2-th/2)}" fill="${cols[i%2]}" fill-opacity=".5" stroke="#0b222c" stroke-width=".8"/>`}
  g+=`<rect x="${150-Math.PI*r/2}" y="${cy-r/2}" width="${Math.PI*r}" height="${r}" fill="none" stroke="${C.lt}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  g+=`<text x="150" y="${cy+r/2+18}" text-anchor="middle" fill="${C.lt}" font-size="12" font-weight="800">πR</text><text x="${150-Math.PI*r/2-8}" y="${cy+4}" text-anchor="end" fill="${C.ac}" font-size="12" font-weight="800">R</text>`;
  $(root,'seg').innerHTML=g;
  const chordSum=n*2*Math.sin(th/2)/2;/* half the perimeter of the inscribed polygon, R = 1 */
  $(root,'sei').innerHTML=`${n} секторів. Нижній край «прямокутника» — половина кола: πR.<br>Якби сектори були трикутниками, довжина була б ${num(chordSum)} замість π ≈ 3,14 — що більше секторів, то ближче.<br><b>S = πR · R = πR²</b>`})}};

/* ---------- is the point on the graph? ---------- */
const onplot={name:'Чи на графіку точка?',island:1,desc:'Тягни точку по сітці. Підставляємо її x у формулу — якщо виходить її y, точка лежить на графіку.',
mount(root){
 const FS=[['y = 2x − 3',x=>2*x-3,x=>`2 · ${p(x)} − 3`],['y = x² − 2',x=>x*x-2,x=>`${p(x)}² − 2`],['y = −x + 4',x=>-x+4,x=>`−${p(x)} + 4`]];
 function p(v){return v<0?`(${num(v)})`:num(v)}
 root.innerHTML=`<svg class="lab-svg drag" viewBox="0 0 300 240"><g id="opg"></g></svg><div class="lab-btns" id="opb"></div><div class="lab-info" id="opi"></div>`;
 const svg=root.querySelector('svg'),u=20,ox=150,oy=120,X=x=>ox+x*u,Y=y=>oy-y*u;let fi=0,P={x:2,y:1};
 function draw(){const[name,f,sub]=FS[fi],fy=f(P.x),on=fy===P.y;
  let g=plane(300,240,u,ox,oy)+`<path d="${curve(f,X,Y,-7.6,7.6)}" stroke="${C.a}" stroke-width="3" fill="none"/>`;
  g+=`<line x1="${X(P.x)}" y1="${oy}" x2="${X(P.x)}" y2="${Y(P.y)}" stroke="${C.b}" stroke-dasharray="3 3"/><line x1="${ox}" y1="${Y(P.y)}" x2="${X(P.x)}" y2="${Y(P.y)}" stroke="${C.ac}" stroke-dasharray="3 3"/>`;
  if(!on&&Math.abs(fy)<7)g+=`<circle cx="${X(P.x)}" cy="${Y(fy)}" r="4" fill="${C.a}"/>`;
  g+=`<circle data-h="P" cx="${X(P.x)}" cy="${Y(P.y)}" r="12" fill="${on?C.ok:C.ac}" fill-opacity=".35" stroke="${on?C.ok:C.ac}" stroke-width="2.5" style="cursor:grab"/>`;
  g+=`<text x="${X(P.x)+14}" y="${Y(P.y)-10}" fill="${on?C.ok:C.tx}" font-size="12" font-weight="800">(${num(P.x)}; ${num(P.y)})</text>`;
  $(root,'opg').innerHTML=g;
  $(root,'opb').innerHTML=FS.map((F,i)=>`<button data-f="${i}" style="${i===fi?'border-color:var(--ok);color:var(--ok)':''}">${F[0]}</button>`).join('');
  $(root,'opi').innerHTML=`Точка (${num(P.x)}; ${num(P.y)}). Підставляємо x = ${num(P.x)}: ${sub(P.x)} = <b>${num(fy)}</b><br>
   ${on?`<b style="color:${C.ok}">${num(fy)} = ${num(P.y)} — точка лежить на графіку ✓</b>`:`<span style="color:${C.ac}">${num(fy)} ≠ ${num(P.y)} — точка не на графіку.</span> <span class="mu">На графіку над цим x лежить точка (${num(P.x)}; ${num(fy)}).</span>`}
   ${P.x===0?`<br><span class="mu">x = 0 — це перетин з віссю Oy.</span>`:''}${on&&P.y===0?`<br><span class="mu">y = 0 — x = ${num(P.x)} є нулем функції.</span>`:''}`}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(!b)return;fi=+b.dataset.f;draw()});
 drag(svg,(h,q)=>{P={x:Math.max(-7,Math.min(7,Math.round((q.x-ox)/u))),y:Math.max(-5,Math.min(5,Math.round((oy-q.y)/u)))};draw()});draw()}};

/* ---------- powers and logarithms as a chain of multiplications ---------- */
const powers={name:'Ланцюжок степенів',island:1,desc:'Степінь — скільки разів множимо, логарифм — скільки кроків зробили. Від’ємний показник — кроки назад, діленням.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 150"><g id="pwg"></g></svg>${slider('pa2','Основа a',2,5,1,2)}${slider('pn','Показник n',-3,6,1,5)}<div class="lab-info" id="pwi"></div>`;
 const fmt=(a,k)=>k>=0?String(a**k):`1/${a**(-k)}`;
 sliders(root,['pa2','pn'],()=>{const a=val(root,'pa2'),n=val(root,'pn'),m=Math.abs(n),step=Math.min(44,260/Math.max(1,m)),x0=150-step*m/2,y=85;
  let g='';for(let i=0;i<=m;i++){const k=n>=0?i:-i,x=x0+i*step,last=i===m,v=fmt(a,k);
   g+=`<circle cx="${x}" cy="${y}" r="${step>36?18:15}" fill="#173a48" stroke="${last?C.ok:C.a}" stroke-width="2"/><text x="${x}" y="${y+4}" text-anchor="middle" fill="${last?C.ok:C.tx}" font-size="${v.length>4?8:v.length>2?10:13}" font-weight="800">${v}</text>`;
   g+=`<text x="${x}" y="${y+36}" text-anchor="middle" fill="${C.mu}" font-size="10" font-weight="800">${a}${k<0?'⁻':''}${String(Math.abs(k)).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}</text>`;
   if(i<m)g+=`<text x="${x+step/2}" y="${y-26}" text-anchor="middle" fill="${C.lt}" font-size="11" font-weight="800">${n>=0?'×':'÷'}${a}</text>`}
  $(root,'pwg').innerHTML=g;const v=fmt(a,n),sup=String(Math.abs(n)).split('').map(d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('');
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
 function draw(){CT[sh].forEach(([id])=>S[id]=val(root,id));let g='',info='';
  if(sh<2){const a=S.na,b=sh?S.nb:a,c=sh?S.nc:a,W=2*a+2*b,H=c+2*b,u=Math.min(280/W,224/H),x0=150-W*u/2,y0=120-H*u/2;
   const ac=a*c,ab=a*b,bc=b*c;
   g+=R_(x0+b*u,y0,a*u,b*u,C.a,ab)+R_(x0,y0+b*u,b*u,c*u,C.d,bc)+R_(x0+b*u,y0+b*u,a*u,c*u,C.b,ac)+R_(x0+(a+b)*u,y0+b*u,b*u,c*u,C.d,bc)+R_(x0+(a+2*b)*u,y0+b*u,a*u,c*u,C.b,ac)+R_(x0+b*u,y0+(b+c)*u,a*u,b*u,C.a,ab);
   const S_=2*(ab+bc+ac);
   info=sh?`Три пари однакових граней: <b style="color:${C.a}">2·${ab}</b> + <b style="color:${C.d}">2·${bc}</b> + <b style="color:${C.b}">2·${ac}</b> = <b>${S_}</b><br><span class="mu">S = 2(ab + bc + ac). Об’єм для порівняння: abc = ${a*b*c}.</span>`
    :`Шість однакових квадратів по ${a}² = ${a*a}: S = 6 · ${a*a} = <b>${S_}</b><br><span class="mu">Об’єм для порівняння: ${a}³ = ${a*a*a} — це кубики, а не квадратики.</span>`}
  else{const R=S.nR,h=S.nh,L=2*Math.PI*R,W=Math.max(L,2*R),H=h+4*R,u=Math.min(284/W,224/H),x0=150-L*u/2,y0=120-H*u/2,cx=150;
   g+=`<circle cx="${cx}" cy="${(y0+R*u).toFixed(1)}" r="${(R*u).toFixed(1)}" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/>`+R_(x0,y0+2*R*u,L*u,h*u,C.b,`${2*R*h}π`)+
    `<circle cx="${cx}" cy="${(y0+(3*R+h)*u).toFixed(1)}" r="${(R*u).toFixed(1)}" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/>`;
   info=`Бічна поверхня — прямокутник <b>2πR × h</b> = 2π·${R}·${h} = <b style="color:${C.b}">${2*R*h}π</b> ≈ ${num(r2(2*R*h*Math.PI))}<br>
    Дві основи: 2 · πR² = <b style="color:${C.a}">${2*R*R}π</b>. Повна поверхня: <b>${2*R*h+2*R*R}π</b><br><span class="mu">Довжина прямокутника — це обвід круга: 2π·${R} ≈ ${num(r2(L))}.</span>`}
  $(root,'ng').innerHTML=g;$(root,'ni').innerHTML=info}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(!b)return;sh=+b.dataset.n;ctrls()});ctrls()}};

/* ---------- meeting and catching up on a road ---------- */
const meet={name:'Назустріч і навздогін',island:3,desc:'Рухай повзунок часу й дивись на відстань між мандрівниками: вона зменшується на швидкість зближення щогодини.',
mount(root){
 let mode=0;
 root.innerHTML=`<div class="seg" id="mtm"></div><svg class="lab-svg" viewBox="0 0 300 150"><g id="mtg"></g></svg>${slider('mv1','v₁ (жовтий), км/год',5,30,5,20)}${slider('mv2','v₂ (блакитний), км/год',5,30,5,25)}${slider('md','Відстань, км',10,90,10,90)}${slider('mt','Час, год',0,5,0.25,1)}<div class="lab-info" id="mti"></div>`;
 function draw(){const v1=val(root,'mv1'),v2=val(root,'mv2'),d=val(root,'md');let t=val(root,'mt');
  $(root,'mtm').innerHTML=['Назустріч','Навздогін'].map((n,i)=>`<button data-m="${i}" class="${i===mode?'on':''}">${n}</button>`).join('');
  const vz=mode?v1-v2:v1+v2,tm=vz>0?d/vz:Infinity,tt=Math.min(t,tm);
  const span=mode?d+v2*5:d,u=260/span,X=x=>20+x*u;
  const a=v1*tt,b=mode?d+v2*tt:d-v2*tt,gap=Math.abs(b-a);
  let g=`<rect x="14" y="88" width="272" height="14" rx="7" fill="#173a48" stroke="${C.ln}" stroke-width="2"/>`;
  g+=`<line x1="${X(Math.min(a,b))}" y1="70" x2="${X(Math.max(a,b))}" y2="70" stroke="${C.lt}" stroke-width="2"/>`+(gap>0.01?`<text x="${(X(a)+X(b))/2}" y="62" text-anchor="middle" fill="${C.lt}" font-size="12" font-weight="800">${num(r2(gap))} км</text>`:'');
  g+=`<circle cx="${X(a)}" cy="95" r="9" fill="${C.a}" stroke="${C.tx}" stroke-width="2"/><circle cx="${X(b)}" cy="95" r="9" fill="${C.b}" stroke="${C.tx}" stroke-width="2"/>`;
  g+=`<text x="${X(0)}" y="128" text-anchor="middle" fill="${C.mu}" font-size="11" font-weight="800">старт</text><text x="${X(d)}" y="128" text-anchor="middle" fill="${C.mu}" font-size="11" font-weight="800">${d} км</text>`;
  $(root,'mtg').innerHTML=g;
  const met=vz>0&&t>=tm-1e-9,tStr=x=>`${num(r2(x))} год${Number.isInteger(x*60)&&!Number.isInteger(x)?` (${x*60} хв)`:''}`;
  $(root,'mti').innerHTML=`Швидкість зближення: ${mode?`${v1} − ${v2}`:`${v1} + ${v2}`} = <b>${vz}</b> км/год<br>`+
   (vz<=0?`<span style="color:${C.ac}">Жовтий не швидший за блакитного — відстань не зменшується, він не наздожене.</span>`:
   (met?`<b style="color:${C.ok}">${mode?'Наздогнав':'Зустрілись'} через ${d} : ${vz} = ${tStr(tm)}</b>${t>tm+1e-9?`<br><span class="mu">Далі відстань уже нуль — вони разом.</span>`:''}`:`Через ${num(t)} год відстань: ${d} − ${vz} · ${num(t)} = <b>${num(r2(d-vz*t))}</b> км`))}
 root.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;mode=+b.dataset.m;if(mode){$(root,'mv1').value=15;$(root,'mv2').value=5;$(root,'md').value=10}else{$(root,'mv1').value=20;$(root,'mv2').value=25;$(root,'md').value=90}draw()});
 sliders(root,['mv1','mv2','md','mt'],draw)}};

/* ---------- two pipes filling a pool ---------- */
const pool={name:'Дві труби',island:3,desc:'Кожна труба щогодини наповнює свою частинку басейну. Разом частинки додаються — і басейн повний швидше, ніж від будь-якої труби окремо.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 150"><g id="plg"></g></svg>${slider('pt1','Перша сама, год',2,12,1,6)}${slider('pt2','Друга сама, год',2,12,1,3)}${slider('ph','Минуло годин',0,6,0.5,1)}<div class="lab-info" id="pli"></div>`;
 const gcd=(a,b)=>b?gcd(b,a%b):a,F=(p,q)=>{const g=gcd(p,q);p/=g;q/=g;return q===1?String(p):`${p}/${q}`};
 sliders(root,['pt1','pt2','ph'],()=>{const T1=val(root,'pt1'),T2=val(root,'pt2'),h=val(root,'ph'),L=T1*T2/gcd(T1,T2);
  const f1=h/T1,f2=h/T2,tot=f1+f2,full=tot>=1,s=full?1/tot:1,w=260,x0=20,y0=40,H=60;
  let g=`<rect x="${x0}" y="${y0}" width="${w}" height="${H}" rx="6" fill="#173a48" stroke="${C.tx}" stroke-width="2"/>`;
  g+=`<rect x="${x0}" y="${y0}" width="${(w*f1*s).toFixed(1)}" height="${H}" fill="${C.a}" fill-opacity=".6"/><rect x="${(x0+w*f1*s).toFixed(1)}" y="${y0}" width="${(w*f2*s).toFixed(1)}" height="${H}" fill="${C.b}" fill-opacity=".6"/>`;
  if(L<=60)for(let i=1;i<L;i++)g+=`<line x1="${(x0+w*i/L).toFixed(1)}" y1="${y0}" x2="${(x0+w*i/L).toFixed(1)}" y2="${y0+H}" stroke="${C.ln}" stroke-width="1"/>`;
  g+=`<text x="150" y="125" text-anchor="middle" fill="${full?C.ok:C.tx}" font-size="13" font-weight="800">${full?'басейн повний':`наповнено ${num(r2(tot*100))}%`}</text>`;
  $(root,'plg').innerHTML=g;const tt=T1*T2/(T1+T2);
  $(root,'pli').innerHTML=`За годину: <b style="color:${C.a}">1/${T1}</b> + <b style="color:${C.b}">1/${T2}</b> = ${L/T1}/${L} + ${L/T2}/${L} = <b>${F(L/T1+L/T2,L)}</b> басейну<br>
   Разом увесь басейн за 1 : ${F(L/T1+L/T2,L)} = <b style="color:${C.ok}">${F(T1*T2,T1+T2)} год</b>${Number.isInteger(tt)?'':` ≈ ${num(r2(tt))} год`}
   <br><span class="mu">Найшвидша сама — ${Math.min(T1,T2)} год. Разом швидше.</span>`});
 }};

/* ---------- urn: exact probability vs. frequency in many draws ---------- */
const urn={name:'Мішечок з кульками',island:3,desc:'Ймовірність — частка сприятливих серед усіх. Потягни кульку багато разів — частота наблизиться до ймовірності.',
mount(root){
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 130"><g id="ug"></g></svg>${slider('ur','Червоних',1,15,1,5)}${slider('ub','Синіх',1,15,1,15)}
  <div class="lab-btns"><button id="u1">Витягти 1</button><button id="u100">Витягти 100</button><button id="u0">Скинути</button></div><div class="lab-info" id="ui"></div>`;
 let n=0,hit=0,last=-1;const gcd=(a,b)=>b?gcd(b,a%b):a;
 function draw(){const r=val(root,'ur'),b=val(root,'ub'),N=r+b,per=Math.min(15,N),rad=N>15?8:9;let g='';
  for(let i=0;i<N;i++){const sp=2*rad+3,cx=150-(per-1)*sp/2+(i%per)*sp,cy=30+Math.floor(i/per)*(2*rad+8);
   g+=`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="${i<r?C.ac:C.b}" fill-opacity=".85"${i===last?` stroke="${C.lt}" stroke-width="3"`:''}/>`}
  $(root,'ug').innerHTML=g;const d=gcd(r,N);
  $(root,'ui').innerHTML=`P(червона) = ${r} / (${r} + ${b}) = ${r}/${N}${d>1?` = ${r/d}/${N/d}`:''} ≈ <b>${num(r2(r/N))}</b><br>`+
   (n?`Витягли ${n} ${n%10===1&&n%100!==11?'раз':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'рази':'разів'}, червоних ${hit}: частота ${hit}/${n} ≈ <b style="color:${C.ok}">${num(r2(hit/n))}</b>`:'<span class="mu">Потягни кульки — і порівняй частоту з ймовірністю.</span>')}
 function pull(k){const r=val(root,'ur'),N=r+val(root,'ub');for(let i=0;i<k;i++){last=Math.floor(Math.random()*N);n++;if(last<r)hit++}draw()}
 root.querySelector('#u1').onclick=()=>pull(1);root.querySelector('#u100').onclick=()=>pull(100);root.querySelector('#u0').onclick=()=>{n=hit=0;last=-1;draw()};
 sliders(root,['ur','ub'],()=>{n=hit=0;last=-1;draw()})}};

/* ---------- mean, median, mode on a dot plot ---------- */
const stats={name:'Середнє, медіана, мода',island:3,desc:'Змінюй п’ять чисел. Середнє — точка рівноваги, медіана — посередині впорядкованого ряду, мода — найвища купка.',
mount(root){
 const ids=['x1','x2','x3','x4','x5'],init=[2,2,3,5,8];
 root.innerHTML=`<svg class="lab-svg" viewBox="0 0 300 150"><g id="stg"></g></svg>${ids.map((id,i)=>slider(id,'Число '+(i+1),0,10,1,init[i])).join('')}<div class="lab-info" id="sti"></div>`;
 sliders(root,ids,()=>{const v=ids.map(id=>val(root,id)),s=[...v].sort((a,b)=>a-b),sum=v.reduce((a,b)=>a+b,0),mean=sum/5,med=s[2];
  const cnt={};v.forEach(x=>cnt[x]=(cnt[x]||0)+1);const mx=Math.max(...Object.values(cnt)),modes=mx>1?Object.keys(cnt).filter(k=>cnt[k]===mx).map(Number).sort((a,b)=>a-b):[];
  const X=x=>25+x*25,y0=110;let g=`<line x1="15" y1="${y0}" x2="285" y2="${y0}" stroke="${C.mu}" stroke-width="2"/>`;
  for(let x=0;x<=10;x++)g+=`<line x1="${X(x)}" y1="${y0}" x2="${X(x)}" y2="${y0+5}" stroke="${C.mu}"/><text x="${X(x)}" y="${y0+18}" text-anchor="middle" fill="${C.mu}" font-size="10" font-weight="800">${x}</text>`;
  const st={};v.forEach(x=>{const k=st[x]=(st[x]||0)+1;g+=`<circle cx="${X(x)}" cy="${y0-k*18+6}" r="8" fill="${modes.includes(x)?C.a:C.b}" fill-opacity=".85"/>`});
  g+=`<polygon points="${X(mean)},${y0+2} ${X(mean)-9},${y0+16} ${X(mean)+9},${y0+16}" fill="${C.ok}"/><line x1="${X(med)}" y1="14" x2="${X(med)}" y2="${y0}" stroke="${C.lt}" stroke-width="2" stroke-dasharray="4 3"/><text x="${X(med)}" y="12" text-anchor="middle" fill="${C.lt}" font-size="10" font-weight="800">медіана</text>`;
  $(root,'stg').innerHTML=g;
  $(root,'sti').innerHTML=`Впорядковано: ${s.map((x,i)=>i===2?`<b style="color:${C.lt}">${x}</b>`:x).join(', ')} → медіана <b style="color:${C.lt}">${med}</b><br>
   Середнє: ${sum} : 5 = <b style="color:${C.ok}">${num(r2(mean))}</b> <span class="mu">(трикутник — точка рівноваги)</span><br>
   Мода: ${modes.length?`<b style="color:${C.a}">${modes.join(' і ')}</b> — ${mx} ${mx<5?'рази':'разів'}`:'<span class="mu">немає — усі числа різні</span>'}`})}};

return {parabola,line,unit,pyth,angles,circle,solids,percent,balance,tarea,midline,ratio,square,hundred,radian,ineq,trap,sectors,onplot,powers,nets,meet,pool,urn,stats};
})();
