const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),p=await b.newPage({viewport:{width:1280,height:720}})
let errors=[];p.on('pageerror',x=>errors.push(x.message));p.setDefaultTimeout(3500)
await p.addInitScript(()=>localStorage.apexTarget='roll');await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html')
const click=t=>p.getByRole('button',{name:t}).first().click(),run=fn=>p.evaluate(fn)
for(let g=0;g<2;g++){
await click(g?'赤羽':'白夜');if(g)await click('对手实投');await click('动力');await p.locator('dialog .option').nth(1).click();await p.click('.start')
await click('激进');await click('跟随');await click('全景');await click('保守');await click('均衡')
await run(()=>{while(phase==='race')tick(1/30);R.me.energy=100;paint()})
await click('开始投掷')
let die=i=>p.locator('button.die').nth(i).click()
await die(0);await die(1);await click('重投');await click(g?'数据复刻':'精密调校');await die(2)
if(g)await die(3);else await p.locator('.tip button:enabled').first().click()
await click(g?'赤焰临界':'零时超越')
if(!g){await die(1);await p.locator('.tip button').first().click();await die(2);await p.locator('.tip button').nth(1).click()}
await p.waitForSelector('.duel:not([inert])')
while(!await run(()=>D.v.finished)){
await p.locator('.skills button').last().click()
await p.waitForSelector('.duel:not([inert])')
}
let before=await run(()=>[score(D.u).total,score(D.v).total])
await click('确认结算');if(await run(()=>phase==='replay'))await click('跳过')
if(String(before)!==String(await run(()=>[D.result.us.total,D.result.vs.total])))throw Error('score changed')
await click('回到赛道')
await p.emulateMedia({reducedMotion:"reduce"});console.log(await run(()=>{
let n=0
while(phase!=='finish'&&n++<10000){
if(phase==='race')tick(1/30)
else if(phase==='fight'){rollBoth();settle();back()}
else throw Error(phase)
}
return [phase,R.time,R.duels,R.order.map(c=>c.name)]
}))
await click('同种子复赛');await click('暂停');await click('退回整备')
}
console.log(errors);await b.close()
})().catch(e=>{console.error(e);process.exit(1)})
