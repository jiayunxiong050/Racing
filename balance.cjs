const {chromium}=require('playwright')
;(async()=>{
let b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'}),p=await b.newPage()
await p.goto('file:///'+process.cwd().replaceAll('\\','/')+'/index.html')
console.log(await p.evaluate(()=>{
drawActions=()=>{}
let scores=[]
for(let g of [0,1])for(let tactic of [0,1]){
 let wins=0,chains=0,n=2400
 for(let i=0;i<n;i++){
 settings.g=g;settings.p=[i%3,Math.floor(i/7)%3,Math.floor(i/13)%3];seed=32145+i*11971;init(true)
 let z=i%6,a=i%4<2,o=R.cars[[0,1,2,3,5,6,7][i%7]]
 D={z,attack:a,o,u:hand(R.me,a,z),v:hand(o,!a,z)}
 actionStart()
 let l=D.lab
 for(let r=0;r<2;r++){
 let keep=new Set()
 l.values=l.values.map(x=>{
 if(tactic?(l.long.includes(x)||l.short.includes(x))&&!keep.has(x):x>=5){keep.add(x);return x}
 return die()
 })
 D.u.rolls++
 }
 let best=actionScore()
 if(g){
 for(let x of l.values){l.blast=x;let s=actionScore();if(tactic?s.total>best.total:x===Math.max(...l.values))best=s}
 }else{
 l.values.push(die(),die())
 if(tactic){
 for(let x=0;x<7;x++)for(let y=x+1;y<7;y++){
 l.selected=[0,1,2,3,4,5,6].filter(k=>k!==x&&k!==y);let s=actionScore();if(s.total>best.total)best=s
 }
 }else{l.selected=[0,1,2,3,4,5,6].sort((x,y)=>l.values[y]-l.values[x]).slice(0,5);best=actionScore()}
 }
 wins+=+(best.total>=D.need);chains+=+(best.route.length>0)
 }
 scores.push({g,tactic,wins,chains,n})
}
return scores
}))
await b.close()
})()
