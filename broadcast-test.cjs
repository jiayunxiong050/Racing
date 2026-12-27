const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),p=await b.newPage({viewport:{width:1088,height:612}})
p.on('pageerror',e=>{console.log(e);process.exit(1)})
await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html')
await p.evaluate(()=>{start();phase='still'})
for(let [n,cam,x] of [['overview',0,0],['follow',1,0],['sprint',1,285],['brake',1,465]]){
 await p.evaluate(({cam,x})=>{camera(cam);for(let c of R.cars){c.x=x+(4-c.i)*39;c.v=x===285?83:x===465?48:0;c.throttle=x===285;c.braking=x===465}update()},{cam,x})
 await p.waitForTimeout(170);await p.screenshot({path:'checks/'+n+'.jpg'})
}
console.log(await p.evaluate(()=>{
let summary={straight:0,corner:400,seconds:0,maxStep:0,maxSteer:0,reverse:0,overlap:0,frames:0,finished:0,duels:0}
offer=(o,attack)=>{let u=hand(R.me,attack,zone(R.me.x)),v=hand(o,!attack,u.z);auto(u);auto(v);resolve(u,v);sortCars();R.next=R.time+24;summary.duels++}
finish=()=>phase='finish'
for(let i=0;i<12;i++){
 settings.g=i%2;seed=i+11;init(true);phase='race'
 for(let j=0;j<18000&&phase==='race';j++){
 let old=R.cars.map(c=>c.x);tick(1/60);summary.reverse+=R.cars.filter((c,i)=>c.x<old[i]).length;summary.frames++
 if(R.me.lap&&!R.me.finish){
 if(curve[Math.floor(mod(R.me.x))]>.92)summary.corner=Math.min(summary.corner,Math.round(R.me.v*3.6))
 if(zone(R.me.x)===0)summary.straight=Math.max(summary.straight,Math.round(R.me.v*3.6))
 }
 for(let c of R.cars){
 summary.maxStep=Math.max(summary.maxStep,Math.abs(c.lane-c.prevLane))
 summary.maxSteer=Math.max(summary.maxSteer,Math.abs(c.steer||0))
 }
 let list=R.cars.filter(c=>!c.finish).map(pose)
 for(let k=0;k<list.length;k++)for(let h=k+1;h<list.length;h++)if(overlap(list[k],list[h]))summary.overlap++
 }
 if(phase==='finish'){summary.finished++;summary.seconds+=R.time/pace/12}
}
if(summary.duels>36||summary.overlap||summary.reverse||summary.finished!==12)throw Error(JSON.stringify(summary));return summary
}))
await b.close()
})().catch(e=>{console.log(e);process.exit(1)})
