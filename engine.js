const $=q=>document.querySelector(q), path=$('#course'),len=path.getTotalLength(),L=3330,end=3*L,clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),mod=x=>(x%L+L)%L
const pace=2.05
const points=Array.from({length:L},(_,i)=>path.getPointAtLength(len*i/L))
function pt(x){
 let s=mod(x),i=Math.floor(s),f=s-i,a=points[i],b=points[(i+1)%L]
 return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}
}
function angle(x){let a=pt(x-9),b=pt(x+9);return Math.atan2(b.y-a.y,b.x-a.x)}
const curve=points.map((_,i)=>Math.min(1,Math.abs(Math.sin(angle(i+28)-angle(i-28)))*1.55))
const zones=['滨海直道','灯塔高速弯','椰林 S 弯','山侧长弯','港口直道','维修区发卡弯'],rules=['5、6 点每颗 +1','顺子 +3 点','两对、葫芦 +3 点','三同以上 +3 点','5、6 点每颗 +1','1、2 点每颗 +2']
const borders=[0, .185,.31,.51,.69,.82,1],zone=x=>x<0?0:borders.findIndex(v=>v>mod(x)/L)-1
const girls=['白夜','赤羽'],colors=['#5ddafe','#b887fe','#4f88ff','#f75b9b','#fff9eb','#54dc80','#ffc635','#fa7748']
const parts=[
[['高压涡轮','极速 +10','成牌每颗 6 点 +1'],['瞬时电机','加速 +10','进攻 +2 点'],['混合动力','极速、加速 +4','每次重投 +1 点']],
[['主动悬挂','操控 +10','顺子倍率 +0.3'],['稳定底盘','操控 +6','防守倍率 +0.3'],['漂移轮胎','操控 +8','三同以上倍率 +0.3']],
[['能量回收器','蓄能 +15','交锋后 +10 能量'],['智能计算机','蓄能 +5','每场额外重投两次'],['风阻控制器','空动 +12','尾流进攻 +2 点']]]
const bases=[[72,85,94,86,86,80,82,80],[95,90,70,78,74,84,80,76]]
function attributes(g,[a,b,c]){
let v=bases[g].slice()
v[0]+=[10,0,4][a];v[1]+=[0,10,4][a];v[2]+=[10,6,8][b];v[5]+=c===2?12:0;v[7]+=[15,5,0][c];return v
}
let R,seed=0,randomState,settings=JSON.parse(localStorage.gridSetup||'{"g":0,"p":[0,0,2]}'),intel=JSON.parse(localStorage.gridIntel||'{}')
function rng(){randomState=(Math.imul(1664525,randomState)+1013904223)>>>0;return randomState/4294967296}
const die=()=>1+Math.floor(rng()*6)
function car(name,i,g,p){
let me=i===4,S=attributes(g,p)
if(!me){S[0]+=1-i*.85;S[2]+=1-i*.85}
return {name,i,g,p,S,me,color:me&&g?'#ff3441':colors[i],x:-i*22,v:0,energy:20,lane:i%2?1:-1,mode:me?1:[1,2,0,1,1,2,0,0][i],extra:p[2]===1?2:0,last:-100,chain:0,cd:0,lap:0,tail:0,finish:0}
}
function init(repeat){
if(!repeat)seed=Math.floor(Math.random()*4294967295)
randomState=seed
let cars=['霜刃','星见','凌风','千夏',girls[settings.g],'织月','刃月','流萤'].map((n,i)=>car(n,i,i===4?settings.g:[0,0,1,0,0,0,1,1][i],i===4?settings.p.slice():[[1,0,1],[2,0,0],[0,2,2],[2,1,0],[],[0,0,2],[1,2,1],[2,2,0]][i]))
R={cars,me:cars[4],order:cars.slice(),time:0,next:6,logs:[],met:{},talk:'第五位发车，先咬住前车！',until:6,lastDuelLap:-1,cam:0,rate:1,duels:0}
}
const familiarity=o=>Math.min(100,Math.floor((intel[o.name]||0)+(R.met[o.name]||0)))
function gain(c,n){c.energy=clamp(c.energy+Math.round(n*c.S[7]/80),0,100)}
function speak(t,s=4){R.talk=t;R.until=R.time+s}
function speed(c,x){
let [top,acc,turn,brake]=c.S,k=curve[Math.floor(mod(x))],max=39+top*.55
// Tight radii cost more speed than sweepers. Smooth the exit with the acceleration limit.
let corner=9+turn*.22
return (max-(max-corner)*Math.pow(k,1.24))*(1+(1-c.mode)*.023)
}
function orderPass(w,l,gap){
 const move={w,l,gap,until:R.time+8,side:l.lane>=0?1:-1}
 w.pass=l.pass=move
 w.boostEnd=R.time+2.5;l.slowEnd=R.time+2
}
function activePass(c){
 let p=c.pass
 return p&&p.w.pass===p&&p.l.pass===p&&p.until>R.time&&!p.w.finish&&!p.l.finish&&p.w.x-p.l.x<p.gap?p:null
}
function drive(c,f,dt){
if(c.finish)return
let goal=speed(c,c.x),brake=12+c.S[3]*.16
for(let j=10;j<=210;j+=7)goal=Math.min(goal,Math.sqrt(speed(c,c.x+j)**2+2*brake*j))
let gap=f?f.x-f.v*dt-c.x:1e4,tail=gap<65&&gap>0
if(tail){
goal+=clamp(2.1+(c.S[5]-f.S[5])*.14,0,5)
if(c.tail<10){let old=Math.floor(c.tail);c.tail+=dt;if(Math.floor(c.tail)>old)gain(c,1)}
if(c.me||f.me){let o=c.me?f:c;R.met[o.name]=(R.met[o.name]||0)+dt*2}
}else c.tail=0
let move=activePass(c)
if(move){
 let lead=move.w.x-move.l.x,scale=clamp((move.gap-lead)/19,.2,1)
 if(c===move.w)goal+=11*scale
 else goal=Math.max(18,Math.min(goal,move.w.v)-(R.time>move.until-5?19:13)*scale)
}
// Match the next car's pace before reaching its bumper. Keep the other lane open for a pass.
let limit=Infinity
for(let o of R.cars){
 if(o===c||o.finish||o.x<=c.x)continue
 let d=o.x-o.v*dt-c.x
 if(d>85||d<0)continue
 let inline=Math.abs(o.lane-c.lane)<1.52
 let passing=move?.w===c&&move.l===o
 if(!inline&&(passing||d<18||goal-o.v>7||o!==f))continue
 let room=inline?39+curve[Math.floor(mod(c.x+40))]*5:14
 let target=o.v+(d-room)*.95
 if(inline||!move)limit=Math.min(limit,Math.max(0,target))
}
goal=Math.min(goal,limit)
c.braking=c.v>goal+1
c.v+=clamp(goal-c.v,-dt*brake,dt*((6+c.S[1]*.095)*(1-.47*(c.v/95)**2)+(move?.w===c?10:0)))
c.throttle=goal>c.v+1;let old=c.x;c.x+=c.v*dt
pickLane(c,f,dt)
if(c.x>=(c.lap+1)*L){c.lap++;gain(c,10);if(c.me)speak(c.lap===2?'最后一圈！能量留给最后一次机会。':'稳住，下一圈继续！')}
if(c.x>=end){c.finish=R.time-(c.x-end)/c.v;c.x=end;c.v=0}
if(c.mode===2&&Math.floor(old/300)!==Math.floor(c.x/300))gain(c,2)
}
function sortCars(){separate();R.order=R.cars.slice().sort((a,b)=>a.finish&&b.finish?a.finish-b.finish:b.x-a.x)}
function tick(dt,quiet=false){
let r=R,m=r.me;r.time+=dt
const live=r.order.filter(c=>!c.finish)
for(let c of live){c.prevX=c.x;c.prevLane=c.lane}
live.forEach((c,i)=>drive(c,live[i-1],dt));separate();if(typeof motion==="function")live.forEach(c=>motion(c,dt))
if(!quiet&&Math.floor(r.time/13)>Math.floor((r.time-dt)/13)&&r.time>r.until){speak(m.energy===100?"能量已满，下次交锋可以开大招！":m.tail?"已经咬住尾流，要试试激进驾驶吗？":m.braking?"这里要提前刹车，稳住。":"距离还在变，我会盯住前车。")}
if(m.finish){sortCars();finish();return}
for(let i=1;i<live.length;i++){
let f=live[i-1],b=live[i],gap=f.x-b.x
if(f.finish||b.finish)continue
if(f.me||b.me){
let o=f.me?b:f,attack=b.me
if(gap<0){r.next=Math.max(r.next,r.time+2);continue}
if(quiet||activePass(m)||activePass(o)||r.time<o.cd)continue
const lap=Math.floor(m.x/L)
const key=r.duels<3&&lap>r.lastDuelLap&&mod(m.x)>L*.14&&r.time>=r.next&&end-f.x>Math.max(90,b.v*2.8)
if(key&&gap<Math.max(22,b.v*.56)&&b.v-f.v>-2.2&&(b.v-f.v<8||o.i===0)){
 r.lastDuelLap=lap;sortCars();offer(o,attack);return
}
// Ordinary passes continue on pace alone, including after the last duel.
if(!key&&gap<22&&r.time>m.cd&&b.v>=f.v-.6&&speed(b,b.x+25)>speed(f,f.x+25)+.8){
 orderPass(b,f,32);m.cd=o.cd=r.time+9
}
}else if(!quiet&&!activePass(b)&&!activePass(f)&&gap<20&&gap>=0&&r.time>f.cd&&r.time>b.cd&&b.v>=f.v-1&&b.v-f.v<7){
botFight(b,f)
}
}
sortCars()
}
const names=['高牌','一对','两对','三条','葫芦','小顺子','四条','大顺子','五条']
const factors=[10,14,18,22,26,28,32,36,45]
const statsFor=z=>[0,4].includes(z)?[0,1]:[2,3]
function terrain(c,z){let [i,j]=statsFor(z);return Math.max(0,Math.round((c.S[i]+c.S[j]-120)/12))}
function fixedTarget(c,a,z){
 let attr=terrain(c,z),strength=[7,4,4,3,0,2,1,0][c.i],charge=Math.floor(c.energy/25)
 let points=19+attr+strength/2,coef=34+charge+(a?0:2)
 return {fixed:true,points,attr,strength,charge,coef,total:Math.round(points*coef/10),name:'数值目标'}
}
function score(h){
if(h.fixed)return h.fixed
let {c,d,a,z,rolls}=h,counts=[1,2,3,4,5,6].map(v=>d.filter(x=>x===v).length),n=Math.max(...counts),pairs=counts.filter(x=>x===2).length,str=counts.map(x=>+!!x).join(''),type=n===5?8:str.includes('11111')?7:n===4?6:str.includes('1111')?5:n===3&&pairs?4:n===3?3:pairs===2?2:pairs?1:0
// Only dice forming the chosen hand contribute to per-die effects.
let start=str.indexOf('1111')+1
let scoring=d.map((x,i)=>{
 if(type===0)return x===Math.max(...d)
 if(type===5)return x>=start&&x<start+4&&d.indexOf(x)===i
 if(type===7)return true
 return counts[x-1]>=2
})
let used=d.filter((_,i)=>scoring[i]),sum=used.reduce((a,b)=>a+b,0)
let seq=type===5||type===7,attr=terrain(c,z)
let high=used.filter(x=>x>=5).length
let track=[high,seq?3:0,[2,4].includes(type)?3:0,n>=3?3:0,high,used.filter(x=>x<=2).length*2][z]
let talent=c.g?(n>=3?n:0):seq?4:0
let part=[used.filter(x=>x===6).length,a?2:0,h.draft?Math.min(2,h.won):rolls][c.p[0]]+(a&&c.p[2]===2&&c.tail>0?2:0)
if(h.draft&&c.p[2]===1)part+=2
let mult=[seq?3:0,a?0:3,n>=3?3:0][c.p[1]]
let points=sum+(h.won||0)+track+part+attr+(c.g?talent:0)+(h.bonus||0)
let coef=factors[type]+mult+(c.g?0:talent)
return {scoring,used,type,name:names[type],base:sum,attr,part,track,talent,mult,points,coef,total:Math.round(points*coef/10)}
}
function hand(c,a,z){return {c,a,z,d:Array.from({length:5},die),locks:Array(5).fill(false),rolls:0,uses:c.g?1:2,bonus:0}}
function reroll(h){
if(h.rolls>=2)h.c.extra--
h.d=h.d.map((x,i)=>h.locks[i]?x:die());h.rolls++
}
function plan(h){
let sorted=h.d.slice().sort((a,b)=>h.d.filter(v=>v===b).length-h.d.filter(v=>v===a).length),best=score(h).total
h.locks=h.d.map((v,i)=>h.c.g?v===sorted[0]:h.d.indexOf(v)===i&&!(v===6&&h.d.includes(1)))
h.done=best>=[106,88,75][h.c.mode]||h.locks.every(Boolean)||h.rolls>=2&&!h.c.extra
}
function aiFinish(h){
if(h.finished)return
h.finished=true;h.changes=[]
let c=h.c
function improve(kind){
let best=score(h).total,choice
for(let i=0;i<5;i++){
if(kind&&h.edited===i)continue
let old=h.d[i]
for(let v of kind==='ult'?[1,2,3,4,5,6]:c.g?h.d.slice():[old-1,old+1]){
if(v<1||v>6)continue
h.d[i]=v;let s=score(h).total
if(s>best){choice=[i,v];best=s}
}
h.d[i]=old
}
if(choice){
let [i,val]=choice
h.changes.push((kind?'大招':c.g?'复刻':'微调')+' '+h.d[i]+'→'+val)
h.d[i]=val
if(!kind)h.uses--;else h.edited=i
}
}
// Ordinary rivals conserve skills once they have a strong hand.
for(let i=h.uses;i>0;i--)if(c.me||c.i===0||score(h).total<72)improve()
if(c.energy===100&&score(h).total<95){ultimate(h);if(c.g)h.changes.push("赤焰临界 +5");if(!c.g){improve('ult');improve('ult')}}

}
function ultimate(h){
h.c.energy=0;h.ult=true
if(h.c.g){let v=h.d.slice().sort((a,b)=>h.d.filter(x=>x===b).length-h.d.filter(x=>x===a).length)[0],n=2;h.d=h.d.map(x=>x!==v&&n-->0?v:x);h.bonus=5}
}
function resolve(u,v){
let symbol=u.outcome!==undefined,us=symbol?null:score(u),vs=symbol?null:score(v),win=symbol?u.outcome:us.total>vs.total||us.total===vs.total&&!u.a,w=win?u.c:v.c,l=win?v.c:u.c
let front=Math.max(w.x,l.x),delta=speed(w,front)-speed(l,front)
for(let h of [u,v]){
let c=h.c,won=c===w
c.chain=R.time-c.last<25?Math.min(4,c.chain+1):1

gain(c,10+(c.p[2]===0?10:0)+(won?0:5)+(h.draft?0:Math.max(0,2-h.rolls)*5))
c.last=R.time;c.cd=R.time+15
c.v*=1-(c.chain-1)*.035
}
let gap=clamp(36+delta*1.5,29,47)
orderPass(w,l,gap)
return {win,us,vs,gap}
}
function auto(h){plan(h);while(!h.done){reroll(h);plan(h)}aiFinish(h)}
function botFight(b,f){if(targetMode==="faces")return faceBot(b,f);let z=zone(b.x),u=hand(b,true,z),v=hand(f,false,z);if(targetMode==="draft"){let q=draftInit(u,v);draftDeal(q);while(q.round<5)draftTake(q,draftAI(u,v,q.pool.map((x,i)=>i===q.cpu?0:x)));aiFinish(u)}else{auto(u);auto(v)}resolve(u,v)}


