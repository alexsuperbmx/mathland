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

return {a1,c1};
})();
