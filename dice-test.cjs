const fs=require('fs'),assert=require('node:assert/strict')
const api=new Function('document','localStorage',fs.readFileSync('engine.js','utf8')+`
return {score,hand,auto,resolve,terrain,fixedTarget,setup(i,g){settings.g=g;settings.p=g?[0,2,2]:[0,0,2];seed=i;init(true);return R.cars},fork(){randomState^=0xac413347}}`)({querySelector(){return {getTotalLength:()=>3330,getPointAtLength:x=>({x,y:0})}}},{})
const {score,hand,auto,resolve,terrain,fixedTarget,setup}=api
let h=hand(setup(20,0)[4],true,0)
for(let i=0;i<7776;i++){
let d=h.d=Array.from({length:5},(_,j)=>1+Math.floor(i/6**j)%6)
let nums=[...new Set(d)].sort(),pattern=nums.map(v=>d.filter(x=>v===x).length).sort().join('')
let seq=['12345','23456','1234','2345','3456'].find(x=>nums.join('').includes(x))
let used=seq?[...seq].map(Number):pattern==='11111'?[Math.max(...d)]:d.filter(x=>d.lastIndexOf(x)!==d.indexOf(x))
let sum=used.reduce((x,y)=>x+y)
assert.deepEqual(score(h).used.sort(),used.sort())
let coef=seq?(seq.length===5?43:35):{5:45,23:26,14:32,113:22,122:18,1112:14,11111:10}[pattern]
for(let z=0;z<6;z++){
h.z=z
let high=used.filter(x=>x>=5).length
let track=[high,seq?3:0,['122','23'].includes(pattern)?3:0,+pattern.slice(-1)>=3?3:0,high,used.filter(x=>x<=2).length*2][z]
assert.equal(score(h).total,Math.round((sum+terrain(h.c,z)+track+used.filter(x=>x===6).length)*coef/10))
}
}
console.log('7776 hands x 6 sectors OK')
for(let pass=0;pass<3;pass++)for(let g=0;g<2;g++){
let result=[[],[]],wins=[0,0]
for(let i=0;i<2520;i++){
let cars=setup((pass*2520+i+27)*1479223>>>0,g),m=cars[4],o=cars[[0,1,2,3,5,6,7][i%7]],a=i%2===0,z=Math.floor(i/2)%6
let u=hand(m,a,z),v=hand(o,!a,z),fixed=fixedTarget(o,!a,z)
auto(u);api.fork();auto(v)
let s=score(u).total
;[score(v).total,fixed.total].forEach((x,j)=>{result[j].push(x);wins[j]+=+(s>=x+Number(a))})
assert.equal(resolve(u,v).win,s>=score(v).total+Number(a))
}
console.log(pass,g,result.map((ar,i)=>{ar.sort((a,b)=>a-b);return [Math.round(wins[i]/25.2),ar[252],ar[1260],ar[2268]]}))
}
