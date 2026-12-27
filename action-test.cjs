const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(4000);p.on('pageerror',e=>{console.error(e);process.exit(1)})
await p.addInitScript(()=>localStorage.apexTarget='actions')
await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html')
const shot=async(n,t=160)=>{await p.waitForTimeout(t);await p.screenshot({path:'checks/'+n+'.jpg'})}
let click=t=>p.getByRole('button',{name:t}).first().click(),act=i=>p.locator('.move').nth(i).click()
await shot('actionGarage')
for(let g=0;g<2;g++){
 await click(g?'赤羽':'白夜');await click('试骰')
 await p.evaluate(()=>practice(1,true))
 await shot('action'+g)
 await act(0);await click('重投')
 await click('改写');await act(1);await p.locator('.tip button').nth(2).click();await p.waitForTimeout(170)
 await click(g?'引爆同点':'七选五')
 if(g)await act(1)
 else {for(let i of [0,1,3,5,6])await act(i);await click('已选')}
 await shot('light'+g,300)
 let total=await p.evaluate(()=>actionScore().total)
 await click('执行路线');assert.equal(await p.evaluate(()=>D.result.us.total),total)
 await shot('replay'+g,1300)
 await click('跳过');await click('回到整备')
}
await p.evaluate(()=>{start();R.me.x=end;R.me.finish=1;sortCars();finish()});await shot('podium',1300)
await p.emulateMedia({reducedMotion:'reduce'})
console.log(await p.evaluate(()=>{
 let result=[]
 for(let i=0;i<4;i++){
  settings.g=i%2;seed=94+i;start(true)
  for(let step=0;step<8500&&phase!=='finish';step++){
   if(phase==='race')tick(1/30)
   else if(phase==='fight'){

    let x=R.me.x
    actionRoll();signature()
    if(settings.g)actionClick(0)
    else {for(let j=0;j<5;j++)actionClick(j);commitFive()}
    if(!Number.isFinite(actionScore().total))throw Error('invalid')
    executeAction();back()
    if(Math.abs(x-R.me.x)>1)throw Error('jump')
   }
  }
  result.push([phase,R.duels])
 }
 return result
}))
await b.close()
})().catch(e=>{console.log(e);process.exit(1)})
