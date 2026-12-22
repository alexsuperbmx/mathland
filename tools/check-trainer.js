/* Checks every trainer type on many random seeds: node tools/check-trainer.js [level prefix] [seeds]
   — the answer against the independent check v; for sets: the right option fits and the wrong ones do not;
   — numeric equalities inside the solution steps; — leftovers such as NaN, "+ −", "1x"; — the keypad can type the answer. */
const fs=require('fs'),vm=require('vm'),path=require('path'),A=path.join(__dirname,'../app/');
const ctx={console,window:{},document:{addEventListener(){},querySelectorAll(){return[]}},matchMedia:()=>({matches:false}),performance,requestAnimationFrame(){},cancelAnimationFrame(){}};vm.createContext(ctx);
const files=[...fs.readFileSync(A+'index.html','utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!/^http/.test(f));
const train=fs.readdirSync(A+'content/train').map(f=>'content/train/'+f).sort((a,b)=>b.includes('core')-a.includes('core'));
vm.runInContext([...new Set([...files.filter(f=>!f.includes('train/')),...train])].map(f=>fs.readFileSync(A+f,'utf8')).join('\n;\n')+';globalThis.o={W,LESSONS,TYPES,trainTask,U}',ctx);
const {W,LESSONS,TYPES,trainTask}=ctx.o,only=process.argv[2]||'',N=+process.argv[3]||300;
/* no prefix → one process per group of levels, in parallel */
if(!only||only==='all'){const {spawn}=require('child_process'),G=[...new Set(TYPES.map(t=>t.lv))];let left=G.length,run=0,fail=0;const next=()=>{while(run<6&&G.length){const g=G.shift();run++;let o='';const c=spawn(process.execPath,[__filename,g+'.',N]);c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',k=>{run--;if(k)fail++;console.log(o.trim().split('\n').filter(l=>!/^[a-d]\d+:/.test(l)).map(l=>l.startsWith('types')?g+' '+l:l).join('\n'));if(--left)next();else{const by={};TYPES.forEach(t=>{(by[t.lv]=by[t.lv]||[0,0,0,0])[t.d]++});const no=W.flatMap(w=>w.levels).filter(l=>!by[l.id]||!by[l.id][1]||!by[l.id][2]||!by[l.id][3]).map(l=>l.id);console.log('levels without all three difficulties:',no.join(' ')||'none','· types',TYPES.length,'· groups with problems',fail);process.exitCode=fail||no.length?1:0}})}};next();return}
const plain=s=>String(s).replace(/<svg.*?<\/svg>/gs,'').replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g,'(($1)/($2))').replace(/<span class="ov">(.*?)<\/span>/g,'($1)').replace(/<sup>(.*?)<\/sup>/g,'^($1)').replace(/<br>/g,'\n').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const SU='⁰¹²³⁴⁵⁶⁷⁸⁹';
const ev=t=>{t=t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'^('+[...m].map(c=>SU.indexOf(c)).join('')+')').replace(/−/g,'-').replace(/(\d),(\d)/g,'$1.$2').replace(/·/g,'*').replace(/ : /g,'/').replace(/π/g,'*(Math.PI)').replace(/([(*/+-]|^)\s*\*\(Math/g,'$1(Math').replace(/√\s*(\d+(?:\.\d+)?)/g,'Math.sqrt($1)').replace(/√\s*\(/g,'Math.sqrt(').replace(/(\d|\))\s*(Math|\()/g,'$1*$2').replace(/\)\s*(\d)/g,')*$1').replace(/\^/g,'**').replace(/(^|[(*/+]|\s)-(\d+(?:\.\d+)?|\([^()]*\))\*\*/g,'$1-1*$2**');
 if(!/^[\d\s.()*/+\-a-zA-Z]+$/.test(t)||/[a-zA-Z]/.test(t.replace(/Math\.(sqrt|PI)/g,''))||!/\d/.test(t))return null;try{const v=Function('return ('+t+')')();return typeof v==='number'?v:null}catch(e){return null}};
let bad=0,eqs=0;const say=(id,m)=>{bad++;if((say[id]=(say[id]||0)+1)<=3)console.log('✗',id,m)};
const kcs=new Set(Object.values(LESSONS).flatMap(l=>l.concepts.map(c=>c.id))),ids=new Set();
for(const T of TYPES){if(!T.id.startsWith(only))continue;if(ids.has(T.id))say(T.id,'duplicate id');ids.add(T.id);if(!kcs.has(T.kc))say(T.id,'unknown step '+T.kc);
 const seen=new Set();let made=0;
 for(let s=1;s<=N;s++){let t;try{t=trainTask(T.id,s)}catch(e){say(T.id,'throws '+e.message);break}if(!t){say(T.id,'no numbers for seed '+s);continue}made++;seen.add(t.q);
  const all=plain([t.q,...t.st.flatMap(x=>x.slice(0,3)),...(t.o||[]),...Object.values(t.tr||t.wr||{})].join('\n'));
  const m=/NaN|undefined|Infinity|null|\[object|[+−] [+−]|\+ 0(?![,\d]| ·)|− 0(?![,\d]| =|\))|(^|[^\d,.])1[xyatn](?![a-zа-яі])|\$\{|НМТ|(?<![\d,])0x|--/m.exec(all);if(m)say(T.id,'text «'+all.slice(Math.max(0,m.index-40),m.index+30).replace(/\n/g,' ⏎ ')+'»');
  if(t.st.length<2||t.st.some(x=>!x[0]||x[1]===undefined||x[1]===''))say(T.id,'thin solution');if(T.d===3&&t.st.length<4)say(T.id,'big task, few steps '+t.st.length);
  let v;try{v=t.v&&t.v.length?null:t.v()}catch(e){say(T.id,'check throws '+e.message);continue}
  if(t.t==='o'){const a=t.a[0];if(!(Math.abs(v-a)<1e-3*Math.max(1,Math.abs(a)*.01)))say(T.id,`answer ${a}, check ${v} | ${plain(t.q)}`);
   if(Math.abs(a*1e4-Math.round(a*1e4))>1e-6&&!/\//.test(plain(t.at)))say(T.id,'endless decimal '+a);if(String(a).length>9&&!/\//.test(plain(t.at)))say(T.id,'long answer '+a)}
  else if(t.v.length){t.o.forEach((q,i)=>{if(t.v(q)!==(i===0))say(T.id,`option ${i} ${plain(q)} ${i?'also fits':'does not fit'} | ${plain(t.q)}`)})}
  else if(v!==true)say(T.id,`check ${v} | ${plain(t.q)}`);
  if(s<=60)for(const x of t.st)for(const line of plain(x[1]).split(/\n|;|, |⇒|✓|✗|<|>|≤|≥|≠| або | і |(?<=[^ ]): |[а-яіїєґА-ЯІЇЄҐ’]{2,}/)){const part=line.split(/ = | ≈ /);let prev=null;part.forEach((q,i)=>{const k=ev(q.trim());if(k!==null&&prev!==null&&i){eqs++;if(Math.abs(k-prev)>(/≈/.test(line)?.02:1e-6)*Math.max(1,Math.abs(k)))say(T.id,'equality «'+line.trim()+'»')}prev=k})}
 }
 if(made&&seen.size<Math.min(8,N/4))say(T.id,'only '+seen.size+' different tasks')}
const by={};TYPES.forEach(t=>{(by[t.lv]=by[t.lv]||[0,0,0,0])[t.d]++});
console.log(Object.entries(by).map(([k,v])=>k+':'+v.slice(1).join('/')).join(' '));
console.log('types',ids.size,'· tasks checked',ids.size*N,'· equalities',eqs,'· problems',bad);process.exitCode=bad?1:0;
