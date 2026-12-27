const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(4000)
p.on('pageerror',e=>{throw e})
await p.addInitScript(()=>localStorage.apexTarget='roll');await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html')
const shot=async(n,t=160)=>{await p.waitForTimeout(t);await p.screenshot({path:'checks/'+n+'.jpg'})}
await p.evaluate(()=>{start();R.met['霜刃']=100;offer(R.cars[0],true)})
await shot('compare')
await p.evaluate(()=>practice(1,true))
let d=await p.evaluate(()=>D.u.d)
await p.evaluate(()=>toggleTarget())
assert.deepEqual(await p.evaluate(()=>D.u.d),d)
await p.evaluate(()=>rollBoth())
await shot('numeric',1550)
await p.evaluate(()=>{D.u.d=[6,6,6,6,6];paint();settle()})
await shot('pass',920);await shot('celebrate',1510)
await p.waitForTimeout(1100)
assert.equal(await p.evaluate(()=>phase),'fight')
await p.emulateMedia({reducedMotion:'reduce'})
console.log(await p.evaluate(()=>{
for(let k=0;k<72;k++){
 if(k%3===0){targetMode=targetMode==='roll'?'stats':'roll'}
 practice(k%6,k%2===0)
 let goal=D.need
 rollBoth();rollBoth();rollBoth()
 if(goal!==D.need||goal!==score(D.v).total+Number(D.attack))throw Error('target drift')
 settle()
 if(D.result.win!==(D.result.us.total>=goal))throw Error('wrong winner')
}
return '72 fixed target checks OK'
}))
await b.close()
})().catch(e=>{console.log(e);process.exit(1)})
