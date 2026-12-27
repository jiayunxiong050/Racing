const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(3500);p.on('pageerror',e=>{console.log(e);process.exit(1)})
await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html#faces')
const shot=async n=>{await p.waitForTimeout(220);await p.screenshot({path:'checks/'+n+'.jpg'})}
let click=t=>p.getByRole('button',{name:t}).first().click()
await shot('garageFace');await click('骰面工坊');await shot('workshop')

await p.locator('.mountGear button').first().click();await shot('edit')
await p.locator('.mountRow').first().click()
await p.reload();assert.equal(await p.evaluate(()=>faces(0,settings.p)[0][0]),'W6')
await click('骰面工坊')
await p.locator('.mountGear button').first().click();await p.locator('.mountRow').nth(3).click()
assert.deepEqual(await p.evaluate(()=>faces(0,settings.p).map(d=>d[0])),['A1','A1','A1','A4','B1'])
await p.locator('.mountGear button').first().click();await click('取下')
assert.deepEqual(await p.evaluate(()=>faces(0,settings.p)),await p.evaluate(()=>factory(0)))
await click('完成整备');await click('赤羽');await click('骰面工坊');await p.locator('.mountGear button').first().click();await shot('six')
await click('完成整备');await click('白夜');await click('试骰');await click('换赛段');await shot('targets');await p.locator('dialog button').filter({hasText:'进攻'}).first().click();await click('投骰');await p.waitForTimeout(850);await shot('symbols')
await p.evaluate(()=>{D.faces.vals=D.faces.set.map(ds=>ds.find(v=>v[0]==='B')||ds[0]);drawFaces()});await p.locator('.driveDie').first().click();let held=await p.evaluate(()=>D.faces.vals[0])
await click('重投未保留骰');await p.waitForTimeout(850);assert.equal(held,await p.evaluate(()=>D.faces.vals[0]))
await p.locator('.skills button').last().click();await p.waitForTimeout(630)
await p.evaluate(()=>{for(let z=0;z<6;z++){let old=D.z;D.z=z;movie(performance.now()/1000,true);D.z=old}})
await click('跳过');await click('回到整备')
await p.emulateMedia({reducedMotion:'reduce'})
console.log(await p.evaluate(()=>{
let reports=[]
for(let g of [0,1]){
 bindings={};settings.g=g
 let set=faces(g,settings.p)
 for(let i=0;i<8;i++)if(i!==4)for(let z=0;z<6;z++)for(let atk of [0,1]){
 if(faceTarget({i},z,atk)>ceiling(set,z))throw Error('unreachable')
 }
 reports.push([g,'upgraded',...[0,1,5].map(z=>meanPips(faces(g,[0,0,0],true,[0,1,2]),z).toFixed(2))])
 for(let z of [0,1,5]){
 let n=0,peak=0,sum=0
 function test(v){
 if(v.length===set.length){
 let c=checkFaces(v,z,15);n++
 peak=Math.max(peak,c.total);sum+=c.total
 return
 }
 for(let x of set[v.length])test(v.concat(x))
 }
 test([])
 if(Math.abs(sum/n-meanPips(set,z))>1e-7)throw Error('mean');if(peak!==ceiling(set,z))throw Error('ceiling')
 reports.push([g,z,n,peak,+(sum/n).toFixed(2)])
 }
 for(let i=0;i<3;i++){
 seed=2981+i;start(true)
 for(let j=0;j<17000&&phase!=='finish';j++){
 if(phase==='race')tick(1/60)
 else if(phase==='fight'){
 if(modal.open||R.duels>3)throw Error('interrupted');
faceRoll()
 let c=checkFaces(D.faces.vals,D.z,D.need);if(!c.win){D.faces.hold=c.used.filter(i=>D.faces.vals[i][1]>=3);faceRoll()}
 let expected=checkFaces(D.faces.vals,D.z,D.need).win
 finishFaces();if(expected!==D.result.win)throw Error('bad outcome');back()
 }else{throw Error(phase)
 }
 }
 if(phase!=='finish'||R.duels>3)throw Error('duel cap');reports.push([phase,R.duels])
 }
}
return reports
}))
await b.close()
})().catch(e=>{console.log(e);process.exit(1)})

