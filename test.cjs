const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),p=await b.newPage({viewport:{width:1200,height:675}})
p.on('pageerror',x=>console.log(x));await p.addInitScript(()=>localStorage.apexTarget='roll');await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html')
let shot=async n=>{await p.waitForTimeout(550);await p.screenshot({path:n+'.jpg'})}
await shot('home');await p.click('.start');await shot('race')
await p.evaluate(()=>{while(phase==='race'&&R.time<200)tick(1/30);if(phase==='fight'){rollBoth()}})
await shot('flight');await p.waitForTimeout(450);await shot('duel')
console.log(await p.evaluate(()=>{let all=[];offer=(o,attack)=>{let u=hand(R.me,attack,zone(R.me.x)),v=hand(o,!attack,u.z);auto(u);auto(v);resolve(u,v);R.next=R.time+24;R.duels++;if(!attack)R.def++};finish=()=>phase='finish'
for(let i=0;i<24;i++){settings.g=i%2;settings.p=[i%3,(i>>1)%3,(i>>2)%3];seed=500+i;init(true);R.def=0;phase='race';for(let j=0;j<9000&&phase==='race';j++)tick(1/30);all.push([Math.round(R.time),R.duels,R.def,R.order.indexOf(R.me)+1])}return all}))
await b.close()
})().catch(e=>{console.error(e);process.exit(1)})

