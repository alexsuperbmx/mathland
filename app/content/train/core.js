/* Trainer: task types with fresh numbers every time.
   TY(level, id, concept, difficulty 1|2|3, name, make) registers a type. make(r) gets a seeded random source and returns
     {q, a: number, at?: 'shown answer', wr: [[wrong value, why], …], st, v}      open answer
     {q, ok: 'right option', no: [['wrong option', why], …], st, v}               one of five
   or null when the numbers came out ugly (then the next numbers are tried).
   st — the solution by steps: [what we do, how it looks, why (optional), picture (optional)].
   v — an independent check used only by tools/check-trainer.js: a number, true, or for sets a function of an option string.
   Type ids (<level>.<id>) are stored in S.tr: never rename them. */
const U=(()=>{
const M='−',SU='⁰¹²³⁴⁵⁶⁷⁸⁹',SB='₀₁₂₃₄₅₆₇₈₉';
const n=x=>{const v=Math.round(x*1e6)/1e6;return String(v===0?0:v).replace('-',M).replace('.',',')};
const p=x=>x<0?`(${n(x)})`:n(x);
/* signed tail: sg(-3) → " − 3", sg(0) → "" */
const sg=x=>x===0?'':x<0?` ${M} ${n(-x)}`:` + ${n(x)}`;
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),lcm=(a,b)=>Math.abs(a*b)/gcd(a,b);
const F=(a,b)=>{if(b<0){a=-a;b=-b}const g=gcd(a,b)||1;a/=g;b/=g;return b===1?n(a):(a<0?M:'')+fr(n(Math.abs(a)),n(b))};
const up=k=>String(k).split('').map(c=>SU[c]).join(''),dn=k=>String(k).split('').map(c=>SB[c]).join('');
/* polynomial, highest power first: pl([1,-5,6]) → x² − 5x + 6 */
const pl=(c,v='x')=>{let s='';const d=c.length-1;c.forEach((k,i)=>{if(!k)return;const e=d-i,a=Math.abs(k),t=(a===1&&e?'':n(a))+(e?v+(e>1?up(e):''):'');s+=s?(k<0?` ${M} `:' + ')+t:(k<0?M:'')+t});return s||'0'};
/* coefficient · symbol: kx(-1,'x') → −x */
const kx=(k,s)=>k===1?s:k===-1?M+s:n(k)+s;
/* factor with the given root: bx(3) → (x − 3), bx(0) → x */
const bx=(a,v='x')=>a===0?v:`(${v}${sg(-a)})`;
/* last line of a linear equation: fin(3,2) → 3x = 6, x = 2; fin(1,2) → x = 2 */
const fin=(k,x,v='x')=>(k===1?'':`${kx(k,v)} = ${n(k*x)}<br>`)+`${v} = ${n(x)}`;
const pw=(b,e)=>`${b}<sup>${e}</sup>`,lg=(b,x)=>`log<sub>${b}</sub>&nbsp;${x}`;
const iv=(a,b,ia,ib)=>`${ia?'[':'('}${isFinite(a)?n(a):M+'∞'}; ${isFinite(b)?n(b):'+∞'}${ib?']':')'}`;
const un=(...s)=>s.join(' ∪ ');
const S={'<':'&lt;','>':'&gt;','≤':'≤','≥':'≥'},flip={'<':'>','>':'<','≤':'≥','≥':'≤'};
const ok={'<':(a,b)=>a<b-1e-9,'>':(a,b)=>a>b+1e-9,'≤':(a,b)=>a<=b+1e-9,'≥':(a,b)=>a>=b-1e-9};
/* the ray x (sign) a as an interval */
const ray=(s,a)=>s==='<'?iv(-Infinity,a):s==='≤'?iv(-Infinity,a,0,1):s==='>'?iv(a,Infinity):iv(a,Infinity,1);
const pol=c=>x=>c.reduce((s,k)=>s*x+k,0);
const plural=(k,a,b,c)=>{const m=k%10,h=k%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c};
function rnd(seed){let a=(seed*2654435761)>>>0||1;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const r={f,i:(x,y)=>x+Math.floor(f()*(y-x+1)),p:a=>a[Math.floor(f()*a.length)]};
 r.nz=(x,y)=>{let k;do k=r.i(x,y);while(!k);return k};return r}
/* independent checks */
const ints=(P,lo=-60,hi=60)=>{const o=[];for(let i=lo;i<=hi;i++)if(P(i))o.push(i);return o};
const roots=(f,lo=-40,hi=40,N=16000)=>{const o=[],h=(hi-lo)/N;for(let i=0;i<N;i++){let a=lo+h*(i-.37),b=a+h,A=f(a),B=f(b);if(!(isFinite(A)&&isFinite(B))||A*B>0||Math.abs(A-B)>50)continue;for(let k=0;k<60;k++){const m=(a+b)/2,C=f(m);if(A*C<=0)b=m;else{a=m;A=C}}if(Math.abs(f(a))<1e-4)o.push(Math.round(a*1e6)/1e6)}return o};
const int=(f,a,b,N=4000)=>{const h=(b-a)/N;let s=f(a)+f(b);for(let i=1;i<N;i++)s+=f(a+i*h)*(i%2?4:2);return s*h/3};
const der=(f,x,h=1e-5)=>(f(x+h)-f(x-h))/(2*h);
/* does the written set describe exactly the numbers that satisfy P? */
const same=(P,s,lo=-40,hi=40)=>{const num=t=>{t=t.replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,'$1/$2').replace(/−/g,'-').replace(',','.').trim();if(/∞/.test(t))return t[0]==='-'?-Infinity:Infinity;const[a,b]=t.split('/');return b?a/b:+a};
 const parts=/немає/.test(s)?[]:s.split('∪').map(t=>{t=t.trim();if(t[0]==='{')return t.slice(1,-1).split(';').map(num).map(a=>x=>Math.abs(x-a)<1e-9);const[a,b]=t.slice(1,-1).split(';').map(num),l=t[0]==='[',r=t.slice(-1)===']';return[x=>(x>a||(l&&Math.abs(x-a)<1e-9))&&(x<b||(r&&Math.abs(x-b)<1e-9))]}).flat();
 for(let i=lo*24;i<=hi*24;i++){const x=i/24;if(!!P(x)!==parts.some(f=>f(x)))return false}return true};
return {M,n,p,sg,fin,gcd,lcm,F,up,dn,pl,kx,bx,pw,lg,iv,un,S,flip,ok,ray,pol,plural,rnd,ints,roots,int,der,same}})();

const TYPES=[],TYPE={};
const TY=(lv,id,kc,d,name,make)=>{const t={id:lv+'.'+id,lv,kc:kc.includes('.')?kc:lv+'.'+kc,d,name,make};TYPES.push(t);TYPE[t.id]=t};
/* build a task of the type; the same seed always gives the same numbers, so an unfinished task survives a restart */
function trainTask(id,seed){const T=TYPE[id];
 for(let k=0;k<400;k++){const t=T.make(U.rnd(seed*977+k*31+id.length));if(!t)continue;
  if(t.a!==undefined)t.a=Math.round(t.a*1e9)/1e9;
  const o={ty:id,seed,lv:T.lv,q:t.q,st:t.st,v:t.v,s:t.st.map(x=>x[1]).join('<br>'),h:t.st[0][0]};
  if(t.ok===undefined){o.t='o';o.a=[t.a];o.at=t.at||U.n(t.a);o.wr={};(t.wr||[]).forEach(([v,w])=>{v=Math.round(v*1e6)/1e6;if(isFinite(v)&&Math.abs(v-t.a)>.051&&!(v in o.wr))o.wr[v]=w})}
  else{const u=[t.ok],w=[];t.no.forEach(([s,x])=>{if(u.length<5&&!u.includes(s)){u.push(s);w.push(x)}});if(u.length<5)continue;o.t='c';o.o=u;o.a=0;o.at=t.ok;o.tr={};w.forEach((x,i)=>{if(x)o.tr[i+1]=x})}
  return o}
 return null}
