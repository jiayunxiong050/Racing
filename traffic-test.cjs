const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),p=await b.newPage({viewport:{width:1088,height:612}})
p.on('pageerror',e=>{console.log(e);process.exit(1)})
await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html')
await p.evaluate(()=>{start();phase='still'})
for(let [n,cam,x] of [['overview',0,0],['follow',1,0]]){
 await p.evaluate(({cam,x})=>{camera(cam);for(let c of R.cars)c.x=x+(4-c.i)*39;update()},{cam,x})
 await p.waitForTimeout(170);await p.screenshot({path:'checks/'+n+'.jpg'})
}
console.log(await p.evaluate(()=>{
let moves=[],summary={back:0,failed:0,overlap:0,frames:0,finished:0,duels:0}
offer=(o,attack)=>{let u=hand(R.me,attack,zone(R.me.x)),v=hand(o,!attack,u.z);auto(u);auto(v);let res=resolve(u,v);moves.push({...u.c.pass});sortCars();R.next=R.time+24;summary.duels++}
finish=()=>phase='finish'
for(let i=0;i<12;i++){
 moves=[];settings.g=i%2;seed=i+11;init(true);phase='race'
 for(let j=0;j<9000&&phase==='race';j++){
 let old=R.cars.map(c=>c.x);tick(1/30);summary.frames++;for(let c of R.cars)summary.back=Math.max(summary.back,old[c.i]-c.x);moves=moves.filter(p=>{if(p.w.x>p.l.x)return false;if(p.until<=R.time||p.l.finish){console.log('fail',p.w.x,p.l.x,p.w.lane,p.l.lane,R.time);summary.failure=[p.w.x,p.l.x,p.w.lane,p.l.lane,R.time];summary.failed++;return false}return true})
 let list=R.cars.filter(c=>!c.finish).map(pose)
 for(let k=0;k<list.length;k++)for(let h=k+1;h<list.length;h++)if(overlap(list[k],list[h]))summary.overlap++
 }
 if(phase==='finish')summary.finished++
}
return summary
}))
await b.close()
})().catch(e=>{console.log(e);process.exit(1)})


