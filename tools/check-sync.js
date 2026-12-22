/* Checks that progress is never lost or doubled between a phone, another device and the Telegram cloud.
   Runs the real code from app/index.html against a pretend cloud with delays, errors and closed windows.
   node tools/check-sync.js [random runs, 400 by default] */
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'../app/index.html'),'utf8');
const from=html.indexOf("const KEY='mayaky_v1'"),to=html.indexOf('function initTG(){');
if(from<0||to<0)throw Error('the saving code was not found in app/index.html');
const code=html.slice(from,to)+`
;const ds=d=>d.toISOString().slice(0,10),addDays=(s,n)=>ds(new Date(Date.parse(s)+n*864e5));let ss=null,tr=null,sp=null,shown='home',NAV=[{}];function resume(){}
api={get S(){return S},save,wipe,cloudSync,telegram:x=>{tg=x},busy:()=>busy};`;

function world(rnd=Math.random){let now=Date.parse('2026-12-22T10:00:00Z'),n=0;const q=[],cloud={};
 const run=ms=>{const till=now+ms;for(;;){q.sort((a,b)=>a.at-b.at||a.n-b.n);if(!q.length||q[0].at>till)break;const j=q.shift();now=j.at;if(!j.off&&j.dev.on)j.f()}now=till};
 class Dev{constructor(skew=0){this.ls={};this.skew=skew;this.on=false}
  open(net={}){this.on=true;const me={on:true};this.me=me;this.net=Object.assign({delay:300,fail:0,tg:true},net);const dev=this;
   const later=(f,ms)=>{const j={at:now+(ms||0),n:n++,f,dev:me};q.push(j);return j},call=(cb,run)=>{if(!cb)cb=()=>{};if(rnd()<dev.net.fail)return void later(()=>cb('no network'),dev.net.delay);later(()=>cb(null,run()),dev.net.delay*(.5+rnd()))};
   const D=class extends Date{constructor(...a){a.length?super(...a):super(now+dev.skew)}static now(){return now+dev.skew}};
   const box={api:null,console,Date:D,JSON,Math,setTimeout:later,clearTimeout:j=>{if(j)j.off=true},document:{querySelector:()=>null},localStorage:{getItem:k=>k in dev.ls?dev.ls[k]:null,setItem:(k,v)=>{dev.ls[k]=String(v)}}};
   vm.runInNewContext(code,box);this.a=box.api;
   this.link=()=>{this.a.telegram({isVersionAtLeast:()=>true,CloudStorage:{setItem:(k,v,cb)=>call(cb,()=>{cloud[k]=v;return true}),getItem:(k,cb)=>call(cb,()=>cloud[k]||''),getItems:(ks,cb)=>call(cb,()=>Object.fromEntries(ks.map(k=>[k,cloud[k]||''])))}});this.a.cloudSync()};
   if(this.net.tg)this.link();return this}
  close(){this.on=false;if(this.me)this.me.on=false}
  solve(id){const S=this.a.S;if(!S.solved[id]){S.solved[id]=1;S.xp+=10}this.a.save()}
  get S(){return this.a.S}}
 return{run,cloud,Dev,read:()=>cloud.sn?JSON.parse(Array.from({length:+cloud.sn},(_,i)=>cloud['s'+i]).join('')):null,put:o=>{const s=JSON.stringify(o);cloud.s0=s;cloud.sn='1'},now:()=>now}}

let bad=0,count=0;const is=(name,got,want)=>{count++;if(JSON.stringify(got)!==JSON.stringify(want)){bad++;console.log('✗ '+name+': got '+JSON.stringify(got)+', expected '+JSON.stringify(want))}};
const old=(w,ago=864e5,more={})=>Object.assign({v:1,name:'Аня',xp:777,streak:5,bestStreak:9,last:'2026-12-21',lv:{a1:{stars:3}},solved:{a1_0:1},srs:{a1_1:{b:0,d:'2026-12-22'}},sprint:12,intro:true,upd:w.now()-ago},more);
const T={
 'new phone, tap on the first screen before the cloud answers'(w,n){w.put(old(w));const d=new w.Dev().open({delay:1500});w.run(300);d.S.intro=true;d.a.save();w.run(20000);is(n,[d.S.xp,w.read().xp,d.S.lv.a1.stars],[777,777,3])},
 'new phone, nothing touched'(w,n){w.put(old(w));const d=new w.Dev().open();w.run(5000);is(n,[d.S.xp,d.S.streak,d.S.intro,w.read().upd===d.S.upd],[777,5,true,true])},
 'new phone, tasks solved while the cloud is silent'(w,n){w.put(old(w));const d=new w.Dev().open({fail:1});w.run(300);d.solve('b1_0');d.solve('b1_1');w.run(12000);is(n+' (not written)',w.read().xp,777);d.net.fail=0;w.run(60000);is(n,[d.S.xp,w.read().xp,Object.keys(w.read().solved).length],[797,797,3])},
 'new phone, no Telegram cloud all day, then it appears'(w,n){w.put(old(w));const d=new w.Dev().open({tg:false});d.solve('b1_0');w.run(5000);d.close();w.run(864e5);d.open();w.run(9000);is(n,[d.S.xp,w.read().xp],[787,787])},
 'her usual phone'(w,n){const d=new w.Dev().open();w.run(3000);is(n+' (empty cloud stays empty)',w.read(),null);d.solve('a');w.run(5000);d.close();d.open();w.run(3000);d.solve('b');w.run(5000);is(n,[d.S.xp,w.read().xp],[20,20])},
 'closed right after solving'(w,n){const d=new w.Dev().open();w.run(3000);d.solve('a');w.run(1100);d.close();d.open();w.run(9000);d.solve('b');w.run(100);d.close();d.open();w.run(9000);is(n,[d.S.xp,w.read().xp],[20,20])},
 'a save made by the previous version, same in the cloud'(w,n){const o=old(w);w.put(o);const d=new w.Dev();d.ls.mayaky_v1=JSON.stringify(o);d.open();w.run(5000);d.solve('c');w.run(5000);is(n,[d.S.xp,w.read().xp],[787,787])},
 'a save of the previous version, newer than the cloud'(w,n){w.put(old(w));const d=new w.Dev();d.ls.mayaky_v1=JSON.stringify(old(w,1000,{xp:800}));d.open();w.run(9000);is(n,[d.S.xp,w.read().xp],[800,800])},
 'a save of the previous version, older than the cloud'(w,n){w.put(old(w,1000,{xp:900}));const d=new w.Dev();d.ls.mayaky_v1=JSON.stringify(old(w));d.open();w.run(9000);is(n,[d.S.xp,w.read().xp],[900,900])},
 'reset reaches the cloud and the other device'(w,n){w.put(old(w));const a=new w.Dev().open(),b=new w.Dev().open();w.run(9000);b.close();a.a.wipe();w.run(5000);is(n+' (cloud)',[w.read().xp,w.read().intro,Object.keys(w.read().solved).length],[0,false,0]);b.open();w.run(9000);is(n,[b.S.xp,b.S.streak,Object.keys(b.S.lv).length,b.S.intro],[0,0,0,false]);a.close();a.open();w.run(9000);is(n+' (reopened)',a.S.xp,0)},
 'reset and the window closed at once'(w,n){w.put(old(w));const a=new w.Dev().open();w.run(9000);a.a.wipe();a.close();w.run(1000);a.open();w.run(9000);is(n,[a.S.xp,w.read().xp],[0,0])},
 'two devices open side by side'(w,n){const a=new w.Dev().open(),b=new w.Dev().open();w.run(3000);a.solve('a');w.run(5000);b.solve('b');w.run(5000);a.solve('c');w.run(5000);is(n,[a.S.xp,w.read().xp],[30,30])},
 'a clock that is ahead'(w,n){const a=new w.Dev(36e5).open();w.run(3000);a.solve('a');w.run(5000);a.close();const b=new w.Dev().open();w.run(3000);b.solve('b');w.run(5000);is(n,[b.S.xp,w.read().xp],[20,20])},
 'streak continues on the new phone'(w,n){w.put(old(w));const d=new w.Dev().open({fail:1});d.S.streak=1;d.S.bestStreak=1;d.S.last='2026-12-22';d.solve('z');d.net.fail=0;w.run(30000);is(n,[d.S.streak,d.S.last,d.S.bestStreak],[6,'2026-12-22',9])},
 'a repeated task leaves the list, stars are never lowered'(w,n){w.put(old(w));const a=new w.Dev().open();w.run(5000);const b=new w.Dev().open();w.run(5000);b.solve('q');w.run(5000);delete a.S.srs.a1_1;a.S.lv.a1={stars:2};a.a.save();w.run(5000);is(n,[Object.keys(w.read().srs).length,w.read().lv.a1.stars,w.read().xp],[0,3,787])},
 'trained tasks add up'(w,n){w.put(old(w));const a=new w.Dev().open();w.run(9000);a.S.tn=4;a.a.save();w.run(3000);const b=new w.Dev().open();w.run(9000);b.S.tn+=2;b.a.save();w.run(3000);is(n,[b.S.tn,w.read().tn],[6,6])}};
for(const n in T)T[n](world(),n);

/* random life: two devices, bad network, windows closed at any moment; one device is used at a time */
const runs=+process.argv[2]||400;let lost=0;
for(let k=1;k<=runs;k++){let a=k*2654435761>>>0;const r=()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,a|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
 const w=world(r),D=[new w.Dev(),new w.Dev((r()-.5)*6e5)];let id=0;
 for(let s=0;s<8;s++){const d=D[r()<.6?0:1];d.open({delay:50+r()*2500,fail:r()<.4?r():0,tg:r()>.15});for(let i=0,m=r()*5|0;i<m;i++){w.run(r()*6000);d.solve('t'+id++)}w.run(r()<.3?r()*1500:r()*40000);d.close();w.run(60000)}
 for(const d of [D[0],D[1],D[0]]){d.open();w.run(60000);d.close()}
 const c=w.read()||{xp:0,solved:{}},m=Object.keys(c.solved).length;if(c.xp!==id*10||m!==id||D[0].S.xp!==id*10){lost++;if(lost<4)console.log(`✗ random run ${k}: solved ${id}, the cloud has ${m} tasks and ${c.xp} points`)}}
console.log(`${count} checks, ${bad} failed; ${runs} random runs, ${lost} with lost or doubled progress`);
process.exit(bad||lost?1:0);
