/* Mathland lessons: each level is split into concepts ("кроки").
   A concept = comic with a visual derivation -> key formula -> optional lab -> its own tasks.
   tasks: indexes into the level's tasks in islands.js (ids stay <levelId>_<index>).
   Concept ids are stored in S.kc / S.seen: never rename them. */
const K=(()=>{
const C={tx:'#eef5f6',mu:'#8fb0b8',a:'#ffd166',b:'#5fd4e6',c:'#b9a6ff',d:'#7ee08a',ac:'#ff5a4e',lt:'#fff3c4',ln:'#21495a',f:'#173a48'};
const svg=(inner,h=200)=>`<svg class="cm-art" viewBox="0 0 320 ${h}" aria-hidden="true">${inner}</svg>`;
const pts=p=>p.map(q=>q.join(',')).join(' ');
const poly=(p,o={})=>`<polygon points="${pts(p)}" fill="${o.fill||C.f}" fill-opacity="${o.op??1}" stroke="${o.stroke||C.tx}" stroke-width="${o.w||2.5}" stroke-linejoin="round"${o.dash?' stroke-dasharray="6 5"':''}${o.cls?` class="${o.cls}"`:''}/>`;
const line=(p,q,o={})=>`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${o.col||C.tx}" stroke-width="${o.w||2.5}" stroke-linecap="round"${o.dash?' stroke-dasharray="6 5"':''}${o.cls?` class="${o.cls}"`:''}/>`;
const txt=(x,y,t,o={})=>`<text x="${x}" y="${y}" text-anchor="${o.anchor||'middle'}" fill="${o.col||C.tx}" font-size="${o.size||14}" font-weight="${o.weight||800}"${o.cls?` class="${o.cls}"`:''}>${t}</text>`;
const dot=(p,col)=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${col||C.tx}"/>`;
/* angle wedge at P between rays P->Q and P->R (screen coordinates) */
function ang(P,Q,R,r,col,o={}){const a1=Math.atan2(Q[1]-P[1],Q[0]-P[0]),a2=Math.atan2(R[1]-P[1],R[0]-P[0]);
 const cross=(Q[0]-P[0])*(R[1]-P[1])-(Q[1]-P[1])*(R[0]-P[0]);
 let g=`<path d="M${P[0]} ${P[1]} L${(P[0]+r*Math.cos(a1)).toFixed(1)} ${(P[1]+r*Math.sin(a1)).toFixed(1)} A${r} ${r} 0 0 ${cross>0?1:0} ${(P[0]+r*Math.cos(a2)).toFixed(1)} ${(P[1]+r*Math.sin(a2)).toFixed(1)} Z" fill="${col}" fill-opacity=".45" stroke="${col}" stroke-width="1.5"${o.cls?` class="${o.cls}"`:''}/>`;
 if(o.label){let d=a2-a1;if(cross>0&&d<0)d+=2*Math.PI;if(cross<0&&d>0)d-=2*Math.PI;const m=a1+d/2,L=r+(o.off||11);
  g+=txt((P[0]+L*Math.cos(m)).toFixed(1),(P[1]+L*Math.sin(m)+5).toFixed(1),o.label,{col,size:o.size||15,cls:o.cls})}
 return g}
const right=(P,Q,R,s=11)=>{/* right-angle mark at P */const u=[(Q[0]-P[0]),(Q[1]-P[1])],v=[(R[0]-P[0]),(R[1]-P[1])],nu=Math.hypot(...u),nv=Math.hypot(...v);
 const a=[P[0]+u[0]/nu*s,P[1]+u[1]/nu*s],b=[P[0]+v[0]/nv*s,P[1]+v[1]/nv*s],c=[a[0]+v[0]/nv*s,a[1]+v[1]/nv*s];
 return `<polyline points="${pts([a,c,b])}" fill="none" stroke="${C.tx}" stroke-width="1.5"/>`};
const tick=(P,Q,n=1)=>{/* equal-length marks in the middle of PQ */const m=[(P[0]+Q[0])/2,(P[1]+Q[1])/2],d=[Q[0]-P[0],Q[1]-P[1]],L=Math.hypot(...d),u=[d[0]/L,d[1]/L],nn=[-u[1]*6,u[0]*6];
 let g='';for(let k=0;k<n;k++){const o=(k-(n-1)/2)*5;g+=line([m[0]+u[0]*o-nn[0],m[1]+u[1]*o-nn[1]],[m[0]+u[0]*o+nn[0],m[1]+u[1]*o+nn[1]],{w:2,col:C.lt})}return g};
/* big formula lines centred in a panel */
const eq=(lines,h=200)=>{const n=lines.length,step=Math.min(40,(h-40)/n),y0=h/2-(n-1)*step/2+8;
 return svg(lines.map((l,i)=>txt(160,y0+i*step,l[0],{size:l[1]||22,col:l[2]||C.tx,cls:l[3]})).join(''),h)};
return {C,svg,poly,line,txt,dot,ang,right,tick,eq};
})();

const LESSONS=(()=>{
const {C,svg,poly,line,txt,dot,ang,right,tick,eq}=K;
const sc=(L,R,o)=>svg(DRAW.scales(L,R,o));
const NEW={cls:'cm-new'};

/* ================= a1: Лінійні рівняння ================= */
const a1={intro:'Острів Рівноваги починається з терезів. Кожне рівняння — це терези, а розв’язати його означає дізнатися, скільки важить x. Підемо по кроках.',
concepts:[
{id:'a1.balance',name:'Рівняння — це терези',short:'те саме з обох боків',
 f:'Що робиш з однією частиною — роби і з іншою',
 how:['Можна додати або відняти одне й те саме число з обох боків.','Можна помножити чи поділити обидві частини на одне й те саме число (крім нуля).','«Перенести зі зміною знака» — це скорочений запис: ми відняли (або додали) те саме з обох боків.'],
 trap:'Переносячи доданок через «=», не забудь змінити знак: 3x − 7 = 11 ⇒ 3x = 11 + 7.',
 lab:'balance',tasks:[0,6,4,9],
 comic:[
  {art:sc({x:3,n:2},{x:0,n:11}),t:'<b>3x + 2 = 11.</b> Ліворуч — три однакові коробки з невідомою вагою x і дві гирі по 1. Праворуч — 11 гир. Терези в рівновазі.'},
  {art:sc({x:3,n:2,gn:2},{x:0,n:11,gn:2}),t:'Знімемо по 2 гирі <b>з обох</b> шальок. Ваги стало менше однаково з двох боків — рівновага не зламалась. Лишилось <b>3x = 9</b>.'},
  {art:sc({x:3,n:0},{x:0,n:9},{groups:3}),t:'Три однакові коробки важать як 9 гир. Розділимо обидві шальки на 3 рівні частини.'},
  {art:sc({x:1,n:0},{x:0,n:3}),t:'Одна коробка важить як 3 гирі. <b>x = 3.</b> Перевірка: 3 · 3 + 2 = 11 ✓'},
  {art:eq([['3x + 2 = 11',24],['3x = 11 − 2',24,C.lt,'cm-new'],['x = 9 : 3 = 3',24,C.d,'cm-new']]),ada:1,t:'На папері ми не малюємо терези, а пишемо коротко: «переносимо 2 праворуч зі зміною знака». Насправді це те саме — зняли по 2 з обох боків.'}
 ]},
{id:'a1.both',name:'x з обох боків',short:'збери x разом',
 f:'ax + b = cx + d &nbsp;⇒&nbsp; (a − c)x = d − b',
 how:['Спершу збери всі x в одній частині, а числа — в іншій.','Зручно збирати x там, де їх більше, — тоді коефіцієнт буде додатним.','Кожен доданок, що «переходить» через «=», змінює знак.'],
 trap:'Коли переносиш x, теж міняй знак: 5x = 2x + 6 ⇒ 5x − 2x = 6, а не 5x + 2x.',
 lab:'balance',tasks:[5,10],
 comic:[
  {art:sc({x:4,n:1},{x:2,n:7}),t:'<b>4x + 1 = 2x + 7.</b> Тепер коробки є на обох шальках. Що робити?'},
  {art:sc({x:4,n:1,gx:2},{x:2,n:7,gx:2}),t:'Те саме, що з гирями: знімемо по <b>2 коробки</b> з обох боків. Вийшло <b>2x + 1 = 7</b>.'},
  {art:sc({x:2,n:1,gn:1},{x:0,n:7,gn:1}),t:'Далі вже знайомо: знімаємо по 1 гирі — <b>2x = 6</b>.'},
  {art:sc({x:1,n:0},{x:0,n:3}),t:'Ділимо навпіл: <b>x = 3</b>. Перевірка: 4 · 3 + 1 = 13 і 2 · 3 + 7 = 13 ✓'},
  {art:eq([['4x + 1 = 2x + 7',22],['4x − 2x = 7 − 1',22,C.lt,'cm-new'],['2x = 6  ⇒  x = 3',22,C.d,'cm-new']]),ada:1,t:'Записуємо коротко: x — ліворуч, числа — праворуч, кожен перенесений доданок змінює знак.'}
 ]},
{id:'a1.brackets',name:'Розкриваємо дужки',short:'a(b + c) = ab + ac',
 f:'a(b + c) = ab + ac &nbsp;&nbsp; −(b − c) = −b + c',
 how:['Число перед дужками множиться на кожен доданок у дужках.','Мінус перед дужками змінює знак кожного доданка.','Спершу розкрий дужки — далі звичайне рівняння.'],
 trap:'2(x − 3) = 2x − 6, а не 2x − 3: двійка множиться і на x, і на 3.',
 tasks:[1,7],
 comic:[
  {art:svg(groupArt(2)),t:'<b>2(x + 3)</b> — це дві однакові «посилки», у кожній коробка x і 3 гирі.'},
  {art:svg(groupArt(2,true)),t:'Висипемо обидві посилки разом: <b>2 коробки і 6 гир</b>. Тобто 2(x + 3) = 2x + 6. Двійка подіяла на <b>кожен</b> доданок.'},
  {art:svg(areaArt()),t:'Ще наочніше — прямокутник. Висота 2, довжина x + 3. Його площа складається з двох частин: 2 · x і 2 · 3.'},
  {art:eq([['−2(x − 1)',26],['= (−2) · x + (−2) · (−1)',19,C.lt,'cm-new'],['= −2x + 2',26,C.d,'cm-new']]),ada:1,t:'З мінусом так само: −2 множиться на кожен доданок. А мінус на мінус дає плюс — тому в кінці +2.'}
 ]},
{id:'a1.fractions',name:'Дроби й пропорції',short:'a/b = c/d ⇒ ad = bc',
 f:`${fr("a","b")} = ${fr("c","d")} &nbsp;⇒&nbsp; ad = bc &nbsp; (b, d ≠ 0)`,
 how:['Якщо в рівнянні дроби, помнож обидві частини на спільний знаменник — дроби зникнуть.','Пропорцію розв’язують «навхрест»: добуток крайніх = добутку середніх.','Наприкінці перевір, що знаменник не став нулем.'],
 trap:'Знаменники не додаються: x/4 + x/6 ≠ x/10. Зведи до спільного знаменника 12.',
 tasks:[2,3,8],
 comic:[
  {art:eq([[`${'x'}/4 + x/6 = 5`,26]]),t:'<b>x/4 + x/6 = 5.</b> Дроби заважають. Позбудемось їх тим самим правилом терезів.'},
  {art:eq([['12 · (x/4 + x/6) = 12 · 5',20],['3x + 2x = 60',24,C.lt,'cm-new']]),t:'Помножимо <b>обидві</b> частини на 12 — це спільний знаменник 4 і 6. 12 : 4 = 3, 12 : 6 = 2.'},
  {art:eq([['5x = 60',26],['x = 12',28,C.d,'cm-new']]),t:'Дробів більше немає — звичайне лінійне рівняння. <b>x = 12.</b>'},
  {art:svg(crossArt()),t:'Пропорція <b>a/b = c/d</b>. Помножимо обидві частини на b · d: ліворуч b скоротиться, праворуч d. Лишиться <b>a · d = c · b</b> — звідси правило «навхрест».'},
  {art:eq([['3/x = 6/10',24],['3 · 10 = 6 · x',22,C.lt,'cm-new'],['x = 30 : 6 = 5',24,C.d,'cm-new']]),ada:1,t:'Ось і все: множимо навхрест і розв’язуємо. Перевір себе: 3/5 = 6/10 ✓'}
 ]}
]};
function groupArt(n,merged){let g='';
 if(!merged){for(let k=0;k<n;k++){const x0=40+k*130;g+=`<rect x="${x0}" y="40" width="110" height="110" rx="14" fill="none" stroke="${C.mu}" stroke-width="2" stroke-dasharray="6 5"/>`;
  g+=DRAW.box(x0+16,70,C.a)+[0,1,2].map(j=>DRAW.weight(x0+52+j*18,78)).join('');g+=txt(x0+55,135,'x + 3',{col:C.mu,size:14})}
  g+=txt(20,105,'2 ×',{size:18,anchor:'start',col:C.lt});return g}
 g+=[0,1].map(j=>DRAW.box(70+j*30,80,C.a)).join('')+[0,1,2,3,4,5].map(j=>DRAW.weight(150+j*20,88)).join('');
 g+=txt(160,150,'2x + 6',{size:24,col:C.lt,cls:'cm-new'});return g}
function areaArt(){const x0=40,y0=60,h=70,wx=140,w3=90;
 return `<rect x="${x0}" y="${y0}" width="${wx}" height="${h}" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/>
 <rect x="${x0+wx}" y="${y0}" width="${w3}" height="${h}" fill="${C.b}" fill-opacity=".3" stroke="${C.b}" stroke-width="2"/>
 ${txt(x0+wx/2,y0+h/2+6,'2 · x',{col:C.a,size:18})}${txt(x0+wx+w3/2,y0+h/2+6,'2 · 3',{col:C.b,size:18})}
 ${txt(x0+wx/2,y0-10,'x',{col:C.mu})}${txt(x0+wx+w3/2,y0-10,'3',{col:C.mu})}${txt(x0-12,y0+h/2+5,'2',{col:C.mu})}
 ${txt(160,175,'2(x + 3) = 2x + 6',{size:18,col:C.lt,cls:'cm-new'})}`}
function crossArt(){return txt(95,80,'a',{size:30})+line([75,95],[115,95],{w:2})+txt(95,125,'b',{size:30})+txt(160,108,'=',{size:28})+
 txt(225,80,'c',{size:30})+line([205,95],[245,95],{w:2})+txt(225,125,'d',{size:30})+
 `<path d="M108 72 L212 118" stroke="${C.ac}" stroke-width="3" class="cm-new" stroke-linecap="round"/><path d="M108 118 L212 72" stroke="${C.b}" stroke-width="3" class="cm-new" stroke-linecap="round"/>`+
 txt(160,172,'a · d = b · c',{size:22,col:C.lt,cls:'cm-new'})}

/* ================= c1: Трикутники ================= */
const A=[30,180],B=[270,180],Cc=[120,72],Lf=[4,72],Rt=[316,72];
const triBase=(o={})=>poly([A,B,Cc],o);
const c1={intro:'Трикутник — найпростіша фігура, але з нього складається вся геометрія. Тут п’ять ідей, і кожну ми не заучимо, а побачимо, звідки вона береться.',
concepts:[
{id:'c1.sum',name:'Сума кутів — 180°',short:'α + β + γ = 180°',
 f:'α + β + γ = 180°',
 how:['Третій кут = 180° − (сума двох відомих).','У рівнобедреному трикутнику кути при основі рівні.','Зовнішній кут дорівнює сумі двох внутрішніх, не суміжних з ним.'],
 trap:'Знайшовши суму двох кутів, не зупиняйся: питають третій кут, а не суму.',
 lab:'angles',tasks:[1,4,6],
 comic:[
  {art:svg(triBase()+ang(A,B,Cc,30,C.a,{label:'α'})+ang(B,A,Cc,30,C.b,{label:'β'})+ang(Cc,A,B,30,C.c,{label:'γ'})),t:'Візьмемо будь-який трикутник із кутами α, β і γ. Чому їхня сума <b>завжди</b> 180° — хоч який трикутник намалюй?'},
  {art:svg(triBase()+ang(A,B,Cc,30,C.a,{label:'α'})+ang(B,A,Cc,30,C.b,{label:'β'})+ang(Cc,A,B,30,C.c,{label:'γ'})+line(Lf,Rt,{col:C.lt,dash:1,cls:'cm-new'})),t:'Проведемо через верхню вершину пряму, <b>паралельну</b> основі.'},
  {art:svg(triBase()+ang(A,B,Cc,30,C.a,{label:'α'})+ang(B,A,Cc,30,C.b,{label:'β'})+line(Lf,Rt,{col:C.lt,dash:1})+ang(Cc,Lf,A,40,C.a,{label:'α',cls:'cm-new'})+ang(Cc,A,B,40,C.c,{label:'γ'})+ang(Cc,Rt,B,40,C.b,{label:'β',cls:'cm-new'})),t:'При паралельних прямих різносторонні кути рівні. Тож кут α «переїжджає» нагору ліворуч, а β — праворуч.'},
  {art:svg(line(Lf,Rt,{col:C.lt})+ang(Cc,Lf,A,44,C.a,{label:'α'})+ang(Cc,A,B,44,C.c,{label:'γ'})+ang(Cc,Rt,B,44,C.b,{label:'β'})+poly([A,B,Cc],{fill:'none',stroke:C.mu,w:1.5,op:0})+txt(160,40,'α + γ + β = 180°',{size:22,col:C.lt,cls:'cm-new'})),t:'Біля вершини три кути разом лягли на пряму лінію — це розгорнутий кут, <b>180°</b>. А це ті самі три кути трикутника!'},
  {art:svg(poly([[20,165],[210,165],[95,60]])+line([210,165],[312,165],{col:C.mu,dash:1})+ang([20,165],[210,165],[95,60],30,C.a,{label:'α'})+ang([95,60],[20,165],[210,165],30,C.c,{label:'γ'})+ang([210,165],[95,60],[20,165],24,C.b,{label:'β',size:13})+ang([210,165],[312,165],[95,60],34,C.ac,{label:'δ',cls:'cm-new'})+txt(160,194,'δ = 180° − β = α + γ',{size:15,col:C.ac})),ada:1,t:'Бонус. Продовжимо основу — вийде <b>зовнішній кут</b> δ. Він доповнює β до 180°, отже δ = α + γ: дорівнює сумі двох інших кутів.'},
  {art:svg(poly([[60,170],[260,170],[160,40]])+tick([60,170],[160,40])+tick([260,170],[160,40])+ang([60,170],[260,170],[160,40],30,C.b,{label:'40°',size:13,off:16})+ang([260,170],[60,170],[160,40],30,C.b,{label:'40°',size:13,off:16})+ang([160,40],[60,170],[260,170],26,C.c,{label:'?',cls:'cm-new'})),ada:1,t:'У <b>рівнобедреному</b> трикутнику бічні сторони рівні, а кути при основі — теж рівні. Якщо один 40°, то й другий 40°, а кут при вершині: 180° − 80° = <b>100°</b>.'}
 ]},
{id:'c1.area',name:'Площа трикутника',short:'S = ½ · a · h',
 f:`S = ${fr(1,2)} · a · h &nbsp;&nbsp; прямокутний: S = ${fr(1,2)} · a · b`,
 how:['h — висота: перпендикуляр з вершини на сторону a (або на її продовження).','У прямокутному трикутнику катети — це і є основа й висота.','Площа рахується в квадратних одиницях.'],
 trap:'Не забувай ½: a · h — це площа прямокутника, а трикутник — рівно його половина.',
 lab:'tarea',tasks:[2,5],
 comic:[
  {art:svg(poly([[40,165],[240,165],[170,45]])+line([170,45],[170,165],{col:C.lt,dash:1,cls:'cm-new'})+right([170,165],[240,165],[170,45])+txt(140,188,'a',{col:C.a,size:16})+txt(182,110,'h',{col:C.lt,size:16})),t:'Трикутник з основою <b>a</b>. Висота <b>h</b> — перпендикуляр з вершини на основу.'},
  {art:svg(`<rect x="40" y="45" width="200" height="120" fill="none" stroke="${C.mu}" stroke-width="2" stroke-dasharray="6 5" class="cm-new"/>`+poly([[40,165],[240,165],[170,45]])+line([170,45],[170,165],{col:C.lt,dash:1})+txt(140,188,'a',{col:C.a,size:16})+txt(252,110,'h',{col:C.lt,size:16})),t:'Обведемо трикутник прямокутником зі сторонами a і h. Його площа — <b>a · h</b>.'},
  {art:svg(poly([[40,165],[170,165],[170,45]],{fill:C.a,op:.55,stroke:C.a})+poly([[40,165],[40,45],[170,45]],{fill:C.a,op:.18,stroke:C.a,dash:1})+poly([[170,165],[240,165],[170,45]],{fill:C.b,op:.55,stroke:C.b})+poly([[240,165],[240,45],[170,45]],{fill:C.b,op:.18,stroke:C.b,dash:1})),t:'Висота ділить прямокутник на дві частини. Кожну з них сторона трикутника ріже <b>навпіл</b>: однакова половинка всередині (яскрава) і зовні (бліда).'},
  {art:eq([['S = ½ · a · h',30,C.lt]]),t:'Отже, трикутник займає рівно половину прямокутника: <b>S = ½ · a · h</b>.'},
  {art:svg(poly([[70,165],[250,165],[70,55]],{fill:C.d,op:.4,stroke:C.d})+`<rect x="70" y="55" width="180" height="110" fill="none" stroke="${C.mu}" stroke-dasharray="6 5"/>`+right([70,165],[250,165],[70,55])+txt(160,188,'a',{col:C.a,size:16})+txt(55,115,'b',{col:C.b,size:16})+txt(205,95,'S = ½ab',{col:C.lt,size:18,cls:'cm-new'})),ada:1,t:'У прямокутному трикутнику висота — це сам катет. Тож <b>S = ½ · a · b</b>: половина прямокутника на катетах.'}
 ]},
{id:'c1.pyth',name:'Теорема Піфагора',short:'a² + b² = c²',
 f:'a² + b² = c² &nbsp; (c — гіпотенуза)',
 how:['Працює лише в прямокутному трикутнику.','Гіпотенуза — найдовша сторона, навпроти прямого кута.','Шукаєш катет — віднімай: b² = c² − a².'],
 trap:'Додаються квадрати сторін, а не самі сторони: катети 6 і 8 дають c = √100 = 10, а не 14.',
 lab:'pyth',tasks:[0,3,8],
 comic:[
  {art:svg(poly([[80,160],[240,160],[80,60]])+right([80,160],[240,160],[80,60])+txt(160,184,'b',{col:C.b,size:18})+txt(62,115,'a',{col:C.a,size:18})+txt(172,100,'c',{col:C.c,size:18})),t:'Прямокутний трикутник: катети <b style="color:#ffd166">a</b> і <b style="color:#5fd4e6">b</b>, гіпотенуза <b style="color:#b9a6ff">c</b>. Покажемо, чому a² + b² = c² — без жодного обчислення.'},
  {art:svg(pyth1(80,20,160,55)),t:'Складемо <b>чотири</b> такі трикутники у великий квадрат зі стороною a + b. Посередині лишилась «дірка» — квадрат зі стороною c. Її площа — <b>c²</b>.'},
  {art:svg(pyth2(80,20,160,55)),t:'Тепер переставимо <b>ті самі</b> чотири трикутники інакше. Дірок стало дві: квадрат <b>a²</b> і квадрат <b>b²</b>.'},
  {art:svg(`<g transform="translate(-58 25) scale(.72)">${pyth1(80,20,160,55)}</g><g transform="translate(140 25) scale(.72)">${pyth2(80,20,160,55)}</g>`+txt(160,110,'=',{size:28,col:C.lt})+txt(160,194,'c² = a² + b²',{size:20,col:C.lt,cls:'cm-new'})),t:'Великий квадрат той самий, трикутники ті самі — значить, і вільне місце однакове: <b>c² = a² + b²</b>.'},
  {art:eq([['3² + 4² = 5²',26],['9 + 16 = 25 ✓',24,C.d,'cm-new'],['6-8-10 · 5-12-13',18,C.mu]]),ada:1,t:'Перевір на трійці 3-4-5. Корисно впізнавати й 6-8-10 та 5-12-13 — на них задачі розв’язуються за секунду.'}
 ]},
{id:'c1.mid',name:'Середня лінія',short:'MN = ½ AC',
 f:`MN = ${fr(1,2)} AC, &nbsp; MN ∥ AC`,
 how:['Середня лінія з’єднує середини двох сторін.','Вона паралельна третій стороні й удвічі коротша за неї.','Три середні лінії ділять трикутник на 4 рівні трикутники.'],
 trap:'Середня лінія вдвічі МЕНША за сторону. Якщо середня лінія 9, сторона — 18, а не 4,5.',
 lab:'midline',tasks:[7,10],
 comic:(()=>{const a=[30,170],b=[140,30],c=[290,170],m=[85,100],n=[215,100],k=[160,170];
  const base=poly([a,b,c])+txt(a[0]-8,a[1]+16,'A',{size:13,col:C.mu})+txt(b[0],b[1]-10,'B',{size:13,col:C.mu})+txt(c[0]+8,c[1]+16,'C',{size:13,col:C.mu});
  return [
  {art:svg(base+tick(a,m)+tick(m,b)+tick(b,n,2)+tick(n,c,2)+dot(m,C.lt)+dot(n,C.lt)+txt(m[0]-14,m[1],'M',{size:14,col:C.lt})+txt(n[0]+14,n[1],'N',{size:14,col:C.lt})),t:'Позначимо середини двох сторін: <b>M</b> на AB і <b>N</b> на BC. Однакові рисочки — однакові відрізки.'},
  {art:svg(base+line(m,n,{col:C.ac,w:3.5,cls:'cm-new'})+dot(m,C.lt)+dot(n,C.lt)+txt(150,92,'MN',{size:14,col:C.ac})),t:'З’єднаємо їх. Відрізок <b>MN</b> — це середня лінія трикутника.'},
  {art:svg(base+poly([m,b,n],{fill:C.c,op:.45,stroke:C.c,cls:'cm-new'})+line(m,n,{col:C.ac,w:3.5})),t:'Трикутник MBN — це <b>зменшена вдвічі копія</b> ABC: кут B спільний, а сторони BM і BN рівно вдвічі коротші. Отже, і MN вдвічі коротша за AC.'},
  {art:svg(poly([a,m,k],{fill:C.a,op:.4,stroke:C.a})+poly([m,b,n],{fill:C.c,op:.4,stroke:C.c})+poly([k,n,c],{fill:C.b,op:.4,stroke:C.b})+poly([m,n,k],{fill:C.d,op:.4,stroke:C.d,cls:'cm-new'})+line(m,n,{col:C.ac,w:3.5})+tick(a,k,3)+tick(k,c,3)),t:'Ще красивіше: три середні лінії ріжуть трикутник на <b>4 однакові</b> трикутники. Видно, що MN = AK = KC — половина AC.'},
  {art:eq([['MN = ½ · AC',28,C.lt],['MN ∥ AC',22,C.mu,'cm-new']]),ada:1,t:'Запам’ятай картинку з чотирма трикутниками — і формула ніколи не переплутається.'}]})()},
{id:'c1.trig',name:'sin, cos, tg у трикутнику',short:'sin = протилежний / гіпотенуза',
 f:`sin α = ${fr("протилежний","гіпотенуза")} &nbsp; cos α = ${fr("прилеглий","гіпотенуза")} &nbsp; tg α = ${fr("протилежний","прилеглий")}`,
 how:['Протилежний катет лежить навпроти кута α, прилеглий — торкається α.','Ці відношення залежать лише від кута, а не від розміру трикутника.','Знаючи гіпотенузу й sin α, знайдеш катет: протилежний = гіпотенуза · sin α.'],
 trap:'Не переплутай катети: для іншого гострого кута протилежний і прилеглий міняються місцями.',
 lab:'ratio',tasks:[9,11,12],
 comic:(()=>{const a=[20,170],c=[215,170],b=[215,58];
  return [
  {art:svg(poly([a,c,b])+right(c,a,b)+ang(a,c,b,34,C.a,{label:'α'})+line(a,b,{col:C.c,w:4})+line(c,b,{col:C.ac,w:4})+line(a,c,{col:C.b,w:4})+txt(105,100,'гіпотенуза',{col:C.c,size:13})+txt(224,118,'протилежний',{col:C.ac,size:13,anchor:'start'})+txt(118,190,'прилеглий',{col:C.b,size:13})),t:'Для гострого кута α у прямокутному трикутнику є три сторони: <b style="color:#b9a6ff">гіпотенуза</b> (навпроти прямого кута), <b style="color:#ff5a4e">протилежний</b> катет (навпроти α) і <b style="color:#5fd4e6">прилеглий</b> (торкається α).'},
  {art:svg(poly([a,c,b],{fill:'none',op:0,stroke:C.mu,w:1.5})+poly([a,[117.5,170],[117.5,114]],{fill:C.a,op:.3,stroke:C.a,cls:'cm-new'})+ang(a,c,b,30,C.a,{label:'α'})+txt(180,145,'×2',{col:C.lt,size:18})),t:'Візьмемо менший трикутник з <b>тим самим</b> кутом α. Великий — це той самий трикутник, збільшений удвічі: кожна сторона виросла в 2 рази.'},
  {art:eq([['3 / 5 = 6 / 10',26],['= 0,6',26,C.lt,'cm-new']]),t:'Коли обидві сторони виросли однаково, їхнє <b>відношення</b> не змінюється. Отже, «протилежний / гіпотенуза» залежить лише від кута α. Таким відношенням дали імена.'},
  {art:eq([['sin α = протилежний / гіпотенуза',16,C.ac],['cos α = прилеглий / гіпотенуза',16,C.b],['tg α = протилежний / прилеглий',16,C.a]]),t:'Ось вони — <b>синус, косинус і тангенс</b>. Три різні пари сторін.'},
  {art:svg(`<path d="M210 170 A150 150 0 0 0 60 20" fill="none" stroke="${C.mu}" stroke-width="2" stroke-dasharray="5 5"/>`+poly([[60,170],[166,170],[166,64]])+ang([60,170],[166,170],[166,64],30,C.a,{label:'α'})+line([60,170],[166,64],{col:C.c,w:3})+txt(105,108,'1',{col:C.c,size:18})+line([166,170],[166,64],{col:C.ac,w:4,cls:'cm-new'})+line([60,170],[166,170],{col:C.b,w:4,cls:'cm-new'})+txt(190,125,'sin α',{col:C.ac,size:15})+txt(113,192,'cos α',{col:C.b,size:15})),ada:1,t:'Якщо гіпотенуза = 1, то sin α — це просто висота, а cos α — ширина. Так з’являється <b>одиничне коло</b>. Його можна покрутити в Майстерні Бонсая.'}]})()}
]};
/* Pythagoras rearrangement pictures: square at (x0,y0), side s = a + b */
function pyth1(x0,y0,s,a){const b=s-a,P1=[x0+a,y0],P2=[x0+s,y0+a],P3=[x0+s-a,y0+s],P4=[x0,y0+s-a];
 const T=(p)=>poly(p,{fill:'#2a5566',stroke:C.tx,w:2});
 return `<rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="none" stroke="${C.mu}" stroke-width="2"/>`+
 poly([P1,P2,P3,P4],{fill:C.c,op:.45,stroke:C.c,w:2})+T([[x0,y0],P1,P4])+T([[x0+s,y0],P2,P1])+T([[x0+s,y0+s],P3,P2])+T([[x0,y0+s],P4,P3])+
 txt(x0+s/2,y0+s/2+7,'c²',{col:C.c,size:20})}
function pyth2(x0,y0,s,a){const b=s-a,T=(p)=>poly(p,{fill:'#2a5566',stroke:C.tx,w:2});
 return `<rect x="${x0}" y="${y0}" width="${s}" height="${s}" fill="none" stroke="${C.mu}" stroke-width="2"/>`+
 `<rect x="${x0}" y="${y0}" width="${a}" height="${a}" fill="${C.a}" fill-opacity=".45" stroke="${C.a}" stroke-width="2"/>`+
 `<rect x="${x0+a}" y="${y0+a}" width="${b}" height="${b}" fill="${C.b}" fill-opacity=".45" stroke="${C.b}" stroke-width="2"/>`+
 T([[x0+a,y0],[x0+s,y0],[x0+s,y0+a]])+T([[x0+a,y0],[x0+a,y0+a],[x0+s,y0+a]])+T([[x0,y0+a],[x0+a,y0+a],[x0,y0+s]])+T([[x0+a,y0+a],[x0+a,y0+s],[x0,y0+s]])+
 txt(x0+a/2,y0+a/2+7,'a²',{col:C.a,size:18})+txt(x0+a+b/2,y0+a+b/2+7,'b²',{col:C.b,size:20})}

/* ================= a2: Квадратні рівняння ================= */
const rect=(x,y,w,h,col,o={})=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" fill-opacity="${o.op??.35}" stroke="${o.stroke||col}" stroke-width="${o.w||2}"${o.dash?' stroke-dasharray="6 5"':''}${o.cls?` class="${o.cls}"`:''}/>`;
/* completing the square for x² + 6x: stage 1 = square + 6x block, 2 = two 3x strips, 3 = + missing 3×3 corner */
function sqArt(stage){const X=110,P=45;
 if(stage===1){const x0=55,y0=40;
  return rect(x0,y0,X,X,C.a)+txt(x0+X/2,y0+X/2+8,'x²',{size:24,col:C.a})+txt(x0+X/2,y0-8,'x',{col:C.mu})+txt(x0-12,y0+X/2+5,'x',{col:C.mu})+
   txt(x0+X+11,y0+X/2+6,'+',{size:20})+rect(x0+X+22,y0,90,X,C.b)+txt(x0+X+22+45,y0+X/2+8,'6x',{size:22,col:C.b})+txt(x0+X+22+45,y0-8,'6',{col:C.mu})}
 const x0=82,y0=22;let g=rect(x0,y0,X,X,C.a)+txt(x0+X/2,y0+X/2+8,'x²',{size:24,col:C.a})+txt(x0+X/2,y0-6,'x',{col:C.mu})+txt(x0-12,y0+X/2+5,'x',{col:C.mu})+
  rect(x0+X,y0,P,X,C.b)+txt(x0+X+P/2,y0+X/2+7,'3x',{size:17,col:C.b})+txt(x0+X+P/2,y0-6,'3',{col:C.mu})+
  rect(x0,y0+X,X,P,C.b)+txt(x0+X/2,y0+X+P/2+6,'3x',{size:17,col:C.b})+txt(x0-12,y0+X+P/2+5,'3',{col:C.mu});
 if(stage===3)g+=rect(x0+X,y0+X,P,P,C.d,{dash:1,op:.45,cls:'cm-new'})+txt(x0+X+P/2,y0+X+P/2+7,'9',{size:18,col:C.d,cls:'cm-new'})+
  rect(x0,y0,X+P,X+P,C.d,{dash:1,op:0,w:1.5,cls:'cm-new'})+txt(x0+X+P+12,y0+(X+P)/2+5,'x + 3',{size:13,col:C.d,anchor:'start',cls:'cm-new'});
 return g}
/* 7×7 grid: area 49 */
function gridArt(){const x0=95,y0=28,s=130,n=7,u=s/n;let g=rect(x0,y0,s,s,C.a,{op:.25});
 for(let k=1;k<n;k++)g+=line([x0+k*u,y0],[x0+k*u,y0+s],{col:C.a,w:1})+line([x0,y0+k*u],[x0+s,y0+k*u],{col:C.a,w:1});
 return g+txt(x0+s/2,y0+s+24,'x = 7',{size:17,col:C.lt})+txt(x0-14,y0+s/2+5,'x',{col:C.mu})+txt(x0+s+34,y0+s/2+5,'S = 49',{size:15,col:C.a})}
/* number line with ±7 */
function nlArt(){const y=120,u=17,X=v=>160+v*u;let g=line([20,y],[300,y],{col:C.mu,w:2});
 for(let v=-8;v<=8;v++)g+=line([X(v),y-4],[X(v),y+4],{col:C.mu,w:v%7?1:2});
 g+=txt(X(0),y+24,'0',{col:C.mu})+txt(X(7),y+24,'7',{col:C.d})+txt(X(-7),y+24,'−7',{col:C.d,cls:'cm-new'});
 g+=`<path d="M${X(0)} ${y-8} Q${X(3.5)} ${y-60} ${X(7)} ${y-8}" fill="none" stroke="${C.d}" stroke-width="2"/>`+txt(X(3.5),y-46,'7² = 49',{size:15,col:C.d});
 g+=`<path d="M${X(0)} ${y-8} Q${X(-3.5)} ${y-60} ${X(-7)} ${y-8}" fill="none" stroke="${C.d}" stroke-width="2" class="cm-new"/>`+txt(X(-3.5),y-46,'(−7)² = 49',{size:15,col:C.d,cls:'cm-new'});
 return g+dot([X(7),y],C.d)+`<g class="cm-new">${dot([X(-7),y],C.d)}</g>`}
/* rectangle x by (3x − 12) */
function zeroRect(){return rect(70,40,180,100,C.c)+txt(160,30,'3x − 12',{col:C.c})+txt(58,95,'x',{col:C.c,anchor:'end'})+txt(160,98,'x · (3x − 12) = 0',{size:17})+
 txt(160,175,'площа нуль ⇒ одна зі сторін нуль',{size:14,col:C.lt,cls:'cm-new'})}
/* three parabolas: D > 0, D = 0, D < 0 */
function parabolas(){const ay=120;let g='';
 [[155,'D > 0','2 корені'],[ay,'D = 0','1 корінь'],[88,'D < 0','коренів немає']].forEach(([vy,a,b],i)=>{const cx=56+104*i,k=0.032;
  g+=line([cx-48,ay],[cx+48,ay],{col:C.mu,w:1.5});let d='';for(let x=-44;x<=44;x+=4){const y=vy-k*x*x;d+=(d?'L':'M')+(cx+x)+' '+y.toFixed(1)}
  g+=`<path d="${d}" fill="none" stroke="${[C.d,C.a,C.ac][i]}" stroke-width="2.5"/>`;
  if(vy>ay){const r=Math.sqrt((vy-ay)/k);g+=dot([cx-r,ay],C.d)+dot([cx+r,ay],C.d)}else if(vy===ay)g+=dot([cx,ay],C.a);
  g+=txt(cx,176,a,{size:15,col:[C.d,C.a,C.ac][i]})+txt(cx,195,b,{size:12,col:C.mu})});
 return g}

const a2={intro:'Тут з’являється x². Три ідеї: прості випадки, які розв’язуються без формул; звідки береться формула коренів — ми складемо її з квадратиків; і хитрий спосіб угадувати корені.',
concepts:[
{id:'a2.short',name:'Неповні рівняння',short:'x² = k · x(ax + b) = 0',
 f:`x² = k &nbsp;⇒&nbsp; x = ±${sq('k')} &nbsp;(k &gt; 0)<br>a · b = 0 &nbsp;⇒&nbsp; a = 0 або b = 0`,
 how:['x² = k: два корені ±√k, якщо k > 0; один корінь 0, якщо k = 0; жодного, якщо k < 0.','Якщо немає числа без x (c = 0), винось x за дужки.','Добуток дорівнює нулю, коли хоча б один множник дорівнює нулю.'],
 trap:'Не діли обидві частини на x: з 3x² = 12x так губиться корінь x = 0.',
 lab:'parabola',tasks:[2,3,9],
 comic:[
  {art:svg(gridArt()),t:'<b>x² = 49.</b> Уяви квадрат площею 49 клітинок. Його сторона — 7, бо 7 · 7 = 49. Отже, <b>x = 7</b> підходить.'},
  {art:svg(nlArt()),t:'Але x — не обов’язково довжина. Від’ємне число в квадраті теж дає плюс: (−7) · (−7) = 49. Тому коренів <b>два: x = ±7</b>.'},
  {art:eq([['x² = 16 ⇒ x = ±4',22,C.d],['x² = 0 ⇒ x = 0',22,C.a,'cm-new'],['x² = −9 ⇒ коренів немає',20,C.ac,'cm-new']]),t:'Квадрат числа ніколи не буває від’ємним. Тому x² = −9 не має коренів — жодне число не підійде.'},
  {art:svg(zeroRect()),t:'Інший випадок: <b>3x² − 12x = 0</b>. Винесемо x за дужки: x(3x − 12) = 0. Це ніби площа прямокутника, і вона нуль. Так буває, лише коли одна зі сторін — нуль.'},
  {art:eq([['x · (3x − 12) = 0',22],['x = 0 &#160;або&#160; 3x − 12 = 0',19,C.lt,'cm-new'],['x = 0 &#160;або&#160; x = 4',22,C.d,'cm-new']]),ada:1,t:'Два корені: 0 і 4. Найчастіша помилка — поділити на x і отримати лише 4. Ділити на x не можна: а раптом x = 0?'}
 ]},
{id:'a2.formula',name:'Формула коренів',short:'D = b² − 4ac',
 f:`D = b² − 4ac, &nbsp; x = ${fr('−b ± '+sq('D'),'2a')}`,
 how:['Спершу випиши a, b, c разом зі знаками.','D > 0 — два корені, D = 0 — один, D < 0 — коренів немає.','Ділимо весь чисельник на 2a.'],
 trap:'b² не буває від’ємним: при b = −6 маємо b² = 36. І ділимо на 2a, а не на 2.',
 lab:'square',tasks:[4,7,8],
 comic:[
  {art:svg(sqArt(1)),t:'<b>x² + 6x = 7.</b> Подивимось на ліву частину як на площу: квадрат x × x і прямокутник x × 6.'},
  {art:svg(sqArt(2)),t:'Розріжемо прямокутник 6x навпіл і прикладемо по смужці 3x до двох сторін квадрата.'},
  {art:svg(sqArt(3)),t:'Майже великий квадрат! Бракує куточка 3 × 3 = <b>9</b>. Добудуємо його — і щоб рівність не зламалась, додамо 9 і праворуч.'},
  {art:eq([['x² + 6x + 9 = 7 + 9',21],['(x + 3)² = 16',22,C.d,'cm-new'],['x + 3 = ±4',21,C.lt,'cm-new'],['x = 1 &#160;або&#160; x = −7',21,C.d,'cm-new']]),t:'Велика сторона — x + 3, її квадрат 16. Далі як у неповних: x + 3 = 4 або x + 3 = −4. Корені <b>1 і −7</b>. Перевір: 1 + 6 = 7 ✓, 49 − 42 = 7 ✓'},
  {art:svg(txt(160,40,'ax² + bx + c = 0',{size:20})+txt(160,82,'(x + b/2a)² = (b² − 4ac) / 4a²',{size:16,col:C.lt,cls:'cm-new'})+
   `<g class="cm-new">${txt(92,150,'x =',{size:22,col:C.d})+txt(190,136,'−b ± √(b² − 4ac)',{size:19,col:C.d})+line([118,145],[262,145],{col:C.d,w:2})+txt(190,170,'2a',{size:19,col:C.d})}</g>`),t:'Якщо так само добудувати квадрат у будь-якому рівнянні, вийде загальна формула. Вираз <b>b² − 4ac</b> назвали дискримінантом D («розрізнювач»).'},
  {art:svg(parabolas()),ada:1,t:'D розрізняє, скільки коренів. Корені — це точки, де парабола y = ax² + bx + c перетинає вісь. D > 0 — двічі, D = 0 — торкається, D < 0 — проходить мимо.'}
 ]},
{id:'a2.vieta',name:'Теорема Вієта',short:'x₁ + x₂ = −b · x₁x₂ = c',
 f:'x² + bx + c = 0: &nbsp; x₁ + x₂ = −b, &nbsp; x₁ · x₂ = c',
 how:['Працює, коли a = 1 (інакше спершу поділи все на a).','Підбирай так: випиши пари множників c, потім перевір їхню суму.','Якщо питають суму чи добуток коренів, спершу переконайся, що D ≥ 0.'],
 trap:'Сума коренів — це −b, зі зміною знака: у x² − 5x + 6 = 0 сума дорівнює +5.',
 lab:'parabola',tasks:[0,1,5,6],
 comic:[
  {art:eq([['корені 2 і 3',20,C.mu],['(x − 2)(x − 3) = 0',23,C.tx,'cm-new']]),t:'Нехай ми хочемо рівняння з коренями 2 і 3. Ось воно: <b>(x − 2)(x − 3) = 0</b>. При x = 2 перша дужка — нуль, при x = 3 — друга.'},
  {art:eq([['(x − 2)(x − 3)',22],['= x² − 3x − 2x + 6',20,C.lt,'cm-new'],['= x² − 5x + 6',23,C.d,'cm-new']]),t:'Розкриємо дужки: кожен доданок першої множимо на кожен доданок другої.'},
  {art:eq([['x² <tspan fill="#ff5a4e">− 5</tspan>x <tspan fill="#5fd4e6">+ 6</tspan>',26],['−5 = −(2 + 3)',20,C.ac,'cm-new'],['6 = 2 · 3',20,C.b,'cm-new']]),t:'Подивись на коефіцієнти: <b>−5 — це мінус сума</b> коренів, а <b>6 — їхній добуток</b>. Це не випадковість.'},
  {art:eq([['(x − x₁)(x − x₂)',20],['= x² − (x₁ + x₂)x + x₁x₂',18,C.lt,'cm-new'],['x₁ + x₂ = −b, &#160; x₁ · x₂ = c',20,C.d,'cm-new']]),t:'З будь-якими коренями x₁ і x₂ виходить те саме. Це і є <b>теорема Вієта</b>.'},
  {art:eq([['x² + 2x − 8 = 0',20],['1 · (−8): сума −7',17,C.mu],['−1 · 8: сума 7',17,C.mu],['2 · (−4): сума −2 ✓',17,C.d],['−2 · 4: сума 2',17,C.mu]]),ada:1,t:'Як цим користуватись: добуток коренів −8, сума −2. Перебираємо пари множників −8 — підходить 2 і −4. Без жодного дискримінанта!'}
 ]}
]};

/* ================= d1: Відсотки ================= */
/* 10×10 grid with the first n cells filled */
function hundred(n,col){const x0=85,y0=12,u=15;let g='';
 for(let k=0;k<100;k++){const r=Math.floor(k/10),c=k%10;g+=`<rect x="${x0+c*u+1}" y="${y0+r*u+1}" width="${u-2}" height="${u-2}" rx="2" fill="${k<n?col:C.ln}"${k<n?' class="cm-new"':''}/>`}
 return g+txt(160,188,`${n} клітинок зі 100 = ${n}%`,{size:15,col})}
/* horizontal bar 280 px wide: parts = [[fraction, colour, label above, opts]] */
function hbar(y,parts,o={}){let x=20,g='';const W2=280,h=o.h||34;
 parts.forEach(([f,col,lab,po={}])=>{const w=W2*f;g+=rect(x,y,w,h,col,{op:po.dash?.06:.5,dash:po.dash,cls:po.cls});
  if(lab)g+=txt(x+w/2,y+h/2+5,lab,{size:po.size||14,col:po.dash?C.mu:C.tx,cls:po.cls});x+=w});
 return g}
/* vertical stacked bar on base y=165: segs = [[height, colour, label, opts]] */
function vbar(x,w,segs,top,bottom){let y=165,g='';
 segs.forEach(([h,col,t,o={}])=>{y-=h;g+=rect(x,y,w,h,col,{op:o.dash?.06:.5,dash:o.dash,cls:o.cls});
  if(t)g+=o.side?txt(x+w+5,y+h/2+4,t,{size:12,col:o.dash?C.mu:col,anchor:'start',cls:o.cls}):txt(x+w/2,y+h/2+5,t,{size:13,col:o.dash?C.mu:C.tx,cls:o.cls})});
 if(top)g+=txt(x+w/2,y-8,top,{size:15,col:C.lt});if(bottom)g+=txt(x+w/2,186,bottom,{size:12,col:C.mu});return g}
const arrow=(x,y,t,col)=>txt(x,y,'→',{size:22,col:C.mu})+txt(x,y-22,t,{size:14,col});

const d1={intro:'Відсотки — усюди: знижки, ціни, вклади, склад сплавів. Тут три ідеї: що таке відсоток і як шукати частину чи ціле; як змінювати на p%; і чому дві зміни поспіль не просто додаються.',
concepts:[
{id:'d1.base',name:'Частина, ціле, відсоток',short:'p% від a = a · p/100',
 f:`p% від a = a · ${fr('p','100')} &nbsp;&nbsp; p = ${fr('частина','ціле')} · 100%`,
 how:['Відсоток — це сота частина: 15% = 0,15.','Шукаєш частину — множ ціле на p/100.','Шукаєш ціле — ділиш частину на p/100.','Шукаєш, скільки це відсотків, — ділиш частину на ціле.'],
 trap:'Ділимо завжди частину на ціле: 12 від 48 — це 12 : 48 = 25%, а не 48 : 12.',
 lab:'hundred',tasks:[0,9,5,7],
 comic:[
  {art:svg(hundred(15,C.a)),t:'«Відсоток» — від латинського «зі ста». Розріжемо ціле на 100 рівних клітинок. <b>15%</b> — це 15 таких клітинок.'},
  {art:svg(hbar(30,[[.15,C.a,'15%'],[.85,C.ln,'']])+txt(300,22,'240 = 100%',{size:14,col:C.mu,anchor:'end'})+
   txt(160,110,'1% = 240 : 100 = 2,4',{size:18,cls:'cm-new'})+txt(160,150,'15% = 15 · 2,4 = 36',{size:20,col:C.d,cls:'cm-new'})),
   t:'<b>15% від 240.</b> Ціле 240 — це 100 клітинок. Одна клітинка, 1%, — це 2,4. А 15 клітинок — 36.'},
  {art:eq([['15% = 15/100 = 0,15',21],['240 · 0,15 = 36',23,C.d,'cm-new']]),t:'Коротше — одразу помножити на дріб: 15% — це 0,15. <b>p% від a = a · p/100.</b>'},
  {art:svg(hbar(30,[[.1,C.a,''],[.1,C.a,''],[.1,C.a,''],[.7,C.ln,'?',{dash:1}]])+txt(62,22,'45 = 30%',{size:14,col:C.a})+txt(300,22,'? = 100%',{size:14,col:C.mu,anchor:'end'})+
   txt(160,110,'10% = 45 : 3 = 15',{size:18,cls:'cm-new'})+txt(160,150,'100% = 15 · 10 = 150',{size:20,col:C.d,cls:'cm-new'})),
   t:'Навпаки: <b>45 — це 30% числа.</b> Яке число? 30% — це три шматки по 10%, кожен 45 : 3 = 15. Ціле — десять шматків: 150. Або одразу: 45 : 0,3 = 150.'},
  {art:svg(hbar(30,[[.25,C.b,'12'],[.75,C.ln,'']])+txt(300,22,'48',{size:14,col:C.mu,anchor:'end'})+
   txt(160,110,'12 : 48 = 0,25',{size:19,cls:'cm-new'})+txt(160,150,'0,25 = 25%',{size:21,col:C.d,cls:'cm-new'})),
   t:'<b>Скільки відсотків становить 12 від 48?</b> Ділимо частину на ціле: 12 : 48 = 0,25. Переводимо в соті — 25%. Бачиш, 12 займає рівно чверть смужки.'},
  {art:eq([['частина = ціле · p/100',18,C.a],['ціле = частина : p/100',18,C.c,'cm-new'],['p = частина : ціле · 100',18,C.b,'cm-new']]),ada:1,
   t:'Усі задачі на відсотки — одне з трьох питань: знайти частину, ціле чи сам відсоток. Спершу визнач, що з цього відоме.'}
 ]},
{id:'d1.change',name:'Збільшити й зменшити на p%',short:'× (1 ± p/100)',
 f:`+p% &nbsp;⇒&nbsp; × (1 + ${fr('p','100')}) &nbsp;&nbsp; −p% &nbsp;⇒&nbsp; × (1 − ${fr('p','100')})`,
 how:['+25% — це 125% від старого, тобто × 1,25.','−15% — лишається 85%, тобто × 0,85.','«На скільки відсотків змінилось» — різницю ділимо на ПОЧАТКОВЕ значення.'],
 trap:'Відсоток зміни рахують від того, що було: 1200 → 900 — це −300 : 1200 = −25%, а не 300 : 900.',
 lab:'percent',tasks:[1,6,3,8],
 comic:[
  {art:svg(vbar(60,70,[[100,C.mu,'800']],'100%','було')+arrow(160,110,'+25%',C.d)+vbar(190,70,[[100,C.mu,'800'],[25,C.d,'+200',{cls:'cm-new'}]],'125%','стало')),
   t:'Ціна 800 грн <b>зросла на 25%</b>. До старих 100% додаємо ще 25% (це 200 грн). Разом — 125% від старої ціни.'},
  {art:eq([['125% = 1,25',22],['800 · 1,25 = 1000',23,C.d,'cm-new'],['+p% ⇒ × (1 + p/100)',18,C.lt,'cm-new']]),t:'125% — це 1,25. Тому збільшити на 25% означає одразу помножити на 1,25 — без окремого кроку «знайди 25% і додай».'},
  {art:svg(vbar(60,70,[[100,C.mu,'500']],'100%','було')+arrow(160,110,'−15%',C.ac)+vbar(190,70,[[85,C.b,'425'],[15,C.ac,'−75',{dash:1,side:1,cls:'cm-new'}]],'','стало')+txt(225,57,'85%',{size:15,col:C.lt})),
   t:'Знижка <b>15%</b>: від ціни відрізали 15%, лишилось 85%. 500 · 0,85 = 425 грн.'},
  {art:svg(vbar(60,70,[[75,C.mu,'900'],[25,C.ac,'300',{cls:'cm-new'}]],'1200','було')+arrow(160,110,'',C.mu)+vbar(190,70,[[75,C.b,'900']],'900','стало')+
   txt(160,30,'300 : 1200 = 25%',{size:17,col:C.ac,cls:'cm-new'})),
   t:'А тепер навпаки: сукня була 1200 грн, стала 900. <b>На скільки відсотків</b> знизили? Знижка 300 грн. Порівнюємо її з тим, що <b>було</b>: 300 : 1200 = 0,25 = 25%.'},
  {art:eq([['300 : 900 ≈ 33% ✗',20,C.ac],['300 : 1200 = 25% ✓',22,C.d,'cm-new']]),ada:1,t:'Найчастіша пастка — поділити на нову ціну. Відсоток зміни завжди рахуємо від <b>початкового</b> значення — від того, що змінювали.'}
 ]},
{id:'d1.chain',name:'Відсотки поспіль',short:'множники перемножуються',
 f:`A = A₀ · (1 + ${fr('p','100')})ⁿ &nbsp;&nbsp; −20%, +20% &nbsp;⇒&nbsp; × 0,8 · 1,2 = × 0,96`,
 how:['Кожна наступна зміна рахується від нового значення.','Тому множники перемножуються, а не відсотки додаються.','Складні відсотки: n разів по p% — це множник (1 + p/100)ⁿ.'],
 trap:'−20% і +20% не повертають назад: 0,8 · 1,2 = 0,96, тобто −4%.',
 lab:'percent',tasks:[2,4,10],
 comic:[
  {art:svg(`<line x1="10" y1="65" x2="310" y2="65" stroke="${C.lt}" stroke-dasharray="4 4" opacity=".5"/>`+vbar(25,60,[[100,C.mu,'100']],'','було')+arrow(115,135,'−20%',C.ac)+
   vbar(140,60,[[80,C.b,'80']],'','')+arrow(225,135,'+20%',C.d)+vbar(250,60,[[96,C.ac,'96',{cls:'cm-new'}]],'','стало')),
   t:'Ціну <b>знизили на 20%</b>, а потім <b>підвищили на 20%</b>. Здавалося б — повернулись до 100. Але виходить 96!'},
  {art:svg(vbar(55,80,[[80,C.mu,'80'],[20,C.ac,'−20',{dash:1}]],'','20% від 100')+vbar(185,80,[[80,C.mu,'80'],[16,C.d,'+16',{cls:'cm-new'}]],'','20% від 80')),
   t:'Річ у тім, що 20% <b>щоразу від різного</b>. Забрали 20% від 100 — це 20. Додали 20% від 80 — це лише 16. Не вистачає 4.'},
  {art:eq([['100 · 0,8 · 1,2',22],['= 100 · 0,96 = 96',22,C.d,'cm-new'],['множники перемножуються',17,C.lt,'cm-new']]),t:'Через множники одразу видно: × 0,8, потім × 1,2 — разом × 0,96. Тобто <b>−4%</b>.'},
  {art:svg(vbar(15,56,[[100,C.mu,'10 000']],'','рік 0')+vbar(108,56,[[100,C.mu,'10 000'],[10,C.d,'+1 000',{side:1,cls:'cm-new'}]],'','рік 1')+
   vbar(201,56,[[100,C.mu,'10 000'],[10,C.d,''],[11,C.a,'+1 100',{side:1,cls:'cm-new'}]],'','рік 2')),
   t:'Вклад 10 000 грн під 10% річних. За перший рік +1000. А за другий — уже +1100: 10% нараховуються на 11 000. Це <b>складні відсотки</b>.'},
  {art:eq([['A = A₀ · (1 + p/100)ⁿ',21],['10 000 · 1,1² = 12 100',21,C.d,'cm-new']]),ada:1,t:'n років по p% — це n разів помножити на один і той самий множник. Звідси степінь.'}
 ]}
]};

/* ================= b3: Тригонометрія ================= */
const UO=[160,100],UR=78,uP=a=>{const t=a*Math.PI/180;return [+(UO[0]+UR*Math.cos(t)).toFixed(1),+(UO[1]-UR*Math.sin(t)).toFixed(1)]};
const uBase=()=>line([UO[0]-UR-18,UO[1]],[UO[0]+UR+18,UO[1]],{col:C.mu,w:1.5})+line([UO[0],UO[1]-UR-14],[UO[0],UO[1]+UR+14],{col:C.mu,w:1.5})+
 `<circle cx="${UO[0]}" cy="${UO[1]}" r="${UR}" fill="none" stroke="${C.mu}" stroke-width="2"/>`;
/* point at angle a with its cos (blue) and sin (red) legs */
function uTri(a,o={}){const P=uP(a),F=[P[0],UO[1]];let g='';
 if(o.fill)g+=poly([UO,F,P],{fill:C.f,stroke:'none'});
 g+=line(UO,P,{col:C.tx,w:2})+line(UO,F,{col:C.b,w:4,cls:o.cls})+line(F,P,{col:C.ac,w:4,cls:o.cls})+dot(P,C.lt);
 if(o.labels){g+=txt((UO[0]+F[0])/2,UO[1]+(P[1]<UO[1]?18:-8),o.labels[0],{col:C.b,size:13,cls:o.cls})+txt(F[0]+(F[0]>=UO[0]?6:-6),(F[1]+P[1])/2+5,o.labels[1],{col:C.ac,size:13,anchor:F[0]>=UO[0]?'start':'end',cls:o.cls})}
 return g}
const uArc=(a,r=22,col=C.lt)=>{const t=a*Math.PI/180;return `<path d="M${UO[0]+r} ${UO[1]} A${r} ${r} 0 ${a>180?1:0} 0 ${(UO[0]+r*Math.cos(t)).toFixed(1)} ${(UO[1]-r*Math.sin(t)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="2"/>`};
/* special-angle table */
function trigTable(){const xs=[110,175,240],ys=[70,110,150];let g=line([40,48],[290,48],{col:C.mu,w:1})+line([85,25],[85,168],{col:C.mu,w:1});
 ['30°','45°','60°'].forEach((h,i)=>g+=txt(xs[i],40,h,{col:C.lt,size:15}));
 [['sin',['1/2','√2/2','√3/2'],C.ac],['cos',['√3/2','√2/2','1/2'],C.b],['tg',['√3/3','1','√3'],C.a]].forEach(([n,v,col],r)=>{
  g+=txt(62,ys[r]+5,n,{col,size:15});v.forEach((t,i)=>g+=txt(xs[i],ys[r]+5,t,{col,size:16,cls:'cm-new'}))});
 return g}

const b3={intro:'Тригонометрія лякає назвою, але вся вона тримається на одному колі радіуса 1. Тут чотири ідеї: що таке sin і cos на колі, звідки таблиця, головна тотожність і радіани.',
concepts:[
{id:'b3.circle',name:'sin і cos на колі',short:'cos = x, sin = y',
 f:'точка кута α на одиничному колі: &nbsp;(cos α; sin α)<br>cos(180° − α) = −cos α, &nbsp; sin(180° − α) = sin α',
 how:['cos α — абсциса (x) точки, sin α — ордината (y).','Кути 0°, 90°, 180°, 270° — точки на осях: (1; 0), (0; 1), (−1; 0), (0; −1).','У II чверті sin > 0, cos < 0; у III обидва < 0; у IV cos > 0, sin < 0.'],
 trap:'cos 0° = 1, а не 0: кут 0° — це точка (1; 0), її x дорівнює 1.',
 lab:'unit',tasks:[4,9,6],
 comic:[
  {art:svg(uBase()+uArc(35)+line(UO,uP(35),{col:C.tx,w:2})+dot(uP(35),C.lt)+txt(UO[0]+32,UO[1]-6,'α',{col:C.lt,size:13})+txt(UO[0]+UR+6,UO[1]+16,'1',{col:C.mu,size:13})),
   t:'Намалюємо коло радіуса <b>1</b> з центром у початку координат. Кут α відкладаємо від правої півосі x проти годинникової стрілки.'},
  {art:svg(uBase()+uTri(35,{fill:1,labels:['cos α','sin α'],cls:'cm-new'})+uArc(35)),
   t:'Опустимо перпендикуляр — вийде прямокутний трикутник з гіпотенузою 1. Тоді <b>cos α = x</b>, <b>sin α = y</b>: точка має координати (cos α; sin α).'},
  {art:svg(uBase()+[[0,'(1; 0)',[UO[0]+UR+4,UO[1]-8],'start'],[90,'(0; 1)',[UO[0]+8,UO[1]-UR-4],'start'],[180,'(−1; 0)',[UO[0]-UR-4,UO[1]-8],'end'],[270,'(0; −1)',[UO[0]+8,UO[1]+UR+12],'start']]
   .map(([a,t,p,an])=>dot(uP(a),C.lt)+txt(p[0],p[1],t,{size:13,col:C.lt,anchor:an})).join('')),
   t:'Так sin і cos з’являються для будь-яких кутів. 90° — точка (0; 1): <b>cos 90° = 0, sin 90° = 1</b>. 180° — точка (−1; 0): <b>cos 180° = −1</b>.'},
  {art:svg(uBase()+[[55,'I','sin +  cos +'],[125,'II','sin +  cos −'],[235,'III','sin −  cos −'],[305,'IV','sin −  cos +']].map(([a,n,t])=>{const p=[UO[0]+(a<90||a>270?1:-1)*95,UO[1]+(a<180?-1:1)*60];
   return txt(p[0],p[1]-8,n,{size:16,col:C.lt})+txt(p[0],p[1]+10,t,{size:12,col:C.tx})}).join('')),
   t:'Знак залежить від чверті. Праворуч від осі y — <b>cos > 0</b>, ліворуч — від’ємний. Над віссю x — <b>sin > 0</b>, під нею — від’ємний.'},
  {art:svg(uBase()+uTri(60,{labels:['½','']})+`<g class="cm-new">${uTri(120,{labels:['−½','']})}</g>`+line(uP(60),uP(120),{col:C.lt,w:1,dash:1})),
   t:'<b>cos 120°.</b> Точка 120° — дзеркальна до 60° відносно осі y. Висота та сама, а x змінив знак: cos 120° = −cos 60° = <b>−½</b>.'},
  {art:eq([['cos(180° − α) = −cos α',20,C.b],['sin(180° − α) = sin α',20,C.ac,'cm-new']]),ada:1,t:'Це правило дзеркала: кут 180° − α — відбиття α відносно осі y. Синус (висота) не змінюється, косинус міняє знак.'}
 ]},
{id:'b3.table',name:'Таблиця 30°, 45°, 60°',short:'sin 30° = ½ …',
 f:'sin 30° = cos 60° = ½, &nbsp; sin 45° = cos 45° = √2/2, &nbsp; sin 60° = cos 30° = √3/2',
 how:['sin росте: ½, √2/2, √3/2 (під коренем 1, 2, 3).','cos — ті самі числа у зворотному порядку.','tg = sin / cos: √3/3, 1, √3.'],
 trap:'2 sin 30° ≠ sin 60°: спершу знаходимо sin 30° = ½, а потім множимо на 2.',
 lab:'unit',tasks:[0,5],
 comic:[
  {art:svg(poly([[100,170],[220,170],[160,66]])+line([160,66],[160,170],{col:C.lt,dash:1,cls:'cm-new'})+ang([100,170],[220,170],[160,66],24,C.a,{label:'60°',size:12})+
   txt(130,188,'1',{col:C.b,cls:'cm-new'})+txt(190,188,'1',{col:C.b,cls:'cm-new'})+txt(118,112,'2',{col:C.c})+txt(202,112,'2',{col:C.c})),
   t:'Візьмемо рівносторонній трикутник зі стороною 2: усі кути по 60°. Проведемо висоту — вона ділить основу навпіл, на 1 і 1.'},
  {art:svg(poly([[110,170],[170,170],[170,66]])+right([170,170],[110,170],[170,66])+ang([110,170],[170,170],[170,66],26,C.a,{label:'60°',size:12})+ang([170,66],[110,170],[170,170],30,C.c,{label:'30°',size:12,off:18})+
   txt(140,188,'1',{col:C.b})+txt(130,110,'2',{col:C.tx,anchor:'end'})+txt(180,124,'√3',{col:C.ac,anchor:'start',cls:'cm-new'})),
   t:'Половинка — прямокутний трикутник: гіпотенуза 2, малий катет 1, кути 30° і 60°. Висота за Піфагором: √(4 − 1) = <b>√3</b>.'},
  {art:eq([['sin 30° = 1 / 2',19,C.ac],['cos 30° = √3 / 2',19,C.b,'cm-new'],['sin 60° = √3 / 2',19,C.ac,'cm-new'],['cos 60° = 1 / 2',19,C.b,'cm-new']]),
   t:'Тепер рахуємо з трикутника: навпроти 30° лежить катет 1, тому <b>sin 30° = ½</b>. Решта — так само, протилежний чи прилеглий катет ділимо на 2.'},
  {art:svg(poly([[100,170],[200,170],[200,70]])+right([200,170],[100,170],[200,70])+ang([100,170],[200,170],[200,70],28,C.a,{label:'45°',size:12})+
   txt(150,188,'1',{col:C.b})+txt(212,124,'1',{col:C.ac,anchor:'start'})+txt(140,112,'√2',{col:C.tx,anchor:'end',cls:'cm-new'})),
   t:'Для 45° — половинка квадрата зі стороною 1. Діагональ — √2. Тоді <b>sin 45° = cos 45° = 1/√2 = √2/2</b>.'},
  {art:svg(trigTable()),ada:1,t:'Ось уся таблиця. Заучувати її не треба: синус росте √1/2, √2/2, √3/2, косинус — навпаки, а тангенс — це sin, поділений на cos.'}
 ]},
{id:'b3.identity',name:'sin² + cos² = 1',short:'sin²α + cos²α = 1',
 f:'sin²α + cos²α = 1, &nbsp; tg α = sin α / cos α',
 how:['Працює для будь-якого кута.','Знаєш cos — знайдеш sin: sin²α = 1 − cos²α (і навпаки).','Знак кореня визначає чверть: для гострого кута обидва додатні.'],
 trap:'Тотожність про квадрати: при cos α = 0,6 sin α ≠ 1 − 0,6. Рахуємо sin²α = 1 − 0,36 = 0,64, тож sin α = 0,8.',
 lab:'unit',tasks:[2,3,8],
 comic:[
  {art:svg(uBase()+uTri(40,{fill:1,labels:['cos α','sin α']})+txt((UO[0]+uP(40)[0])/2-10,(UO[1]+uP(40)[1])/2-4,'1',{col:C.lt})),
   t:'Знову трикутник в одиничному колі: катети <b>cos α</b> і <b>sin α</b>, гіпотенуза — радіус, тобто <b>1</b>.'},
  {art:eq([['a² + b² = c²',20,C.mu],['cos²α + sin²α = 1²',22,C.tx,'cm-new'],['= 1',24,C.d,'cm-new']]),t:'Теорема Піфагора для цього трикутника — і готово: <b>sin²α + cos²α = 1</b>. Для будь-якого кута, навіть «незручного» 17°.'},
  {art:eq([['sin²17° + cos²17° + 4',21],['= 1 + 4 = 5',23,C.d,'cm-new']]),t:'Тому вираз з 17° рахується за секунду: перші два доданки разом дають 1.'},
  {art:svg(poly([[80,170],[170,170],[170,50]])+right([170,170],[80,170],[170,50])+ang([80,170],[170,170],[170,50],26,C.a,{label:'α',size:13})+
   txt(125,188,'0,6',{col:C.b})+txt(180,114,'0,8',{col:C.ac,anchor:'start',cls:'cm-new'})+txt(115,105,'1',{col:C.tx,anchor:'end'})+txt(255,95,'1 − 0,36',{size:15,col:C.mu,cls:'cm-new'})+txt(255,120,'= 0,64',{size:15,col:C.mu,cls:'cm-new'})),
   t:'<b>cos α = 0,6</b>, кут гострий. sin²α = 1 − 0,6² = 1 − 0,36 = 0,64, отже <b>sin α = 0,8</b>.'},
  {art:eq([['tg α = sin α / cos α',20],['sin α = 0,6 ⇒ cos α = 0,8',18,C.lt,'cm-new'],['tg α = 0,6 / 0,8 = 0,75',20,C.d,'cm-new']]),ada:1,t:'А тангенс — це відношення: tg α = sin α / cos α. Знайшов одне з трьох — знайдеш і решту.'}
 ]},
{id:'b3.rad',name:'Радіани',short:'π рад = 180°',
 f:'π рад = 180°, &nbsp; 1 рад ≈ 57°, &nbsp; π/6 = 30°, π/4 = 45°, π/3 = 60°',
 how:['Щоб перевести радіани в градуси, заміни π на 180°.','Щоб перевести градуси в радіани, помнож на π/180.','Корисно пам’ятати: π/2 = 90°, 2π = 360°.'],
 trap:'60° ≠ 60π: градуси переводимо множенням на π/180, тож 60° = π/3.',
 lab:'radian',tasks:[1,7],
 comic:[
  {art:svg(uBase()+line(UO,[UO[0]+UR,UO[1]],{col:C.a,w:4})+`<path d="M${UO[0]+UR} ${UO[1]} A${UR} ${UR} 0 0 0 ${uP(180/Math.PI)}" fill="none" stroke="${C.a}" stroke-width="5" class="cm-new"/>`+line(UO,uP(180/Math.PI),{col:C.tx,w:1.5})+
   txt(UO[0]+UR/2,UO[1]+16,'r',{col:C.a})+txt(uP(28)[0]+12,uP(28)[1],'r',{col:C.a,cls:'cm-new'})+txt(UO[0]+24,UO[1]-8,'1 рад',{size:11,col:C.lt,anchor:'start'})),
   t:'Інший спосіб міряти кути. Візьмемо радіус і «покладемо» його на коло дугою. Кут, що спирається на таку дугу, — <b>1 радіан</b> (≈ 57°).'},
  {art:svg(uBase()+[0,1,2].map(k=>{const a=k*180/Math.PI,b=(k+1)*180/Math.PI;return `<path d="M${uP(a)} A${UR} ${UR} 0 0 0 ${uP(b)}" fill="none" stroke="${[C.a,C.b,C.d][k]}" stroke-width="6" class="cm-new"/>`+txt(...uP((a+b)/2).map((v,i)=>i?v+(v<UO[1]?-8:14):v),String(k+1),{col:[C.a,C.b,C.d][k],size:14})}).join('')+
   `<path d="M${uP(3*180/Math.PI)} A${UR} ${UR} 0 0 0 ${uP(180)}" fill="none" stroke="${C.ac}" stroke-width="6"/>`+txt(UO[0]-UR-10,UO[1]-16,'0,14',{col:C.ac,size:12,anchor:'end'})+txt(UO[0],UO[1]+40,'π ≈ 3,14',{size:16,col:C.lt})),
   t:'Скільки радіусів уміщається в півколі? Три і ще трохи — рівно <b>π ≈ 3,14</b>. Тому півколо, 180°, — це <b>π радіан</b>.'},
  {art:eq([['π = 180°',24,C.lt],['π/2 = 90°   π/3 = 60°',18,C.tx,'cm-new'],['π/4 = 45°   π/6 = 30°',18,C.tx,'cm-new']]),t:'Звідси всі знайомі кути: ділимо 180° на 2, 3, 4, 6.'},
  {art:eq([['3π/4 = 3 · 180° / 4 = 135°',19,C.d],['60° = 60 · π / 180 = π/3',19,C.b,'cm-new']]),ada:1,t:'Переводити просто: у радіанах заміни π на 180°. А з градусів — помнож на π/180, тобто подивись, яка це частина від 180°.'}
 ]}
]};

/* ================= a3: Нерівності ================= */
/* number line from lo to hi at height y; segs = [[a, b, colour, closedA, closedB]] (±Infinity = ray to the edge); marks = [[v, label, colour]] */
function numLine(y,lo,hi,o={}){const x0=24,x1=296,u=(x1-x0)/(hi-lo),X=v=>v===-Infinity?x0:v===Infinity?x1:x0+(v-lo)*u;
 let g=line([x0,y],[x1,y],{col:C.mu,w:1.5});for(let v=Math.ceil(lo);v<=hi;v++)g+=line([X(v),y-4],[X(v),y+4],{col:C.mu,w:v?1:2});
 (o.segs||[]).forEach(([a,b,col,ca,cb,cls])=>{g+=`<g${cls?` class="${cls}"`:''}>`+line([X(a),y],[X(b),y],{col,w:6})+
  [[a,ca],[b,cb]].filter(([v])=>isFinite(v)).map(([v,c])=>`<circle cx="${X(v)}" cy="${y}" r="6" fill="${c?col:'#0e2833'}" stroke="${col}" stroke-width="2.5"/>`).join('')+'</g>'});
 (o.marks||[]).forEach(([v,l,col])=>g+=txt(X(v),y+24,l,{col:col||C.mu,size:13}));
 (o.dots||[]).forEach(([v,col,cls])=>g+=`<circle cx="${X(v)}" cy="${y}" r="5" fill="${col}"${cls?` class="${cls}"`:''}/>`);
 return g}
/* parabola y = f(x) on [lo, hi]; parts where good(y) are drawn in green, the rest muted; axis at y0, k px per unit of y */
function parab(f,lo,hi,o={}){const x0=24,x1=296,y0=o.y0||110,k=o.k||6,u=(x1-x0)/(hi-lo),X=v=>x0+(v-lo)*u,Y=v=>y0-v*k;
 let g=line([x0,y0],[x1,y0],{col:C.mu,w:1.5});const pts=[];for(let v=lo;v<=hi+1e-9;v+=(hi-lo)/120)pts.push([v,f(v)]);
 const flush=(run,cur)=>{if(run.length>1)g+=`<polyline points="${run.map(([a,b])=>X(a).toFixed(1)+','+Math.max(4,Math.min(196,Y(b))).toFixed(1)).join(' ')}" fill="none" stroke="${cur?C.d:C.mu}" stroke-width="${cur?4:2.5}"${cur&&o.cls?` class="${o.cls}"`:''}/>`};
 let run=[],cur=null;pts.forEach(p=>{const ok=!!(o.good&&o.good(p[1]));if(cur===null)cur=ok;if(ok!==cur){run.push(p);flush(run,cur);run=[p];cur=ok}else run.push(p)});flush(run,cur);
 (o.roots||[]).forEach(r=>g+=dot([X(r),y0],C.lt)+txt(X(r),y0+20,String(r).replace('-','−'),{size:13,col:C.lt}));
 return g}

const a3={intro:'Нерівність — це майже рівняння, тільки відповідь не одне число, а цілий шматок числової прямої. Три ідеї: коли перевертається знак, як читати квадратні нерівності з параболи і що робити з квадратом і модулем.',
concepts:[
{id:'a3.flip',name:'Мінус перевертає знак',short:'÷(−a) ⇒ знак навпаки',
 f:'−2x &gt; 8 &nbsp;⇒&nbsp; x &lt; −4 &nbsp;&nbsp; (ділимо на від’ємне — знак перевертається)',
 how:['Розв’язуй як рівняння: переноси доданки й діли на коефіцієнт.','Множиш чи ділиш на від’ємне число — переверни знак нерівності.','Строгий знак (<, >) — кінець не входить, кружечок порожній; ≤, ≥ — входить.'],
 trap:'Перевертаємо знак лише при множенні чи діленні на від’ємне. Перенесення доданків знак нерівності не змінює.',
 lab:'ineq',tasks:[0,5,2,6],
 comic:[
  {art:svg(numLine(110,-7,7,{dots:[[2,C.b],[5,C.a]],marks:[[2,'2',C.b],[5,'5',C.a]]})+txt(160,60,'2 &lt; 5',{size:24})),t:'Почнемо з простого: <b>2 &lt; 5</b>. На числовій прямій 2 лівіше за 5.'},
  {art:svg(numLine(110,-7,7,{dots:[[2,C.b],[5,C.a],[-2,C.b,'cm-new'],[-5,C.a,'cm-new']],marks:[[2,'2',C.b],[5,'5',C.a],[-2,'−2',C.b],[-5,'−5',C.a]]})+
   `<g class="cm-new"><path d="M${24+9*272/14} 98 Q160 62 ${24+5*272/14} 98" fill="none" stroke="${C.b}" stroke-width="1.5" stroke-dasharray="4 4"/><path d="M${24+12*272/14} 98 Q160 40 ${24+2*272/14} 98" fill="none" stroke="${C.a}" stroke-width="1.5" stroke-dasharray="4 4"/></g>`+txt(160,30,'−2 &gt; −5',{size:24,col:C.lt,cls:'cm-new'})),
   t:'Помножимо обидва на <b>−1</b>. Множення на мінус дзеркально відбиває числа відносно нуля — і порядок перевертається: тепер −5 лівіше. <b>−2 &gt; −5</b>.'},
  {art:eq([['−2x &gt; 8',24],['x &lt; 8 : (−2)',21,C.lt,'cm-new'],['x &lt; −4',24,C.d,'cm-new']]),t:'Тому коли ділимо <b>−2x &gt; 8</b> на −2, знак перевертається: <b>x &lt; −4</b>. Перевір: x = −5 дає 10 &gt; 8 ✓, а x = 0 дає 0 &gt; 8 ✗.'},
  {art:svg(numLine(100,-8,3,{segs:[[-Infinity,-4,C.d,false,false]],marks:[[-4,'−4',C.d],[0,'0']]})+txt(160,50,'x &lt; −4',{size:22,col:C.d})+txt(160,160,'кружечок порожній: −4 не входить',{size:14,col:C.mu})),
   t:'Відповідь — цілий промінь. Кружечок на −4 <b>порожній</b>: нерівність строга, −4 не підходить. У записі — кругла дужка: (−∞; −4).'},
  {art:svg(numLine(100,-1,9,{segs:[[4,Infinity,C.d,true,false]],marks:[[4,'4',C.d],[0,'0']],dots:[[5,C.lt],[6,C.lt]]})+txt(160,50,'3x − 5 ≥ 7 ⇒ x ≥ 4',{size:20,col:C.d})+txt(160,160,'найменше ціле: 4',{size:15,col:C.lt,cls:'cm-new'})),
   ada:1,t:'Зі знаком <b>≥</b> кінець входить — кружечок зафарбований, дужка квадратна: [4; +∞). Тому найменший цілий розв’язок — саме 4.'}
 ]},
{id:'a3.quad',name:'Квадратні нерівності',short:'дивись на параболу',
 f:'a &gt; 0: &nbsp; ax² + bx + c &lt; 0 — між коренями, &nbsp; &gt; 0 — зовні коренів',
 how:['Знайди корені рівняння ax² + bx + c = 0.','Намалюй параболу: при a > 0 гілки вгору.','«&lt; 0» — де парабола нижче осі, «&gt; 0» — де вище. ≤ і ≥ додають самі корені.'],
 trap:'Не плутай: при гілках угору «&gt; 0» — це два промені зовні коренів, а не відрізок між ними.',
 lab:'ineq',tasks:[1,7,3,8],
 comic:[
  {art:svg(parab(x=>x*x-9,-5,5,{k:6,y0:120,roots:[-3,3]})+txt(160,30,'y = x² − 9',{size:18})),t:'<b>x² − 9 &lt; 0.</b> Намалюємо параболу y = x² − 9. Вона перетинає вісь у коренях −3 і 3.'},
  {art:svg(parab(x=>x*x-9,-5,5,{k:6,y0:120,roots:[-3,3],good:y=>y<0,cls:'cm-new'})+txt(160,30,'нижче осі: (−3; 3)',{size:18,col:C.d,cls:'cm-new'})),
   t:'«&lt; 0» означає: де парабола <b>нижче осі</b>? Між коренями. Відповідь <b>(−3; 3)</b>, кінці не входять, бо нерівність строга.'},
  {art:svg(parab(x=>(x-1)*(x+4),-7,4,{k:5,y0:110,roots:[-4,1],good:y=>y>0,cls:'cm-new'})+txt(160,190,'(−∞; −4) ∪ (1; +∞)',{size:17,col:C.d,cls:'cm-new'})),
   t:'<b>(x − 1)(x + 4) &gt; 0.</b> Корені — там, де дужки нульові: 1 і −4. «&gt; 0» — вище осі, тобто <b>зовні коренів</b>: два промені.'},
  {art:svg(parab(x=>x*x-x-6,-4,5,{k:5,y0:95,roots:[],good:y=>y<=0})+numLine(160,-4,5,{segs:[[-2,3,C.d,true,true]],dots:[[-1,C.lt,'cm-new'],[0,C.lt,'cm-new'],[1,C.lt,'cm-new'],[2,C.lt,'cm-new']],marks:[[-2,'−2',C.d],[3,'3',C.d]]})),
   t:'<b>x² − x − 6 ≤ 0.</b> Корені −2 і 3, знак ≤ — кінці входять: [−2; 3]. Цілі числа тут: −2, −1, 0, 1, 2, 3 — <b>шість</b>.'},
  {art:eq([['гілки вгору (a &gt; 0):',17,C.mu],['&lt; 0 — між коренями',21,C.d,'cm-new'],['&gt; 0 — зовні коренів',21,C.a,'cm-new']]),ada:1,t:'Заучувати правило не обов’язково — досить швидко накидати параболу і подивитися, де вона нижче чи вище осі.'}
 ]},
{id:'a3.abs',name:'Квадрат і модуль',short:'|x| &lt; a ⇔ −a &lt; x &lt; a',
 f:'|x| &lt; a &nbsp;⇔&nbsp; −a &lt; x &lt; a, &nbsp;&nbsp; |x| &gt; a — зовні; &nbsp; x² ≥ 0 завжди',
 how:['|x| — відстань від x до нуля.','|x| < a — ближче до нуля, ніж a: відрізок (−a; a).','x² ≥ 0 для будь-якого x, і x² = 0 лише при x = 0.'],
 trap:'|x| &lt; 3 — це не x &lt; 3: число −5 менше за 3, але воно далеко від нуля (|−5| = 5).',
 lab:'ineq',tasks:[9,4],
 comic:[
  {art:svg(numLine(110,-6,6,{dots:[[3,C.a],[-3,C.a]],marks:[[3,'3',C.a],[-3,'−3',C.a],[0,'0']]})+
   `<path d="M${24+6*272/12} 98 Q${24+7.5*272/12} 55 ${24+9*272/12} 98" fill="none" stroke="${C.a}" stroke-width="2"/><path d="M${24+6*272/12} 98 Q${24+4.5*272/12} 55 ${24+3*272/12} 98" fill="none" stroke="${C.a}" stroke-width="2"/>`+
   txt(24+7.5*272/12,58,'3',{col:C.a})+txt(24+4.5*272/12,58,'3',{col:C.a})),t:'<b>|x|</b> — це відстань від x до нуля. І 3, і −3 стоять на відстані 3 від нуля: |3| = |−3| = 3.'},
  {art:svg(numLine(100,-6,6,{segs:[[-3,3,C.d,false,false,'cm-new']],marks:[[3,'3',C.d],[-3,'−3',C.d],[0,'0']]})+txt(160,50,'|x| &lt; 3',{size:22})+txt(160,160,'−3 &lt; x &lt; 3',{size:20,col:C.d,cls:'cm-new'})),
   t:'<b>|x| &lt; 3</b> — числа, які ближчі до нуля, ніж 3. Це відрізок між −3 і 3: <b>(−3; 3)</b>. А |x| &gt; 3 — навпаки, два промені зовні.'},
  {art:svg(parab(x=>x*x,-4,4,{k:6,y0:150,roots:[0]})+txt(160,40,'y = x² ≥ 0',{size:18})),t:'Тепер квадрат. Парабола y = x² ніде не опускається нижче осі і торкається її лише в нулі. Тобто <b>x² ≥ 0 завжди</b>.'},
  {art:eq([['x² &gt; 0 — усі, крім 0',18,C.d],['x² ≤ 0 — лише x = 0',18,C.a,'cm-new'],['x² + 1 &lt; 0 — жодного',18,C.ac,'cm-new']]),ada:1,t:'Звідси три відповіді без жодних обчислень. А x² + 1 — це парабола, піднята на 1: вона завжди вище осі, тож «&lt; 0» не буває ніколи.'}
 ]}
]};

/* ================= c2: Чотирикутники й коло ================= */
/* circle cut into n sectors: laid out as a circle (mode 0) or rearranged into a near-rectangle (mode 1) */
function sectors(n,r,mode,cx,cy){const th=2*Math.PI/n,cols=[C.a,C.b];let g='';
 const sec=(ox,oy,a0)=>{let d=`M${ox.toFixed(1)} ${oy.toFixed(1)}`;for(let k=0;k<=8;k++){const a=a0+th*k/8;d+=` L${(ox+r*Math.cos(a)).toFixed(1)} ${(oy+r*Math.sin(a)).toFixed(1)}`}return d+'Z'};
 if(!mode){for(let i=0;i<n;i++)g+=`<path d="${sec(cx,cy,i*th)}" fill="${cols[i%2]}" fill-opacity=".45" stroke="${C.tx}" stroke-width="1"/>`;return g}
 const w=r*Math.sin(th/2),x0=cx-(n+1)*w/2;
 for(let i=0;i<n;i++){const x=x0+w+i*w,down=i%2===0;/* down: apex on top, arc below */
  g+=`<path d="${down?sec(x,cy-r/2,Math.PI/2-th/2):sec(x,cy+r/2,-Math.PI/2-th/2)}" fill="${cols[i%2]}" fill-opacity=".45" stroke="${C.tx}" stroke-width="1"/>`}
 return g}
const PC=[160,98],PR=72,cp=a=>{const t=a*Math.PI/180;return [+(PC[0]+PR*Math.cos(t)).toFixed(1),+(PC[1]-PR*Math.sin(t)).toFixed(1)]};
const circ=()=>`<circle cx="${PC[0]}" cy="${PC[1]}" r="${PR}" fill="none" stroke="${C.mu}" stroke-width="2"/>`+dot(PC,C.b)+txt(PC[0]+10,PC[1]+16,'O',{col:C.b,size:12});

const c2={intro:'Чотирикутники й коло. Тут ми не заучуємо п’ять формул площі, а побачимо, що всі вони — переклеєний прямокутник. А ще з’ясуємо, звідки береться π і чому вписаний кут удвічі менший.',
concepts:[
{id:'c2.area',name:'Площі чотирикутників',short:'S = a · h · трапеція (a + b)/2 · h',
 f:`паралелограм S = a · h, &nbsp; трапеція S = ${fr('a + b','2')} · h, &nbsp; квадрат S = a²`,
 how:['Висота — перпендикуляр до основи, а не бічна сторона.','Трапеція: півсума основ, помножена на висоту.','Дано периметр квадрата — спершу знайди сторону: P : 4.'],
 trap:'Для паралелограма ½ не потрібна: S = a · h. Половина — це трикутник.',
 lab:'trap',tasks:[6,0,4],
 comic:[
  {art:svg(poly([[40,160],[220,160],[270,60],[90,60]])+line([90,60],[90,160],{col:C.ac,dash:1})+right([90,160],[40,160],[90,60])+txt(130,180,'a',{col:C.a})+txt(80,115,'h',{col:C.ac,anchor:'end'})),
   t:'<b>Паралелограм.</b> Основа a, висота h — перпендикуляр між паралельними сторонами. Як знайти площу?'},
  {art:svg(poly([[90,160],[220,160],[270,60],[90,60]])+poly([[40,160],[90,160],[90,60]],{fill:C.ac,op:.35,stroke:C.ac,w:2})+poly([[220,160],[270,160],[270,60]],{fill:C.ac,op:.35,stroke:C.ac,w:2,dash:1,cls:'cm-new'})+
   `<path d="M65 130 Q160 190 245 130" fill="none" stroke="${C.lt}" stroke-width="1.5" stroke-dasharray="4 4" class="cm-new"/>`),
   t:'Відріжемо трикутник зліва і прикладемо справа. Нічого не загубили й не додали — а вийшов <b>прямокутник</b> a × h.'},
  {art:eq([['S = a · h',26,C.d],['8 · 5 = 40',20,C.lt,'cm-new']]),t:'Тому <b>S = a · h</b>, як у прямокутника. Наприклад, сторона 8 і висота до неї 5 — площа 40.'},
  {art:svg(poly([[30,160],[170,160],[140,70],[60,70]],{fill:C.a,op:.4,stroke:C.a,w:2})+poly([[170,160],[250,160],[280,70],[140,70]],{fill:C.b,op:.4,stroke:C.b,w:2,cls:'cm-new'})+
   txt(100,180,'a',{col:C.a})+txt(210,180,'b',{col:C.b,cls:'cm-new'})+txt(100,62,'b',{col:C.a})+txt(210,62,'a',{col:C.b,cls:'cm-new'})+line([60,70],[60,160],{col:C.ac,dash:1})+txt(52,120,'h',{col:C.ac,anchor:'end'})),
   t:'<b>Трапеція</b> з основами a і b. Візьмемо її копію, перевернемо й прикладемо поруч. Вийде паралелограм з основою <b>a + b</b> і тією самою висотою h.'},
  {art:eq([['2S = (a + b) · h',21],['S = (a + b)/2 · h',22,C.d,'cm-new'],['(6 + 10)/2 · 4 = 32',19,C.lt,'cm-new']]),ada:1,t:'Дві трапеції — це паралелограм площею (a + b) · h. Одна — половина: <b>S = (a + b)/2 · h</b>. Тобто півсума основ на висоту.'}
 ]},
{id:'c2.rhomb',name:'Паралелограм і ромб',short:'кути 180° · d₁ ⊥ d₂',
 f:`сусідні кути паралелограма: α + β = 180° &nbsp; ромб: d₁ ⊥ d₂, S = ${fr('d₁ · d₂','2')}`,
 how:['Сусідні кути паралелограма разом 180°, протилежні рівні.','Діагоналі ромба перпендикулярні й діляться навпіл.','Сторона ромба — гіпотенуза трикутника з катетами d₁/2 і d₂/2.'],
 trap:'Діагоналі діляться навпіл: для d₁ = 6 і d₂ = 8 катети — 3 і 4, а не 6 і 8.',
 lab:'pyth',tasks:[7,3],
 comic:[
  {art:svg(poly([[50,150],[210,150],[252,60],[92,60]])+line([20,150],[300,150],{col:C.mu,w:1,dash:1})+line([20,60],[300,60],{col:C.mu,w:1,dash:1})+
   ang([50,150],[210,150],[92,60],28,C.a,{label:'65°',size:12})+ang([92,60],[50,150],[252,60],24,C.b,{label:'115°',size:12,cls:'cm-new'})),
   t:'У паралелограма протилежні сторони паралельні. Тоді <b>сусідні кути</b> — це внутрішні односторонні кути при паралельних прямих: разом <b>180°</b>.'},
  {art:eq([['65° + β = 180°',22],['β = 115°',24,C.d,'cm-new'],['кути: 65°, 115°, 65°, 115°',16,C.lt,'cm-new']]),t:'Тому якщо один кут 65°, сусідній — 115°. Протилежні кути рівні, а всі чотири разом дають 360°.'},
  {art:svg(poly([[80,100],[160,40],[240,100],[160,160]])+line([80,100],[240,100],{col:C.a,w:2})+line([160,40],[160,160],{col:C.b,w:2})+right([160,100],[240,100],[160,40],10)+
   poly([[160,100],[240,100],[160,40]],{fill:C.d,op:.35,stroke:C.d,w:2,cls:'cm-new'})+txt(200,116,'4',{col:C.a})+txt(150,74,'3',{col:C.b,anchor:'end'})+txt(212,62,'5',{col:C.d,cls:'cm-new'})),
   t:'<b>Ромб</b> — паралелограм з рівними сторонами. Його діагоналі <b>перпендикулярні</b> й діляться навпіл. Діагоналі 8 і 6 дають чотири трикутники з катетами 4 і 3 — сторона √(16 + 9) = <b>5</b>.'},
  {art:svg(`<rect x="80" y="40" width="160" height="120" fill="none" stroke="${C.mu}" stroke-width="1.5" stroke-dasharray="5 4"/>`+poly([[80,100],[160,40],[240,100],[160,160]],{fill:C.c,op:.4,stroke:C.c,w:2})+
   txt(160,184,'d₁',{col:C.a})+txt(258,104,'d₂',{col:C.b,anchor:'start'})),
   ada:1,t:'А площа ромба — рівно половина прямокутника d₁ × d₂ навколо нього (кожен кутовий трикутник — копія внутрішнього). Тому <b>S = d₁ · d₂ / 2</b>.'}
 ]},
{id:'c2.circle',name:'Довжина кола й площа круга',short:'C = 2πR · S = πR²',
 f:'C = 2πR = πd, &nbsp; S = πR²',
 how:['π ≈ 3,14 — скільки разів діаметр уміщається в довжині кола.','Довжина кола — про лінію (2πR), площа круга — про заливку (πR²).','Дано C або S — спершу знайди R; діаметр d = 2R.'],
 trap:'2πR — це довжина кола, а не площа. І не плутай радіус з діаметром: при S = 16π радіус 4, діаметр 8.',
 lab:'sectors',tasks:[5,1,9],
 comic:[
  {art:svg(`<circle cx="60" cy="80" r="40" fill="none" stroke="${C.lt}" stroke-width="3"/>`+line([20,80],[100,80],{col:C.a,w:2})+txt(60,72,'d',{col:C.a})+
   [0,1,2].map(k=>line([30+k*80,150],[110+k*80,150],{col:[C.a,C.b,C.d][k],w:6,cls:'cm-new'})+txt(70+k*80,140,'d',{col:[C.a,C.b,C.d][k],cls:'cm-new'})).join('')+line([270,150],[281,150],{col:C.ac,w:6,cls:'cm-new'})+
   line([30,160],[281,160],{col:C.lt,w:1.5})+txt(155,180,'розгорнуте коло ≈ 3,14 d',{size:14,col:C.lt,cls:'cm-new'})),
   t:'Покотимо колесо й розгорнемо його обід у лінію. Діаметр уміститься в ній <b>три рази і ще трохи</b> — рівно π ≈ 3,14 разів. Отже <b>C = πd = 2πR</b>.'},
  {art:eq([['C = 2πR = 10π',21],['R = 10π : 2π = 5',22,C.d,'cm-new']]),t:'Знаючи довжину кола, легко знайти радіус: 2πR = 10π, отже R = 5. А 10 — це діаметр.'},
  {art:svg(sectors(12,62,0,160,100)),t:'Тепер площа. Розріжемо круг на багато однакових секторів, як піцу.'},
  {art:svg(sectors(12,62,1,160,100)+txt(160,28,'половина кола: πR',{size:14,col:C.lt,cls:'cm-new'})+txt(160,186,'πR',{size:14,col:C.lt,cls:'cm-new'})+txt(40,104,'R',{size:15,col:C.ac,cls:'cm-new'})),
   t:'Складемо сектори «валетом». Вийде майже прямокутник: висота — радіус R, а довжина — половина кола, <b>πR</b>. Що дрібніше ріжемо, то рівніший прямокутник.'},
  {art:eq([['S = πR · R = πR²',22,C.d],['R = 3: S = 9π',20,C.lt,'cm-new'],['S = 16π ⇒ R = 4, d = 8',18,C.b,'cm-new']]),ada:1,t:'Площа прямокутника πR × R — це і є площа круга: <b>S = πR²</b>. Покрути це в лабораторії — побачиш, як сектори стають прямокутником.'}
 ]},
{id:'c2.inscribed',name:'Вписаний кут',short:'вписаний = ½ центрального',
 f:'вписаний кут = ½ центрального на ту саму дугу; на діаметр — 90°',
 how:['Центральний кут дорівнює своїй дузі.','Вписаний кут (вершина на колі) — удвічі менший за дугу.','Вписаний кут, що спирається на діаметр, — прямий.'],
 trap:'Вписаний кут удвічі МЕНШИЙ за центральний, а не більший: центральний 110° ⇒ вписаний 55°.',
 lab:'circle',tasks:[2,8],
 comic:[
  {art:svg(circ()+line(PC,cp(20),{col:C.b,w:2.5})+line(PC,cp(100),{col:C.b,w:2.5})+`<path d="M${cp(20)} A${PR} ${PR} 0 0 0 ${cp(100)}" fill="none" stroke="${C.lt}" stroke-width="5"/>`+
   ang(PC,cp(20),cp(100),20,C.b,{label:'80°',size:12})),t:'<b>Центральний кут</b> — з вершиною в центрі O. Він дорівнює дузі, на яку спирається: 80° — дуга 80°.'},
  {art:svg(circ()+line(PC,cp(20),{col:C.b,w:2})+line(PC,cp(100),{col:C.b,w:2})+`<path d="M${cp(20)} A${PR} ${PR} 0 0 0 ${cp(100)}" fill="none" stroke="${C.lt}" stroke-width="5"/>`+
   line(cp(250),cp(20),{col:C.ac,w:2.5,cls:'cm-new'})+line(cp(250),cp(100),{col:C.ac,w:2.5,cls:'cm-new'})+ang(cp(250),cp(20),cp(100),22,C.ac,{label:'40°',size:12,cls:'cm-new'})+dot(cp(250),C.ac)),
   t:'<b>Вписаний кут</b> — вершина на колі. Спирається на ту саму дугу 80°, а сам дорівнює <b>40°</b> — удвічі менше. Чому?'},
  {art:svg(circ()+line(cp(270),cp(90),{col:C.mu,w:1.5,dash:1})+poly([cp(270),PC,cp(30)],{fill:C.c,op:.3,stroke:C.c,w:2})+line(cp(270),cp(30),{col:C.ac,w:2.5})+line(PC,cp(30),{col:C.b,w:2.5})+
   ang(cp(270),PC,cp(30),24,C.ac,{label:'α',size:13})+ang(cp(30),cp(270),PC,20,C.ac,{label:'α',size:13,cls:'cm-new'})+ang(PC,cp(30),cp(90),18,C.b,{label:'2α',size:13,cls:'cm-new'})+
   txt(cp(30)[0]+8,cp(30)[1]-4,'B',{col:C.tx,size:12,anchor:'start'})+txt(cp(270)[0],cp(270)[1]+18,'P',{col:C.ac,size:12})+txt(cp(90)[0]+8,cp(90)[1]+4,'A',{col:C.tx,size:12,anchor:'start'})),
   t:'Нехай сторона PA проходить через центр. Трикутник OPB рівнобедрений (OP = OB = R), тож кути при P і B рівні: α і α. Центральний кут AOB — <b>зовнішній</b> для цього трикутника, тому він дорівнює α + α = <b>2α</b>.'},
  {art:eq([['центральний = 2 · вписаний',18,C.b],['110° : 2 = 55°',22,C.d,'cm-new']]),t:'Отже вписаний кут — половина центрального на ту саму дугу. Центральний 110° — вписаний 55°.'},
  {art:svg(circ()+line(cp(180),cp(0),{col:C.b,w:2.5})+line(cp(180),cp(65),{col:C.ac,w:2.5})+line(cp(0),cp(65),{col:C.ac,w:2.5})+right(cp(65),cp(180),cp(0),11)+
   `<path d="M${cp(0)} A${PR} ${PR} 0 0 1 ${cp(180)}" fill="none" stroke="${C.lt}" stroke-width="5" class="cm-new"/>`+txt(160,190,'дуга 180° ⇒ кут 90°',{size:15,col:C.lt,cls:'cm-new'})),
   ada:1,t:'Особливий випадок: вписаний кут спирається на <b>діаметр</b>. Діаметр стягує півколо — дугу 180°. Половина — <b>90°</b>. Кут, що спирається на діаметр, завжди прямий.'}
 ]}
]};

/* ================= b1: Графіки функцій ================= */
/* coordinate grid with origin (ox, oy) and u px per unit */
function axes(ox,oy,u){let g='';const x0=8,x1=312,y0=6,y1=194;
 for(let x=ox-Math.floor((ox-x0)/u)*u;x<=x1;x+=u)g+=line([x,y0],[x,y1],{col:C.ln,w:1});
 for(let y=oy-Math.floor((oy-y0)/u)*u;y<=y1;y+=u)g+=line([x0,y],[x1,y],{col:C.ln,w:1});
 return g+line([x0,oy],[x1,oy],{col:C.mu,w:1.5})+line([ox,y0],[ox,y1],{col:C.mu,w:1.5})+txt(x1-2,oy-6,'x',{size:11,col:C.mu,anchor:'end'})+txt(ox+6,y0+10,'y',{size:11,col:C.mu,anchor:'start'})}
/* graph of f, clipped to the panel */
function fplot(f,ox,oy,u,o={}){let d='',pen=false;
 for(let px=8;px<=312;px+=2){const y=oy-f((px-ox)/u)*u;if(y<2||y>198){pen=false;continue}d+=(pen?'L':'M')+px+' '+y.toFixed(1);pen=true}
 return `<path d="${d}" fill="none" stroke="${o.col||C.a}" stroke-width="${o.w||3}"${o.dash?' stroke-dasharray="6 5"':''}${o.cls?` class="${o.cls}"`:''}/>`}
const gp=(ox,oy,u,x,y)=>[ox+x*u,oy-y*u];

const b1={intro:'Графік — це малюнок функції: усі точки (x; y), для яких правило виконується. Три ідеї: як читати графік і перевіряти точки, як влаштована пряма y = kx + b і де в параболи вершина.',
concepts:[
{id:'b1.point',name:'Точка на графіку',short:'підстав x — отримай y',
 f:'A(x₀; y₀) на графіку y = f(x) &nbsp;⇔&nbsp; f(x₀) = y₀',
 how:['Щоб перевірити точку, підстав її x у формулу — має вийти її y.','Перетин з віссю Oy: x = 0. Перетин з Ox (нуль функції): y = 0.','Обережно зі знаками: f(−2) — підставляй у дужках.'],
 trap:'Нуль функції — це x, при якому y = 0, а не значення y при x = 0.',
 lab:'onplot',tasks:[4,3,0,6],
 comic:[
  {art:svg(txt(45,100,'x = 4',{size:18,col:C.b})+txt(92,100,'→',{size:24,col:C.mu})+`<rect x="112" y="65" width="96" height="56" rx="10" fill="${C.f}" stroke="${C.a}" stroke-width="2.5"/>`+txt(160,99,'2x − 3',{size:18,col:C.a})+
   txt(228,100,'→',{size:24,col:C.mu})+txt(275,100,'y = 5',{size:18,col:C.d,cls:'cm-new'})+txt(160,160,'2 · 4 − 3 = 5',{size:16,col:C.lt,cls:'cm-new'})),
   t:'Функція — це правило-машинка: даєш x, отримуєш y. Для <b>y = 2x − 3</b>: подали 4 — вийшло 2 · 4 − 3 = 5.'},
  {art:svg(axes(200,120,20)+[[0,-3],[1,-1],[2,1],[3,3]].map(([x,y])=>dot(gp(200,120,20,x,y),C.d)).join('')+
   `<rect x="18" y="24" width="84" height="116" rx="8" fill="${C.f}" stroke="${C.ln}"/>`+line([60,28],[60,136],{col:C.mu,w:1})+line([22,50],[98,50],{col:C.mu,w:1})+txt(39,44,'x',{size:14,col:C.b})+txt(81,44,'y',{size:14,col:C.d})+
   [[0,-3],[1,-1],[2,1],[3,3]].map(([x,y],i)=>txt(39,72+i*21,String(x),{size:14,col:C.b})+txt(81,72+i*21,String(y).replace('-','−'),{size:14,col:C.d})).join('')),
   t:'Подамо кілька x і запишемо пари (x; y) у таблицю. Кожна пара — точка на площині.'},
  {art:svg(axes(200,120,20)+fplot(x=>2*x-3,200,120,20,{cls:'cm-new'})+[[0,-3],[1,-1],[2,1],[3,3]].map(([x,y])=>dot(gp(200,120,20,x,y),C.d)).join('')),
   t:'Якщо брати всі x підряд, точки зіллються в лінію. Це і є <b>графік</b>: усі точки, для яких y = 2x − 3.'},
  {art:eq([['A(2; 5)',22,C.lt],['y = 3x − 1: 3 · 2 − 1 = 5 ✓',18,C.d,'cm-new'],['y = 2x + 3: 2 · 2 + 3 = 7 ✗',18,C.ac,'cm-new']]),t:'Тому перевірити точку просто: підстав її <b>x</b> у формулу. Вийшов її <b>y</b> — точка на графіку. Ні — не на ньому.'},
  {art:svg(axes(130,110,20)+fplot(x=>2*x-3,130,110,20)+dot(gp(130,110,20,0,-3),C.b)+dot(gp(130,110,20,1.5,0),C.ac)+
   txt(138,177,'(0; −3): x = 0',{size:13,col:C.b,anchor:'start'})+txt(175,100,'(1,5; 0): y = 0',{size:13,col:C.ac,anchor:'start',cls:'cm-new'})),
   t:'Дві особливі точки. Перетин з віссю <b>Oy</b> — там x = 0: y = −3. Перетин з віссю <b>Ox</b> — там y = 0: 2x − 3 = 0, x = 1,5. Цей x називають <b>нулем функції</b>.'},
  {art:eq([['f(x) = 3x² − x',20],['f(−2) = 3 · (−2)² − (−2)',19,C.lt,'cm-new'],['= 12 + 2 = 14',22,C.d,'cm-new']]),ada:1,t:'Від’ємне число підставляй у дужках — тоді знаки не загубляться: (−2)² = 4, а −(−2) = +2.'}
 ]},
{id:'b1.line',name:'Пряма y = kx + b',short:'k — нахил, b — зсув',
 f:'y = kx + b: &nbsp; k — нахил (k &gt; 0 зростає, k &lt; 0 спадає), &nbsp; b — перетин з Oy',
 how:['Графік лінійної функції — пряма.','k показує, на скільки змінюється y, коли x збільшується на 1.','b — точка (0; b), де пряма перетинає вісь Oy.'],
 trap:'Спадає та функція, у якої k &lt; 0. Стала y = 4 (k = 0) не зростає і не спадає.',
 lab:'line',tasks:[5,7,9],
 comic:[
  {art:svg(axes(160,100,20)+fplot(x=>x,160,100,20,{col:C.b,w:2.5})+fplot(x=>2*x,160,100,20,{col:C.a,w:2.5,cls:'cm-new'})+fplot(x=>0.5*x,160,100,20,{col:C.d,w:2.5,cls:'cm-new'})+
   txt(232,20,'y = 2x',{size:13,col:C.a,anchor:'start'})+txt(250,50,'y = x',{size:13,col:C.b,anchor:'start'})+txt(250,135,'y = 0,5x',{size:13,col:C.d,anchor:'start'})),
   t:'<b>y = kx</b> — пряма через початок координат. Що більше k, то крутіше вона піднімається.'},
  {art:svg(axes(120,120,20)+fplot(x=>2*x-3,120,120,20)+`<path d="M${gp(120,120,20,2,1)} H${gp(120,120,20,3,1)[0]} V${gp(120,120,20,3,3)[1]}" fill="none" stroke="${C.lt}" stroke-width="2" stroke-dasharray="4 3" class="cm-new"/>`+
   txt(gp(120,120,20,2.5,1)[0],gp(120,120,20,2.5,1)[1]+16,'+1',{size:13,col:C.lt,cls:'cm-new'})+txt(gp(120,120,20,3,2)[0]+8,gp(120,120,20,3,2)[1]+4,'+2',{size:13,col:C.lt,anchor:'start',cls:'cm-new'})),
   t:'<b>k — нахил.</b> Для y = 2x − 3: крок на 1 праворуч — і пряма піднімається на 2. Саме тому k = 2.'},
  {art:svg(axes(160,110,20)+[[-3,C.ac],[0,C.mu],[2,C.d]].map(([b,col],i)=>fplot(x=>2*x+b,160,110,20,{col,w:2.5,cls:i?'cm-new':''})+dot(gp(160,110,20,0,b),col)+txt(150,110-b*20+5,String(b).replace('-','−'),{size:12,col,anchor:'end'})).join('')),
   t:'<b>b — зсув.</b> Прямі y = 2x − 3, y = 2x, y = 2x + 2 паралельні (однаковий k), а b піднімає чи опускає їх. Пряма перетинає вісь Oy у точці <b>(0; b)</b>.'},
  {art:svg(axes(160,110,20)+fplot(x=>-2*x+5,160,110,20,{col:C.ac})+fplot(()=>4,160,110,20,{col:C.mu,w:2.5,cls:'cm-new'})+txt(75,150,'k &lt; 0: спадає',{size:13,col:C.ac})+txt(255,50,'y = 4: k = 0',{size:13,col:C.mu,cls:'cm-new'})),
   t:'Коли <b>k &lt; 0</b>, пряма йде вниз — функція <b>спадає</b>: y = −2x + 5. Коли k = 0, пряма горизонтальна — не зростає й не спадає.'},
  {art:eq([['y = kx + 2 через (3; 8)',19,C.mu],['8 = k · 3 + 2',22,C.tx,'cm-new'],['3k = 6 ⇒ k = 2',22,C.d,'cm-new']]),ada:1,t:'Невідомий коефіцієнт шукаємо підстановкою точки: x = 3, y = 8 — і розв’язуємо звичайне рівняння.'}
 ]},
{id:'b1.parab',name:'Вершина параболи',short:'x₀ = −b / 2a',
 f:`y = (x − m)² + n: вершина (m; n), &nbsp; y = ax² + bx + c: x₀ = ${fr('−b','2a')}`,
 how:['a > 0 — гілки вгору, у вершині найменше значення; a < 0 — гілки вниз, найбільше.','У формі (x − m)² + n вершина видна одразу: (m; n).','Найменше значення функції — це y вершини: підстав x₀ у формулу.'],
 trap:'x вершини і значення функції — різні речі: для x² − 4x + 7 вершина при x = 2, а найменше значення 3.',
 lab:'parabola',tasks:[1,2,8],
 comic:[
  {art:svg(axes(160,170,20)+fplot(x=>x*x,160,170,20)+[[-2,4],[-1,1],[0,0],[1,1],[2,4]].map(([x,y])=>dot(gp(160,170,20,x,y),C.lt)).join('')+txt(160,188,'вершина (0; 0)',{size:12,col:C.lt})),
   t:'<b>y = x²</b> — найпростіша парабола. Точки (±1; 1), (±2; 4)… Найнижча точка — <b>вершина</b> (0; 0).'},
  {art:svg(axes(80,170,20)+fplot(x=>x*x,80,170,20,{col:C.mu,dash:1,w:2})+fplot(x=>(x-3)**2+1,80,170,20,{cls:'cm-new'})+dot(gp(80,170,20,3,1),C.lt)+txt(gp(80,170,20,3,1)[0]+10,gp(80,170,20,3,1)[1]+4,'(3; 1)',{size:13,col:C.lt,anchor:'start',cls:'cm-new'})),
   t:'<b>y = (x − 3)² + 1</b> — та сама парабола, зсунута на 3 праворуч і на 1 угору. (x − 3)² найменше, коли x = 3, тож <b>вершина (3; 1)</b>.'},
  {art:eq([['x² − 6x + 1',21],['= (x − 3)² − 9 + 1',19,C.lt,'cm-new'],['= (x − 3)² − 8 ⇒ x₀ = 3',19,C.d,'cm-new'],['загалом: x₀ = −b / 2a',18,C.b,'cm-new']]),
   t:'Будь-яку параболу можна так переписати — добудувати квадрат, як у квадратних рівняннях. Звідси загальна формула вершини: <b>x₀ = −b / 2a</b> = 6 / 2 = 3.'},
  {art:svg(axes(80,180,20)+fplot(x=>x*x-4*x+7,80,180,20)+line([8,180-3*20],[312,180-3*20],{col:C.d,w:1.5,dash:1,cls:'cm-new'})+dot(gp(80,180,20,2,3),C.d)+
   txt(gp(80,180,20,2,3)[0],gp(80,180,20,2,3)[1]+22,'(2; 3)',{size:13,col:C.d})+txt(300,110,'найменше y = 3',{size:13,col:C.d,anchor:'end',cls:'cm-new'})),
   t:'<b>y = x² − 4x + 7.</b> x₀ = 4 / 2 = 2, а y(2) = 4 − 8 + 7 = <b>3</b>. Це найменше значення функції — нижче парабола не опускається.'},
  {art:svg(axes(160,80,20)+fplot(x=>-x*x+1,160,80,20,{col:C.ac})+dot(gp(160,80,20,0,1),C.lt)+txt(172,52,'(0; 1)',{size:13,col:C.lt,anchor:'start'})+txt(75,40,'a &lt; 0: гілки вниз',{size:13,col:C.ac})),
   ada:1,t:'Знак перед x² каже, куди гілки. <b>y = −x² + 1</b>: a = −1 &lt; 0, гілки вниз, а вершина (0; 1) — це найбільше значення.'}
 ]}
]};

/* ================= b2: Степені, корені, логарифми ================= */
/* a row of small factor chips centred at cx; o.cross = how many chips (from the left) are crossed out */
function chips(n,cx,y,label,col,o={}){const w=o.w||24,gap=4,tot=n*w+(n-1)*gap,x0=cx-tot/2;let g='';
 for(let i=0;i<n;i++){const x=x0+i*(w+gap);g+=`<rect x="${x}" y="${y}" width="${w}" height="24" rx="6" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="1.5"${o.cls?` class="${o.cls}"`:''}/>`+txt(x+w/2,y+17,label,{size:13,col:C.tx,cls:o.cls});
  if(i<(o.cross||0))g+=line([x+2,y+22],[x+w-2,y+2],{col:C.ac,w:2.5,cls:'cm-new'})}
 return g}
/* chain 1 → a → a² → … with "×a" arrows */
function chain(vals,mul,y,o={}){const n=vals.length,step=Math.min(56,280/(n-1)),x0=160-step*(n-1)/2;let g='';
 vals.forEach((v,i)=>{const x=x0+i*step;g+=`<circle cx="${x}" cy="${y}" r="17" fill="${C.f}" stroke="${i===n-1&&o.hl?C.d:C.a}" stroke-width="2"/>`+txt(x,y+5,v,{size:v.length>2?11:14,col:i===n-1&&o.hl?C.d:C.tx});
  if(i<n-1)g+=txt(x+step/2,y-24,mul,{size:12,col:C.lt,cls:o.cls})+line([x+19,y],[x+step-19,y],{col:C.mu,w:1.5})});
 return g}

const b2={intro:'Степені, корені й логарифми — це одна родина. Степінь — коротке множення, корінь — шукаємо основу, логарифм — шукаємо показник. Три ідеї, і всі правила випливають із «порахуй множники».',
concepts:[
{id:'b2.pow',name:'Дії зі степенями',short:'aᵐ · aⁿ = aᵐ⁺ⁿ',
 f:`aᵐ · aⁿ = aᵐ⁺ⁿ, &nbsp; aᵐ : aⁿ = aᵐ⁻ⁿ, &nbsp; (aᵐ)ⁿ = aᵐⁿ, &nbsp; a⁻ⁿ = ${fr(1,'aⁿ')}, &nbsp; a⁰ = 1`,
 how:['Множимо степені з однаковою основою — показники додаємо.','Ділимо — віднімаємо. Степінь степеня — множимо.','Від’ємний показник — це дріб: a⁻ⁿ = 1 / aⁿ, число лишається додатним.'],
 trap:'2³ · 2⁴ = 2⁷, а не 2¹² і не 4⁷: основа не змінюється, а показники при множенні додаються.',
 lab:'powers',tasks:[0,8,5],
 comic:[
  {art:svg(txt(160,60,'2³',{size:30,col:C.a})+chips(3,160,90,'2',C.a,{cls:'cm-new'})+txt(160,160,'2 · 2 · 2 = 8',{size:20,col:C.lt,cls:'cm-new'})),t:'<b>Степінь</b> — це коротке множення: 2³ означає три двійки, перемножені між собою.'},
  {art:svg(txt(160,40,'2³ · 2⁴',{size:24})+chips(3,110,70,'2',C.a)+chips(4,215,70,'2',C.b)+txt(160,140,'7 двійок = 2⁷',{size:20,col:C.d,cls:'cm-new'})),t:'<b>2³ · 2⁴.</b> Три двійки, потім ще чотири — разом сім двійок. Тому <b>показники додаються</b>: 2³⁺⁴ = 2⁷.'},
  {art:svg(txt(160,32,'(a³)⁴',{size:24})+[0,1,2,3].map(k=>chips(3,52+k*72,60,'a',[C.a,C.b,C.d,C.c][k],{w:18})).join('')+txt(160,130,'4 групи по 3 = 12',{size:18,col:C.lt,cls:'cm-new'})+txt(160,165,'(a³)⁴ = a¹²',{size:22,col:C.d,cls:'cm-new'})),
   t:'<b>(a³)⁴</b> — чотири рази по a³, тобто 4 групи по 3 множники. Разом 12: <b>показники множаться</b>.'},
  {art:svg(chips(12,160,40,'a',C.a,{w:20,cross:5})+line([20,80],[300,80],{col:C.tx,w:2})+chips(5,160,92,'a',C.b,{w:20,cross:5})+txt(160,170,'a¹² : a⁵ = a⁷',{size:22,col:C.d,cls:'cm-new'})),
   t:'<b>a¹² : a⁵</b> — дріб: 12 множників над рискою, 5 під нею. П’ять пар скорочуються, лишається 7. <b>При діленні показники віднімаються.</b>'},
  {art:svg([['2³','8'],['2²','4'],['2¹','2'],['2⁰','1'],['2⁻¹','½'],['2⁻²','¼']].map(([p,v],i)=>{const y=24+i*28,neg=i>=3;
   return txt(110,y+5,p,{size:17,col:neg?C.b:C.a,cls:neg?'cm-new':''})+txt(160,y+5,'=',{size:16,col:C.mu,cls:neg?'cm-new':''})+txt(205,y+5,v,{size:17,col:neg?C.b:C.a,cls:neg?'cm-new':''})+(i?txt(258,y-9,'÷ 2',{size:11,col:C.lt}):'')}).join('')),
   t:'А що таке 2⁰ чи 2⁻²? Спускаємось сходинками: кожен крок униз — <b>ділимо на 2</b>. 2¹ = 2, далі 2⁰ = 1, 2⁻¹ = ½, 2⁻² = ¼.'},
  {art:eq([['5⁻² = 1 / 5²',22],['= 1/25',24,C.d,'cm-new'],['мінус у показнику ≠ від’ємне число',15,C.ac,'cm-new']]),ada:1,t:'Тому <b>a⁻ⁿ = 1 / aⁿ</b>. Мінус у показнику не робить число від’ємним — він «перевертає» його в дріб.'}
 ]},
{id:'b2.root',name:'Корені',short:'√ab = √a · √b',
 f:`${sq('ab')} = ${sq('a')} · ${sq('b')}, &nbsp; але &nbsp; ${sq('a − b')} ≠ ${sq('a')} − ${sq('b')}`,
 how:['√a — число, яке в квадраті дає a (сторона квадрата площею a).','Корінь з добутку — добуток коренів: так виносимо множник з-під кореня.','Однакові корені додаються як «яблука»: 5√2 − 2√2 = 3√2.'],
 trap:'Корінь з різниці (чи суми) — не різниця коренів: √(25 − 16) = 3, а √25 − √16 = 1.',
 lab:'powers',tasks:[7,3],
 comic:[
  {art:svg((()=>{const x0=110,y0=30,u=33;let g=`<rect x="${x0}" y="${y0}" width="${3*u}" height="${3*u}" fill="${C.a}" fill-opacity=".3" stroke="${C.a}" stroke-width="2"/>`;
   for(let k=1;k<3;k++)g+=line([x0+k*u,y0],[x0+k*u,y0+3*u],{col:C.a,w:1})+line([x0,y0+k*u],[x0+3*u,y0+k*u],{col:C.a,w:1});
   return g+txt(x0+1.5*u,y0+3*u+24,'сторона 3',{size:15,col:C.lt})+txt(x0+3*u+16,y0+1.5*u+5,'S = 9',{size:15,col:C.a,anchor:'start'})})()),
   t:'<b>√9 = 3</b>: корінь — це сторона квадрата, площа якого 9. Бо 3² = 9.'},
  {art:svg((()=>{const x0=100,y0=14,u=20;let g='';[[0,0,C.a],[3,0,C.b],[0,3,C.d],[3,3,C.c]].forEach(([i,j,col])=>g+=`<rect x="${x0+i*u}" y="${y0+j*u}" width="${3*u}" height="${3*u}" fill="${col}" fill-opacity=".35" stroke="${col}" stroke-width="2"/>`);
   return g+txt(x0+3*u,y0+6*u+22,'36 = 4 · 9: сторона 2 · 3 = 6',{size:14,col:C.lt,cls:'cm-new'})+txt(x0+6*u+12,y0+1.5*u+5,'9',{size:14,col:C.mu,anchor:'start'})})()),
   t:'Квадрат площею 36 складається з <b>4</b> квадратиків по <b>9</b>. Його сторона — 2 сторони по 3: √36 = √4 · √9 = 2 · 3. Звідси <b>√ab = √a · √b</b>.'},
  {art:eq([['√3 · √12 = √36 = 6',21,C.d],['√50 = √(25 · 2) = 5√2',19,C.lt,'cm-new'],['√8 = √(4 · 2) = 2√2',19,C.lt,'cm-new']]),t:'Правило працює в обидва боки: перемножуємо корені або <b>виносимо множник</b> з-під кореня — шукаємо в числі точний квадрат.'},
  {art:eq([['5√2 − 2√2 = 3√2',23,C.d],['як 5 яблук − 2 яблука',16,C.mu,'cm-new']]),t:'Тепер √50 − √8 = 5√2 − 2√2. Однакові корені поводяться як однакові предмети: <b>3√2</b>.'},
  {art:eq([['√(25 − 16) = √9 = 3',20,C.d],['√25 − √16 = 5 − 4 = 1',20,C.ac,'cm-new'],['3 ≠ 1',24,C.ac,'cm-new']]),ada:1,t:'А от із сумою й різницею так не можна. Перевір на числах — і пастка стане очевидною.'}
 ]},
{id:'b2.log',name:'Логарифми',short:'logₐb = c ⇔ aᶜ = b',
 f:'log<sub>a</sub> b = c &nbsp;⇔&nbsp; aᶜ = b; &nbsp; log<sub>a</sub> x + log<sub>a</sub> y = log<sub>a</sub> (xy), &nbsp; log<sub>a</sub> x − log<sub>a</sub> y = log<sub>a</sub> (x : y)',
 how:['log₂ 32 питає: «у який степінь піднести 2, щоб отримати 32?»','Рівняння logₐ x = c розв’язуй переходом до степеня: x = aᶜ.','Сума логарифмів — логарифм добутку, різниця — логарифм частки (основа однакова).'],
 trap:'Логарифм — це показник, а не частка: log₂ 32 = 5, а не 32 : 2 = 16.',
 lab:'powers',tasks:[1,6,9,2,4],
 comic:[
  {art:svg(chain(['1','2','4','8','16','32'],'×2',105,{hl:1,cls:'cm-new'})+txt(160,165,'5 разів ⇒ log₂ 32 = 5',{size:18,col:C.d,cls:'cm-new'})),t:'<b>log₂ 32</b> — питання: скільки разів помножити на 2, щоб із 1 отримати 32? Рахуємо кроки: 2, 4, 8, 16, 32 — <b>п’ять</b>.'},
  {art:eq([['log₂ 32 = 5 ⇔ 2⁵ = 32',19,C.d],['log₅ 125 = 3 ⇔ 5³ = 125',19,C.b,'cm-new'],['log₂ 8 = 3 ⇔ 2³ = 8',19,C.a,'cm-new']]),t:'Отже <b>логарифм — це показник степеня</b>. Кожен логарифм можна «перекласти» на мову степенів — так його і рахуємо.'},
  {art:eq([['log₃ x = 4',23],['x = 3⁴',23,C.lt,'cm-new'],['x = 81',25,C.d,'cm-new']]),t:'Рівняння з логарифмом — так само: log₃ x = 4 означає «3 в четвертому степені дає x». <b>x = 3⁴ = 81</b>.'},
  {art:eq([['aᵐ · aⁿ = aᵐ⁺ⁿ',19,C.mu],['множимо числа — додаємо показники',15,C.lt,'cm-new'],['log₃ 18 − log₃ 2 = log₃ 9 = 2',18,C.d,'cm-new']]),t:'Пам’ятаєш: при множенні степенів показники додаються. А логарифм — це і є показник. Тому <b>сума логарифмів — логарифм добутку</b>, різниця — частки.'},
  {art:eq([['2ˣ⁺¹ = 16',23],['2ˣ⁺¹ = 2⁴',23,C.lt,'cm-new'],['x + 1 = 4 ⇒ x = 3',22,C.d,'cm-new']]),ada:1,t:'І навпаки, коли невідоме в показнику: запиши обидві частини як степені однієї основи. Основи рівні — прирівнюємо показники.'}
 ]}
]};

/* ================= c3: Стереометрія ================= */
/* oblique projection: x right, y up, z into the page */
const P3=(ox,oy,u)=>([x,y,z])=>[+(ox+x*u+z*u*0.45).toFixed(1),+(oy-y*u-z*u*0.3).toFixed(1)];
/* box a (x) × b (z, depth) × c (y, height); o.grid draws unit cubes on the visible faces */
function box3(ox,oy,a,b,c,u,o={}){const p=P3(ox,oy,u),col=o.col||C.b,cls=o.cls?` class="${o.cls}"`:'';
 const F=(q,op)=>`<polygon points="${q.map(p).map(v=>v.join(',')).join(' ')}" fill="${col}" fill-opacity="${op}" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`;
 let g=`<g${cls}>`+line(p([0,0,b]),p([a,0,b]),{col,w:1.5,dash:1})+line(p([0,0,b]),p([0,c,b]),{col,w:1.5,dash:1})+line(p([0,0,b]),p([0,0,0]),{col,w:1.5,dash:1});
 g+=F([[0,0,0],[a,0,0],[a,c,0],[0,c,0]],.22)+F([[0,c,0],[a,c,0],[a,c,b],[0,c,b]],.38)+F([[a,0,0],[a,0,b],[a,c,b],[a,c,0]],.12);
 if(o.grid){const L=(s,t)=>line(p(s),p(t),{col,w:1});
  for(let i=1;i<a;i++)g+=L([i,0,0],[i,c,0])+L([i,c,0],[i,c,b]);
  for(let j=1;j<c;j++)g+=L([0,j,0],[a,j,0])+L([a,j,0],[a,j,b]);
  for(let k=1;k<b;k++)g+=L([0,c,k],[a,c,k])+L([a,0,k],[a,c,k])}
 return g+'</g>'}
/* cylinder / cone on a base ellipse centred at (cx, by); hR = R*u, H = h*u in px */
const RY=.32;
function cyl3(cx,by,rx,H,o={}){const col=o.col||C.b,ry=rx*RY,cls=o.cls?` class="${o.cls}"`:'';
 return `<g${cls}><path d="M${cx-rx} ${by} A${rx} ${ry} 0 0 1 ${cx+rx} ${by}" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="5 4"/>`+
  `<path d="M${cx-rx} ${by-H} V${by} A${rx} ${ry} 0 0 0 ${cx+rx} ${by} V${by-H}" fill="${col}" fill-opacity="${o.op??.2}" stroke="${col}" stroke-width="2"/>`+
  `<ellipse cx="${cx}" cy="${by-H}" rx="${rx}" ry="${ry}" fill="${col}" fill-opacity="${(o.op??.2)+.15}" stroke="${col}" stroke-width="2"/></g>`}
function cone3(cx,by,rx,H,o={}){const col=o.col||C.a,ry=rx*RY,cls=o.cls?` class="${o.cls}"`:'';
 return `<g${cls}><path d="M${cx-rx} ${by} A${rx} ${ry} 0 0 1 ${cx+rx} ${by}" fill="none" stroke="${col}" stroke-width="1.5" stroke-dasharray="5 4"/>`+
  `<path d="M${cx-rx} ${by} L${cx} ${by-H} L${cx+rx} ${by} A${rx} ${ry} 0 0 1 ${cx-rx} ${by}" fill="${col}" fill-opacity="${o.op??.3}" stroke="${col}" stroke-width="2" stroke-linejoin="round"/></g>`}
function ball3(cx,cy,r,o={}){const col=o.col||C.c,cls=o.cls?` class="${o.cls}"`:'';
 return `<g${cls}><circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity=".3" stroke="${col}" stroke-width="2"/><path d="M${cx-r} ${cy} A${r} ${r*RY} 0 0 0 ${cx+r} ${cy}" fill="none" stroke="${col}" stroke-width="1.5"/><path d="M${cx-r} ${cy} A${r} ${r*RY} 0 0 1 ${cx+r} ${cy}" fill="none" stroke="${col}" stroke-width="1.2" stroke-dasharray="4 4"/></g>`}
/* sand / water filled to height f·H inside a cylinder */
const fill3=(cx,by,rx,H,f,col,cls)=>{const ry=rx*RY,t=by-H*f;return `<path d="M${cx-rx} ${t} V${by} A${rx} ${ry} 0 0 0 ${cx+rx} ${by} V${t} A${rx} ${ry} 0 0 0 ${cx-rx} ${t}" fill="${col}" fill-opacity=".55"${cls?` class="${cls}"`:''}/>`};

const c3={intro:'Стереометрія — геометрія тіл. Майже всі формули тут з однієї ідеї: об’єм — це «площа основи, повторена на висоту», а поверхня — це розгортка, яку можна розкласти на столі.',
concepts:[
{id:'c3.volume',name:'Об’єм куба й паралелепіпеда',short:'V = abc',
 f:'Паралелепіпед: V = a · b · c, &nbsp; куб: V = a³',
 how:['Об’єм — скільки кубиків 1 × 1 × 1 вміщається в тіло.','Шар на дні — a · b кубиків, шарів c. Тому V = abc.','Ребро куба за об’ємом — число, яке в кубі дає V: a³ = 64 ⇒ a = 4.'],
 trap:'Виміри перемножують, а не додають, і не множать на 2: це вже формула поверхні.',
 lab:'solids',tasks:[6,0,5],
 comic:[
  {art:svg(box3(130,140,1,1,1,50,{col:C.a})+txt(225,95,'1 × 1 × 1',{size:16,col:C.lt,anchor:'start'})+txt(225,118,'= 1 кубик',{size:15,col:C.mu,anchor:'start'})),
   t:'Об’єм вимірюємо <b>кубиками</b>: кубик з ребром 1 має об’єм 1. Об’єм тіла — скільки таких кубиків у нього вміщається.'},
  {art:svg(box3(70,160,5,2,1,26,{grid:1})+txt(135,185,'5',{size:15,col:C.lt})+txt(225,158,'2',{size:15,col:C.lt})+txt(160,70,'5 · 2 = 10 кубиків',{size:16,col:C.d,cls:'cm-new'})),
   t:'Паралелепіпед 5 × 2 × 7. Почнемо з дна: один шар — це 5 рядів по 2, тобто <b>10 кубиків</b>.'},
  {art:svg(box3(70,185,5,2,7,22,{grid:1})+txt(46,110,'7',{size:15,col:C.lt})+txt(268,105,'10 · 7',{size:16,col:C.tx,cls:'cm-new'})+txt(268,130,'= 70',{size:20,col:C.d,cls:'cm-new'})),
   t:'Таких шарів <b>7</b> — по висоті. Разом 10 · 7 = 70. Тобто <b>V = a · b · c</b>: площа дна, помножена на висоту.'},
  {art:svg(box3(90,170,3,3,3,32,{col:C.c,grid:1})+txt(278,90,'3 · 3 · 3',{size:16,col:C.tx})+txt(278,116,'= 3³ = 27',{size:17,col:C.d,cls:'cm-new'})),
   t:'У куба всі ребра однакові, тому <b>V = a³</b>. Куб з ребром 3 — це 27 кубиків: три шари по 9.'},
  {art:eq([['a³ = 64',24],['4 · 4 · 4 = 64 ✓',20,C.d,'cm-new'],['8 · 8 = 64, але 8³ = 512 ✗',17,C.ac,'cm-new']]),ada:1,
   t:'Якщо відомий об’єм, ребро шукаємо навпаки: яке число <b>в кубі</b> дає 64? Це 4. Не плутай із квадратом.'}
 ]},
{id:'c3.surface',name:'Поверхня й діагональ',short:'S = 6a², d² = a² + b² + c²',
 f:'Куб: S = 6a², &nbsp; паралелепіпед: d² = a² + b² + c²',
 how:['Площа поверхні — сума площ усіх граней: розгорни тіло на площину.','У куба 6 однакових граней-квадратів.','Діагональ паралелепіпеда — двічі теорема Піфагора.'],
 trap:'Поверхню рахують квадратиками, а об’єм — кубиками: для куба з ребром 4 це 96 і 64 — різні речі.',
 lab:'nets',tasks:[2,4],
 comic:[
  {art:svg((()=>{const s=36,x0=88,y0=-8;let g='';[[1,0],[0,1],[1,1],[2,1],[3,1],[1,2]].forEach(([i,j],k)=>g+=`<rect x="${x0+i*s}" y="${y0+18+j*s}" width="${s}" height="${s}" fill="${[C.a,C.b,C.c,C.d,C.b,C.a][k]}" fill-opacity=".35" stroke="${C.tx}" stroke-width="2"/>`);
   return g+txt(160,150,'6 однакових квадратів',{size:15,col:C.lt,cls:'cm-new'})})()),
   t:'Розріжемо куб по ребрах і розкладемо на столі. Вийде <b>розгортка</b> — шість однакових квадратів.'},
  {art:eq([['одна грань: 4² = 16',19,C.mu],['S = 6 · 16 = 96',24,C.d,'cm-new'],['а об’єм 4³ = 64 — це кубики',16,C.lt,'cm-new']]),
   t:'Для куба з ребром 4: кожна грань — 16, граней 6, разом <b>96</b>. Поверхня — це «скільки фарби», а об’єм — «скільки води».'},
  {art:svg((()=>{const p=P3(90,175,22);return box3(90,175,3,2,6,22,{col:C.b})+line(p([0,0,0]),p([3,0,2]),{col:C.a,w:3,dash:1,cls:'cm-new'})+
   txt(p([1.5,0,0])[0],p([1.5,0,0])[1]+17,'a = 3',{size:13,col:C.lt})+txt(p([3,0,1])[0]+30,p([3,0,1])[1]+8,'b = 2',{size:13,col:C.lt})+txt(244,120,'d₁² = a² + b²',{size:15,col:C.a,cls:'cm-new'})+txt(244,142,'= 9 + 4 = 13',{size:15,col:C.a,cls:'cm-new'})})()),
   t:'Паралелепіпед 3 × 2 × 6. Спершу діагональ дна <b>d₁</b>: вона — гіпотенуза прямокутного трикутника з катетами a і b.'},
  {art:svg((()=>{const p=P3(90,175,22),A=p([0,0,0]),B=p([3,0,2]),T=p([3,6,2]);return box3(90,175,3,2,6,22,{col:C.b})+
   `<polygon points="${[A,B,T].map(v=>v.join(',')).join(' ')}" fill="${C.a}" fill-opacity=".25"/>`+line(A,B,{col:C.a,w:3,dash:1})+line(B,T,{col:C.lt,w:2.5})+line(A,T,{col:C.ac,w:3.5,cls:'cm-new'})+right(B,A,T,9)+
   txt(T[0]+8,(B[1]+T[1])/2+20,'c = 6',{size:13,col:C.lt,anchor:'start'})+txt(258,40,'d² = d₁² + c²',{size:15,col:C.ac,cls:'cm-new'})+txt(258,62,'= a² + b² + c²',{size:15,col:C.ac,cls:'cm-new'})})()),
   t:'Тепер вертикальний трикутник: катети <b>d₁</b> і висота <b>c</b>, гіпотенуза — діагональ тіла <b>d</b>. Піфагор удруге: d² = d₁² + c² = <b>a² + b² + c²</b>.'},
  {art:eq([['d² = 4 + 9 + 36 = 49',21],['d = 7',26,C.d,'cm-new'],['не 49 і не 2 + 3 + 6',16,C.ac,'cm-new']]),ada:1,t:'Для вимірів 2, 3, 6: додаємо <b>квадрати</b>, а в кінці не забуваємо добути корінь.'}
 ]},
{id:'c3.cylinder',name:'Циліндр',short:'V = πR²h, S = 2πRh',
 f:'Циліндр: V = πR²h, &nbsp; бічна поверхня S = 2πRh',
 how:['Об’єм циліндра — площа основи (круга πR²) на висоту, як у паралелепіпеда.','Бічна поверхня розгортається в прямокутник 2πR × h.','Повна поверхня — бічна плюс два круги: 2πRh + 2πR².'],
 trap:'R підносимо до квадрата в об’ємі, а в бічній поверхні — ні. І не ділимо на 3: це конус.',
 lab:'nets',tasks:[1,8],
 comic:[
  {art:svg([0,1,2,3,4,5].map(i=>cyl3(160,180-i*22,60,16,{col:C.a,op:.35,cls:i?'cm-new':''})).join('')+txt(262,70,'монети',{size:14,col:C.mu,anchor:'start'})),
   t:'Циліндр — це стос однакових кругів, як стовпчик монет. Кожен круг має площу <b>πR²</b>.'},
  {art:svg(cyl3(110,165,48,120,{col:C.b})+line([110,165],[158,165],{col:C.lt,w:2.5})+txt(134,182,'R = 2',{size:13,col:C.lt})+line([110,165],[110,45],{col:C.ac,w:2,dash:1})+txt(100,110,'h = 5',{size:13,col:C.ac,anchor:'end'})+
   txt(245,80,'πR² · h',{size:18,col:C.tx,cls:'cm-new'})+txt(245,108,'= 4π · 5',{size:16,col:C.lt,cls:'cm-new'})+txt(245,136,'= 20π',{size:20,col:C.d,cls:'cm-new'})),
   t:'Тому об’єм — як у паралелепіпеда: <b>площа основи × висота</b>. V = πR²h. Для R = 2, h = 5: π · 4 · 5 = <b>20π</b>.'},
  {art:svg(cyl3(52,150,33,66,{col:C.b})+line([52+33,150],[52+33,84],{col:C.ac,w:3})+`<rect x="104" y="84" width="207" height="66" fill="${C.b}" fill-opacity=".2" stroke="${C.b}" stroke-width="2" class="cm-new"/>`+
   line([104,84],[104,150],{col:C.ac,w:3,cls:'cm-new'})+line([311,84],[311,150],{col:C.ac,w:3,cls:'cm-new'})+txt(207,172,'2πR — довжина кола основи',{size:13,col:C.lt,cls:'cm-new'})+txt(207,122,'h',{size:16,col:C.tx,cls:'cm-new'})),
   t:'Бічну поверхню розріжемо вздовж <b style="color:#ff5a4e">червоної лінії</b> й розгорнемо. Вийде прямокутник: висота <b>h</b>, а довжина — це обвід основи, <b>2πR</b>.'},
  {art:eq([['S = 2πR · h',22],['= 2π · 3 · 4 = 24π',20,C.d,'cm-new'],['+ дві основи 2 · 9π = повна 42π',15,C.mu,'cm-new']]),ada:1,
   t:'Бічна поверхня — площа цього прямокутника: <b>2πRh</b>. Для R = 3, h = 4 це 24π. Якщо питають лише бічну, круги-основи не додаємо.'}
 ]},
{id:'c3.cone',name:'Конус і куля',short:'⅓ циліндра, ⁴⁄₃πR³',
 f:`Конус: V = ${fr(1,3)}πR²h, &nbsp; куля: V = ${fr(4,3)}πR³`,
 how:['Конус — рівно третина циліндра з такою самою основою й висотою.','Об’єм кулі — ⁴⁄₃πR³: радіус у кубі.','Конус, куля й циліндр висоти 2R відносяться як 1 : 2 : 3.'],
 trap:'Конус менший за циліндр у 3 рази, а не більший і не вдвічі. А в кулі радіус — у кубі, не в квадраті.',
 lab:'solids',tasks:[3,9,7],
 comic:[
  {art:svg(cyl3(110,170,60,130,{col:C.mu,op:.08})+cone3(110,170,60,130,{col:C.a,cls:'cm-new'})+txt(190,100,'та сама основа',{size:13,col:C.mu,anchor:'start'})+txt(190,120,'та сама висота',{size:13,col:C.mu,anchor:'start'})),
   t:'Поставимо конус усередину циліндра з такою самою основою і висотою. Видно, що конус менший. Але у скільки разів?'},
  {art:svg(cone3(60,170,34,74,{col:C.a})+txt(60,196,'пісок',{size:12,col:C.mu})+txt(122,130,'→',{size:24,col:C.mu})+
   cyl3(220,170,34,74,{col:C.mu,op:.08})+fill3(220,170,34,74,1/3,C.a)+fill3(220,170,34,74,2/3,C.a,'cm-new')+fill3(220,170,34,74,1,C.a,'cm-new')+
   txt(270,150,'1',{size:14,col:C.lt,anchor:'start'})+txt(270,125,'2',{size:14,col:C.lt,anchor:'start',cls:'cm-new'})+txt(270,100,'3',{size:14,col:C.lt,anchor:'start',cls:'cm-new'})),
   t:'Насипаємо конус піском і пересипаємо в циліндр. Один конус — третина висоти, другий — дві третини… <b>Рівно три конуси</b> заповнюють циліндр.'},
  {art:eq([['V = ⅓ · πR²h',22],['R = 3, h = 4: ⅓ · 9π · 4 = 12π',17,C.d,'cm-new'],['циліндр 45 ⇒ конус 45 : 3 = 15',17,C.lt,'cm-new']]),
   t:'Отже <b>V конуса = ⅓πR²h</b>. Без ⅓ вийшов би об’єм циліндра — найчастіша помилка.'},
  {art:svg(cone3(60,165,34,68,{col:C.a})+ball3(160,131,34)+cyl3(260,165,34,68,{col:C.b})+txt(60,188,'1',{size:17,col:C.a})+txt(160,188,'2',{size:17,col:C.c})+txt(260,188,'3',{size:17,col:C.b})+
   txt(160,40,'висота у всіх 2R',{size:13,col:C.mu})+txt(110,188,':',{size:17,col:C.mu})+txt(210,188,':',{size:17,col:C.mu})),
   t:'А куля? Ще Архімед помітив: конус, куля й циліндр однакової ширини й висоти <b>2R</b> мають об’єми <b>1 : 2 : 3</b>. Кулю в циліндрі він навіть просив зобразити на своєму надгробку.'},
  {art:eq([['циліндр: πR² · 2R = 2πR³',17,C.b],['куля = ⅔ циліндра',17,C.c,'cm-new'],['V = ⅔ · 2πR³ = ⁴⁄₃πR³',19,C.d,'cm-new'],['R = 3: ⁴⁄₃ · 27π = 36π',17,C.lt,'cm-new']]),ada:1,
   t:'Циліндр висоти 2R має об’єм 2πR³, а куля — дві третини від нього: <b>⁴⁄₃πR³</b>. Радіус — у кубі: для R = 3 це 27, і V = 36π.'}
 ]}
]};

/* ================= d2: Рух і робота ================= */
/* road from x0 to x1 at y, tick labels [[x,label],...] */
function road(x0,x1,y,ticks=[]){return `<rect x="${x0}" y="${y-7}" width="${x1-x0}" height="14" rx="7" fill="${C.f}" stroke="${C.ln}" stroke-width="2"/>`+line([x0+8,y],[x1-8,y],{col:C.mu,w:1.5,dash:1})+
 ticks.map(([x,l,col])=>line([x,y+9],[x,y+16],{col:col||C.mu,w:2})+txt(x,y+31,l,{size:12,col:col||C.mu})).join('')}
const mover=(x,y,col,cls)=>`<g${cls?` class="${cls}"`:''}><circle cx="${x}" cy="${y-16}" r="9" fill="${col}" stroke="${C.tx}" stroke-width="2"/></g>`;
const arrowR=(x0,x1,y,col,lab,cls)=>{const d=x1>x0?1:-1;return `<g${cls?` class="${cls}"`:''}>`+line([x0,y],[x1,y],{col,w:3})+`<polygon points="${x1},${y} ${x1-8*d},${y-5} ${x1-8*d},${y+5}" fill="${col}"/>`+(lab?txt((x0+x1)/2,y-8,lab,{size:13,col}):'')+'</g>'};
/* a bar of n cells; segs = [[from,count,col,cls],...] */
function cells(x,y,w,h,n,segs=[]){const cw=w/n;let g='';
 segs.forEach(([f,c,col,cls])=>g+=`<rect x="${(x+f*cw).toFixed(1)}" y="${y}" width="${(c*cw).toFixed(1)}" height="${h}" fill="${col}" fill-opacity=".55"${cls?` class="${cls}"`:''}/>`);
 for(let i=0;i<=n;i++)g+=line([+(x+i*cw).toFixed(1),y],[+(x+i*cw).toFixed(1),y+h],{col:C.tx,w:i%n?1:2});
 return g+line([x,y],[x+w,y],{col:C.tx,w:2})+line([x,y+h],[x+w,y+h],{col:C.tx,w:2})}

const d2={intro:'Задачі на рух і роботу — це одна ідея в різному одязі: «скільки за одиницю часу». Швидкість — кілометри за годину, продуктивність — частина роботи за годину.',
concepts:[
{id:'d2.svt',name:'Шлях, швидкість, час',short:'s = v · t',
 f:'s = v · t, &nbsp; v = s : t, &nbsp; t = s : v; &nbsp; за течією v + v<sub>теч</sub>, проти течії v − v<sub>теч</sub>',
 how:['Швидкість — скільки проходимо за одну годину.','Шлях — швидкість, повторена стільки разів, скільки годин.','Течія додається до швидкості катера, коли допомагає, і віднімається, коли заважає.'],
 trap:'Швидкість — це шлях поділити на час, а не помножити: 12 км за 3 год — це 4 км/год.',
 lab:'meet',tasks:[0,5,2,8],
 comic:[
  {art:svg(road(20,300,110,[[30,'0'],[130,'80'],[230,'160'],[280,'200',C.d]])+mover(30,110,C.a)+arrowR(36,124,70,C.a,'1 год')+arrowR(136,224,70,C.a,'1 год','cm-new')+arrowR(236,274,70,C.d,'½','cm-new')+txt(300,160,'км',{size:12,col:C.mu,anchor:'end'})),
   t:'Автомобіль їде <b>80 км/год</b> — тобто кожну годину додає 80 км. За 2,5 години: 80 + 80 + 40 = <b>200 км</b>. Це і є s = v · t.'},
  {art:svg(`<polygon points="160,25 250,165 70,165" fill="${C.f}" stroke="${C.a}" stroke-width="2.5"/>`+line([100,110],[220,110],{col:C.a,w:2})+line([160,110],[160,165],{col:C.a,w:2})+
   txt(160,95,'s',{size:26,col:C.lt})+txt(122,148,'v',{size:24,col:C.b})+txt(198,148,'t',{size:24,col:C.d})+txt(280,60,'закрий',{size:12,col:C.mu})+txt(280,76,'шукане',{size:12,col:C.mu})),
   t:'Зручний трикутник: закрий пальцем те, що шукаєш. Шукаєш <b>s</b> — лишається v · t. Шукаєш <b>v</b> — лишається s над t, тобто <b>s : t</b>.'},
  {art:eq([['12 км за 3 год',20,C.mu],['v = 12 : 3 = 4 км/год',22,C.d,'cm-new'],['не 12 · 3 = 36',17,C.ac,'cm-new']]),t:'Пішохід пройшов 12 км за 3 години. За одну годину — третину шляху: <b>4 км/год</b>.'},
  {art:svg(`<rect x="10" y="80" width="300" height="70" rx="12" fill="${C.b}" fill-opacity=".15"/>`+[30,110,190].map(x=>arrowR(x,x+40,140,C.b,'')).join('')+txt(275,145,'течія 2',{size:12,col:C.b})+
   `<path d="M70 100 L150 100 L165 112 L150 124 L70 124 Z" fill="${C.f}" stroke="${C.tx}" stroke-width="2.5"/>`+arrowR(170,250,112,C.a,'18')+
   txt(160,40,'за течією: 18 + 2 = 20',{size:15,col:C.d,cls:'cm-new'})+txt(160,62,'проти: 18 − 2 = 16',{size:15,col:C.ac,cls:'cm-new'})),
   t:'Катер пливе 18 км/год, а річка сама несе його ще на 2. <b>За течією</b> швидкості додаються: 20. <b>Проти течії</b> річка відштовхує назад: 16.'},
  {art:eq([['(18 + 2) · 3 = 60 км',21,C.d],['(20 − 3) · 3 = 51 км',21,C.b,'cm-new']]),ada:1,t:'Спершу знаходимо справжню швидкість, а вже потім множимо на час.'}
 ]},
{id:'d2.meet',name:'Назустріч, навздогін, середня',short:'зближення: v₁ ± v₂',
 f:'Назустріч: v<sub>зб</sub> = v₁ + v₂, &nbsp; навздогін: v<sub>зб</sub> = v₁ − v₂, &nbsp; t = відстань : v<sub>зб</sub>',
 how:['Дивись не на кожного окремо, а на відстань між ними: на скільки вона зменшується щогодини.','Назустріч — обидва «з’їдають» відстань, швидкості додаються.','Середня швидкість = увесь шлях : увесь час.'],
 trap:'Середня швидкість — не середнє арифметичне: на повільній ділянці проводиш більше часу.',
 lab:'meet',tasks:[3,6,9],
 comic:[
  {art:svg(road(20,300,120,[[30,'0'],[290,'90 км']])+mover(30,120,C.a)+mover(290,120,C.b)+arrowR(40,90,80,C.a,'20')+arrowR(280,220,80,C.b,'25')+txt(160,180,'90 км між ними',{size:13,col:C.lt})),
   t:'Два велосипедисти рушили назустріч з міст за 90 км: один 20 км/год, другий 25 км/год. Коли зустрінуться?'},
  {art:svg(road(20,300,120,[[30,'0'],[88,'20'],[218,'65'],[290,'90']])+mover(88,120,C.a)+mover(218,120,C.b)+line([96,150],[210,150],{col:C.lt,w:2})+txt(153,170,'лишилось 45',{size:13,col:C.lt})+
   txt(160,50,'за годину ближче на 20 + 25 = 45',{size:15,col:C.d,cls:'cm-new'})),
   t:'За одну годину відстань між ними зменшилась на <b>20 + 25 = 45 км</b>. Це швидкість зближення. Лишилось 45 — ще година. Разом <b>90 : 45 = 2 год</b>.'},
  {art:svg(road(20,300,120,[[40,'0'],[120,'6 км']])+mover(40,120,C.a)+mover(120,120,C.b)+arrowR(50,130,80,C.a,'15')+arrowR(130,165,80,C.b,'5')+
   txt(160,175,'щогодини ближче на 15 − 5 = 10',{size:14,col:C.d,cls:'cm-new'})),
   t:'<b>Навздогін</b>: пішохід попереду теж іде, тож велосипедист «відвойовує» лише різницю — 15 − 5 = 10 км/год. 6 км : 10 = <b>0,6 год</b> (36 хв).'},
  {art:svg(`<rect x="30" y="70" width="104" height="40" rx="6" fill="${C.b}" fill-opacity=".45" stroke="${C.b}" stroke-width="2"/><rect x="134" y="70" width="156" height="40" rx="6" fill="${C.ac}" fill-opacity=".45" stroke="${C.ac}" stroke-width="2"/>`+
   txt(82,95,'2 год',{size:14})+txt(212,95,'3 год',{size:14})+txt(82,58,'туди 60',{size:13,col:C.b})+txt(212,58,'назад 40',{size:13,col:C.ac})+
   txt(160,145,'240 км : 5 год = 48 км/год',{size:16,col:C.d,cls:'cm-new'})+txt(160,172,'а не (60 + 40) : 2 = 50',{size:14,col:C.ac,cls:'cm-new'})),
   t:'Туди 120 км по 60 — 2 години, назад по 40 — 3 години. На повільній дорозі машина була <b>довше</b>, тому середня ближча до 40: увесь шлях на весь час = <b>48</b>.'},
  {art:eq([['назустріч: v₁ + v₂',20,C.d],['навздогін: v₁ − v₂',20,C.b,'cm-new'],['середня: s<tspan font-size="13">усе</tspan> : t<tspan font-size="13">усе</tspan>',20,C.lt,'cm-new']]),ada:1,t:'Три правила — і всі з однієї думки: дивись, як змінюється відстань і скільки часу минуло насправді.'}
 ]},
{id:'d2.work',name:'Спільна робота',short:'продуктивності додаються',
 f:'Уся робота = 1, &nbsp; продуктивність = 1 : час; &nbsp; разом: p₁ + p₂, &nbsp; час = 1 : (p₁ + p₂)',
 how:['Якщо роботу роблять за 6 год, то за годину — 1/6 роботи.','Разом за годину роблять суму частинок.','Однакові робітники: порахуй «людино-дні» й поділи на нову кількість людей.'],
 trap:'Час не додають і не усереднюють: разом працюють швидше за найшвидшого з них.',
 lab:'pool',tasks:[1,7,4],
 comic:[
  {art:svg(txt(20,46,'1-ша: 6 год',{size:13,col:C.a,anchor:'start'})+cells(110,30,190,24,6,[[0,1,C.a]])+txt(20,106,'2-га: 3 год',{size:13,col:C.b,anchor:'start'})+cells(110,90,190,24,3,[[0,1,C.b]])+
   txt(160,160,'за 1 годину: ⅙ і ⅓ басейну',{size:15,col:C.lt,cls:'cm-new'})),
   t:'Увесь басейн — це <b>1</b>. Перша труба наповнює його за 6 год, тож за годину — <b>⅙</b>. Друга за 3 год — щогодини <b>⅓</b>.'},
  {art:svg(cells(30,50,260,30,6,[[0,1,C.a],[1,2,C.b],[3,1,C.a,'cm-new'],[4,2,C.b,'cm-new']])+txt(105,105,'1-ша година',{size:13,col:C.mu})+txt(235,105,'2-га година',{size:13,col:C.mu,cls:'cm-new'})+
   txt(160,150,'⅙ + ⅓ = ½ за годину',{size:17,col:C.d})+txt(160,176,'увесь басейн за 2 год',{size:15,col:C.d,cls:'cm-new'})),
   t:'Разом за годину: ⅙ + ⅓ = 1/6 + 2/6 = <b>½</b> басейну. Половина за годину — отже, весь басейн за <b>2 години</b>.'},
  {art:eq([['не (6 + 3) = 9',19,C.ac],['не (6 + 3) : 2 = 4,5',19,C.ac],['2 год — швидше за кожну!',19,C.d,'cm-new']]),t:'Пастка: додати чи усереднити час. Але друга труба сама справляється за 3 години — удвох точно не довше. Разом завжди <b>швидше за найшвидшого</b>.'},
  {art:svg(cells(30,50,260,30,12,[[0,3,C.a],[3,1,C.b],[4,3,C.a,'cm-new'],[7,1,C.b,'cm-new'],[8,3,C.a,'cm-new'],[11,1,C.b,'cm-new']])+
   txt(160,115,'майстер ¼ = 3/12, учень 1/12',{size:14,col:C.lt})+txt(160,145,'разом 4/12 = ⅓ за годину',{size:15,col:C.d,cls:'cm-new'})+txt(160,172,'⇒ 3 години',{size:16,col:C.d,cls:'cm-new'})),
   t:'Майстер — за 4 год, учень — за 12. Поділимо роботу на 12 клітинок: щогодини майстер робить 3, учень 1. Разом 4 клітинки — за <b>3 години</b>.'},
  {art:svg((()=>{let g='';for(let r=0;r<3;r++)for(let c=0;c<12;c++)g+=`<rect x="${16+c*20}" y="${22+r*20}" width="18" height="17" rx="3" fill="${C.a}" fill-opacity=".5"/>`;
   for(let r=0;r<4;r++)for(let c=0;c<9;c++)g+=`<rect x="${46+c*20}" y="${108+r*20}" width="18" height="17" rx="3" fill="${C.d}" fill-opacity=".5" class="cm-new"/>`;
   return g+txt(312,54,'3 × 12',{size:12,col:C.a,anchor:'end'})+txt(276,150,'4 × 9',{size:12,col:C.d,anchor:'end',cls:'cm-new'})})()),ada:1,
   t:'3 робітники по 12 днів — це <b>36 людино-днів</b> роботи. Якщо людей 4, ті самі 36 клітинок складаються в 4 ряди по <b>9 днів</b>. Більше людей — менше днів.'}
 ]}
]};

/* ================= d3: Ймовірність і статистика ================= */
const PIPS={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
function die(x,y,n,s,o={}){const col=o.col||C.tx;return `<g${o.cls?` class="${o.cls}"`:''}><rect x="${x-s/2}" y="${y-s/2}" width="${s}" height="${s}" rx="${s/6}" fill="${o.fill||C.f}" stroke="${col}" stroke-width="2.5"/>`+
 PIPS[n].map(([i,j])=>`<circle cx="${x+i*s*.26}" cy="${y+j*s*.26}" r="${s*.08}" fill="${col}"/>`).join('')+'</g>'}
const card=(x,y,t,col,o={})=>`<g${o.cls?` class="${o.cls}"`:''}><rect x="${x-17}" y="${y-20}" width="34" height="40" rx="7" fill="${o.fill?col:C.f}" fill-opacity="${o.fill?.35:1}" stroke="${col}" stroke-width="2.5"/>`+txt(x,y+7,t,{size:18,col:o.tcol||C.tx})+'</g>';
/* n balls in rows of `per`, first `k` coloured col1 */
function balls(x0,y0,n,k,per,r,col1,col2,cls){let g='';for(let i=0;i<n;i++){const cx=x0+(i%per)*(2*r+4),cy=y0+Math.floor(i/per)*(2*r+4);g+=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${i<k?col1:col2}" fill-opacity=".85"${cls?` class="${cls}"`:''}/>`}return g}
/* bar chart of values, unit u px, baseline y, bar width w, gap */
function bars(vals,x0,y,u,w,gap,col,o={}){return vals.map((v,i)=>{const x=x0+i*(w+gap);return `<rect x="${x}" y="${y-v*u}" width="${w}" height="${v*u}" rx="3" fill="${col}" fill-opacity=".45" stroke="${col}" stroke-width="2"/>`+txt(x+w/2,y+16,String(v),{size:13,col:C.tx})}).join('')+line([x0-6,y],[x0+vals.length*(w+gap)-gap+6,y],{col:C.mu,w:2})}

const d3={intro:'Ймовірність — це «яка частка всіх можливих випадків нам підходить». Статистика — як описати купу чисел одним числом. А комбінаторика рахує ці випадки, не виписуючи всі.',
concepts:[
{id:'d3.prob',name:'Класична ймовірність',short:'P = сприятливі : усі',
 f:`P = ${fr('сприятливі наслідки','усі рівноможливі наслідки')}, &nbsp; 0 ≤ P ≤ 1`,
 how:['Спершу порахуй усі рівноможливі наслідки, потім ті, що підходять.','Ділимо на ВСІ наслідки, а не на «інші».','Кілька підкидань — випиши всі пари: ГГ, ГЦ, ЦГ, ЦЦ.'],
 trap:'5 червоних і 15 синіх: P = 5/20, а не 5/15 — ділимо на всі кульки.',
 lab:'urn',tasks:[0,3,10,6],
 comic:[
  {art:svg([1,2,3,4,5,6].map((n,i)=>die(40+i*48,80,n,38,{col:n%2?C.mu:C.tx})).join('')+[2,4,6].map(n=>`<rect x="${40+(n-1)*48-23}" y="57" width="46" height="46" rx="9" fill="none" stroke="${C.d}" stroke-width="3" class="cm-new"/>`).join('')+
   txt(160,145,'парні: 3 з 6',{size:17,col:C.d,cls:'cm-new'})+txt(160,172,'P = 3/6 = ½',{size:19,col:C.d,cls:'cm-new'})),
   t:'У кубика 6 граней, і кожна випадає однаково часто. Парні — 2, 4, 6: <b>три з шести</b>. Ймовірність — це саме ця частка: 3/6 = <b>½</b>.'},
  {art:svg(balls(40,40,20,5,10,11,C.ac,C.b)+txt(160,120,'усього 20, червоних 5',{size:15,col:C.lt})+txt(160,148,'P = 5/20 = 0,25',{size:19,col:C.d,cls:'cm-new'})+txt(160,176,'не 5/15',{size:15,col:C.ac,cls:'cm-new'})),
   t:'У коробці 5 червоних і 15 синіх кульок. Тягнемо одну навмання — кожна з <b>20</b> має рівний шанс. Червоних 5, тож P = 5/20 = <b>0,25</b>.'},
  {art:svg((()=>{let g='';g+=txt(30,104,'старт',{size:12,col:C.mu,anchor:'start'});
   const lv1=[['Г',60],['Ц',140]];lv1.forEach(([l,y])=>{g+=line([75,100],[140,y],{col:C.mu,w:2})+txt(155,y+5,l,{size:16,col:C.a})});
   lv1.forEach(([a,y])=>[['Г',-20],['Ц',20]].forEach(([b,d])=>{g+=line([168,y],[228,y+d],{col:C.mu,w:2,cls:'cm-new'})+txt(243,y+d+5,b,{size:16,col:C.b,cls:'cm-new'})+txt(285,y+d+5,a+b,{size:15,col:a+b==='ГГ'?C.d:C.tx,cls:'cm-new'})}));
   return g})()),t:'Монету підкидаємо двічі. Розгалужуємо: спершу Г або Ц, потім знову Г або Ц. Наслідків <b>чотири</b>: ГГ, ГЦ, ЦГ, ЦЦ. Два герби — лише один з них: <b>P = ¼</b>.'},
  {art:eq([['ГЦ ≠ ЦГ',22],['тому наслідків 4, а не 3',17,C.lt,'cm-new'],['хоча б один герб: 3/4',17,C.mu,'cm-new']]),ada:1,t:'Пастка: «один герб і одна цифра» буває двома способами — спершу герб або спершу цифра. Тому ГЦ і ЦГ — різні наслідки.'}
 ]},
{id:'d3.mean',name:'Середнє арифметичне',short:'сума : кількість',
 f:`Середнє = ${fr('сума','кількість')}, &nbsp; сума = середнє · кількість`,
 how:['Додай усі числа й поділи на те, скільки їх.','Середнє — це рівень, до якого можна «вирівняти» всі стовпчики.','Якщо відоме середнє, сума = середнє · кількість.'],
 trap:'Середнє — не число посередині запису і не середнє найменшого й найбільшого.',
 lab:'stats',tasks:[1,7],
 comic:[
  {art:svg(bars([4,7,9,12,8],55,170,11,34,12,C.b)),t:'П’ять чисел: 4, 7, 9, 12, 8 — як стовпчики різної висоти.'},
  {art:svg(bars([4,7,9,12,8],55,170,11,34,12,C.b)+line([45,170-8*11],[285,170-8*11],{col:C.d,w:2.5,dash:1,cls:'cm-new'})+txt(300,170-8*11+5,'8',{size:16,col:C.d,cls:'cm-new'})+
   [4,7,9,12,8].map((v,i)=>v>8?`<rect x="${55+i*46}" y="${170-v*11}" width="34" height="${(v-8)*11}" fill="${C.a}" fill-opacity=".7" class="cm-new"/>`:v<8?`<rect x="${55+i*46}" y="${170-8*11}" width="34" height="${(8-v)*11}" fill="none" stroke="${C.a}" stroke-dasharray="4 3" class="cm-new"/>`:'').join('')),
   t:'Переллємо «зайве» з високих стовпчиків у низькі, щоб усі стали однакові. Вони вирівняються на рівні <b>8</b> — це і є середнє.'},
  {art:eq([['4 + 7 + 9 + 12 + 8 = 40',20],['40 : 5 = 8',24,C.d,'cm-new'],['а не 9 — число посередині запису',15,C.ac,'cm-new']]),t:'Рахувати переливання не треба: вся «вода» — це сума 40, а стовпчиків 5. Кожному дістанеться <b>40 : 5 = 8</b>.'},
  {art:svg(bars([6,6,6,6,6],55,170,13,34,12,C.d)+txt(160,30,'5 чисел із середнім 6',{size:15,col:C.lt})+txt(160,52,'сума = 6 · 5 = 30',{size:17,col:C.d,cls:'cm-new'})),ada:1,
   t:'Навпаки: якщо середнє п’яти чисел — 6, то після вирівнювання маємо 5 стовпчиків по 6. Уся сума — <b>6 · 5 = 30</b>.'}
 ]},
{id:'d3.median',name:'Медіана й мода',short:'посередині й найчастіше',
 f:'Медіана — число посередині впорядкованого ряду, &nbsp; мода — значення, що трапляється найчастіше',
 how:['Для медіани спершу впорядкуй числа за зростанням.','Якщо чисел парна кількість — медіана є середнім двох середніх.','Моду шукай підрахунком: яке число повторюється найбільше разів.'],
 trap:'Медіану шукають у впорядкованому ряді, а не посередині запису.',
 lab:'stats',tasks:[2,9,5],
 comic:[
  {art:svg([3,9,1,7,5].map((v,i)=>card(64+i*48,55,v,C.mu)).join('')+[1,3,5,7,9].map((v,i)=>card(64+i*48,140,v,v===5?C.d:C.b,{cls:'cm-new',fill:v===5})).join('')+txt(160,103,'↓ впорядкуємо',{size:13,col:C.mu,cls:'cm-new'})),
   t:'Ряд 3, 9, 1, 7, 5. Посередині запису стоїть 1 — але це випадковість. Спершу <b>впорядкуємо</b>: 1, 3, 5, 7, 9. Тепер посередині <b>5</b> — це медіана.'},
  {art:svg([2,4,6,8].map((v,i)=>card(88+i*48,70,v,v===4||v===6?C.d:C.b,{fill:v===4||v===6})).join('')+txt(160,140,'(4 + 6) : 2 = 5',{size:19,col:C.d,cls:'cm-new'})),
   t:'Якщо чисел парна кількість, посередині стоять <b>два</b>. Тоді медіана — їхнє середнє: для 2, 4, 6, 8 це (4 + 6) : 2 = 5.'},
  {art:svg([3,6,8,9,10].map((v,i)=>txt(50+i*55,176,v,{size:15,col:v===3?C.d:C.mu})).join('')+[[3,3],[6,1],[8,1],[9,1],[10,1]].map(([v,n],i)=>{let g='';for(let k=0;k<n;k++)g+=`<circle cx="${50+i*55}" cy="${150-k*26}" r="11" fill="${v===3?C.d:C.b}" fill-opacity=".7"${k?' class="cm-new"':''}/>`;return g}).join('')+
   txt(160,40,'3, 8, 3, 6, 3, 9, 10',{size:15,col:C.lt})),
   t:'<b>Мода</b> — найпопулярніше значення. Ряд 3, 8, 3, 6, 3, 9, 10: складемо однакові в стовпчик. Трійка трапляється тричі — <b>мода 3</b>.'},
  {art:svg([2,2,3,5,8].map((v,i)=>card(64+i*48,50,v,C.b)).join('')+txt(160,110,'мода 2 — двічі',{size:15,col:C.a,cls:'cm-new'})+txt(160,135,'медіана 3 — посередині',{size:15,col:C.d,cls:'cm-new'})+txt(160,160,'середнє 20 : 5 = 4',{size:15,col:C.b,cls:'cm-new'})),ada:1,
   t:'Один ряд — три різні «середини». Для 2, 2, 3, 5, 8: мода <b>2</b>, медіана <b>3</b>, середнє <b>4</b>. Тому важливо, що саме питають.'}
 ]},
{id:'d3.count',name:'Скільки способів',short:'множення й пари',
 f:`Правило множення: k · m; &nbsp; без повторень 3 · 2 · 1; &nbsp; обрати 2 з n: ${fr('n · (n − 1)','2')}`,
 how:['Заповнюй позиції по черзі й перемножуй кількість варіантів.','Якщо цифри не повторюються, на кожне наступне місце варіантів на 1 менше.','Коли порядок неважливий (пара чергових), ділимо на кількість перестановок.'],
 trap:'Пара «Аня і Богдан» — та сама, що «Богдан і Аня»: 5 · 4 = 20 рахує кожну пару двічі, відповідь 10.',
 lab:'urn',tasks:[8,4],
 comic:[
  {art:svg((()=>{let g='';const D=[1,2,3];D.forEach((a,i)=>{const y1=20+i*60;g+=card(40,y1+20,a,C.a);
   D.filter(x=>x!==a).forEach((b,j)=>{const y2=y1+j*27+2;g+=line([58,y1+20],[100,y2+12],{col:C.mu,w:1.5,cls:'cm-new'})+txt(115,y2+17,b,{size:16,col:C.b,cls:'cm-new'});
    const c=D.find(x=>x!==a&&x!==b);g+=txt(150,y2+17,'→ '+c,{size:16,col:C.c,cls:'cm-new'})+txt(205,y2+17,''+a+b+c,{size:16,col:C.d,cls:'cm-new'})})});
   return g+txt(280,100,'3 · 2 · 1',{size:15,col:C.lt,cls:'cm-new'})+txt(280,124,'= 6',{size:18,col:C.d,cls:'cm-new'})})()),
   t:'Трицифрові числа з 1, 2, 3 без повторень. На перше місце — <b>3</b> варіанти, на друге — вже <b>2</b>, на третє — <b>1</b>. Дерево має 3 · 2 · 1 = <b>6</b> гілок.'},
  {art:eq([['з повтореннями: 3 · 3 · 3 = 27',18,C.mu],['без повторень: 3 · 2 · 1 = 6',18,C.d,'cm-new'],['варіанти множаться, не додаються',15,C.lt,'cm-new']]),t:'Правило множення: якщо перший вибір має k варіантів, а для кожного з них другий — m, то разом <b>k · m</b>.'},
  {art:svg((()=>{const P=[0,1,2,3,4].map(i=>[160+70*Math.sin(i*2*Math.PI/5),100-70*Math.cos(i*2*Math.PI/5)]);let g='';
   for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)g+=line(P[i],P[j],{col:C.a,w:2,cls:'cm-new'});
   return g+P.map((p,i)=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="14" fill="${C.f}" stroke="${C.b}" stroke-width="2.5"/>`+txt(p[0].toFixed(1),(p[1]+5).toFixed(1),'АБВГД'[i],{size:14})).join('')+txt(290,180,'10 ліній',{size:14,col:C.a,anchor:'end',cls:'cm-new'})})()),
   t:'Обрати двох чергових з п’яти. Кожна пара — це лінія між двома учнями. Ліній рівно <b>10</b>.'},
  {art:eq([['5 · 4 = 20 впорядкованих пар',17,C.mu],['АБ і БА — одна пара',17,C.lt,'cm-new'],['20 : 2 = 10',23,C.d,'cm-new']]),ada:1,
   t:'Чому не 5 · 4 = 20? Так ми рахуємо «першого» і «другого» чергового — кожну пару двічі. Порядок не важливий, тож ділимо на 2: <b>10</b>.'}
 ]}
]};

return {a1,a2,a3,b1,b2,b3,c1,c2,c3,d1,d2,d3};
})();
