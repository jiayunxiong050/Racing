const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(3200);p.on('pageerror',e=>{console.log(e);process.exit(1)})
await p.addInitScript(()=>localStorage.apexTarget='draft');await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html')
let shot=async n=>{await p.waitForTimeout(350);await p.screenshot({path:'checks/'+n+'.jpg'})}
await p.evaluate(()=>practice(1,true))
for(let i=0;i<5;i++){if(i===3)await shot('draft');await p.locator('.pool button:enabled').first().click()}
await shot('draftEnd')
console.log(await p.evaluate(()=>{
let wins=[0,0],first=[0,0],count=[0,0]
for(let i=0;i<2400;i++){
 let g=i%2;settings.g=g;seed=i*1457323;init(true)
 let m=R.me,o=R.cars[[0,1,2,3,5,6,7][i%7]],z=Math.floor(i/2)%6,a=i%4<2,u=hand(m,a,z),v=hand(o,!a,z),q=draftInit(u,v)
 let f=+q.first;count[f]++;draftDeal(q)
 for(let n=0;n<5;n++){let cpu=q.cpu;let j=draftAI(u,v,q.pool.map((x,k)=>k===cpu?0:x));if(cpu===j)throw Error('duplicate');draftTake(q,j)}
 if(u.d.length!==5||v.d.length!==5||u.won+v.won>5)throw Error('draft')
 aiFinish(u);if(resolve(u,v).win){wins[g]++;first[f]++}
}
return {wins,first,count}
}))
await p.emulateMedia({reducedMotion:'reduce'})
console.log(await p.evaluate(()=>{
 let logs=[]
 for(let i=0;i<4;i++){
 settings.g=i%2;seed=317+i;start(true)
 let n=0
 while(phase!=='finish'&&n++<9000){
 if(phase==='race')tick(1/30)
 else if(phase==='fight'){

 while(!D.started){
 let q=D.draft
 chooseDraft(draftAI(q.u,q.v,q.pool.map((x,i)=>i===q.cpu?0:x)))
 }
 let expected=score(D.u).total>=D.need
 settle()
 if(D.result.win!==expected)throw Error('wrong result')
 back()
 }else throw Error(phase)
 }
 logs.push([phase,R.duels,Math.round(R.time)])
 }
 return logs
}))
await b.close()
})().catch(e=>{console.log(e);process.exit(1)})
