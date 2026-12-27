const types={A:'加速',B:'弯道',W:'万能'}
const molds={
 bend:['A1','A2','B3','B4','B5','W6'],
 rush:['B1','B2','A3','A3','A4','A4'],
 brake:['A1','A2','A3','A4','A5','A6'],
 split:['A1','A2','A3','B4','B5','B6']
}
const kits=[['bend','bend','bend','rush','rush'],['rush','rush','rush','rush','brake','split']]
const moldNames={bend:'弯道优势',rush:'加速复合',brake:'纯加速',split:'均衡'}
const bends=[1,3,3,4,1,4]
const actionTable={bend:'AABBBW',rush:'BBAAAW',brake:'AAAAAA',split:'AAABBB'}
const patches=[
 [['最低→4，弯道骰→6',k=>k==='bend'?6:4],['最低→5',()=>5],['最高→2',()=>2,true]],
 [['最低→3',()=>3],['最高→1',()=>1,true],['最低→弯道点，纯加速→6',k=>({bend:5,rush:2,split:5,brake:6})[k]]],
 [['最低→6',()=>6],['最高→4',()=>4,true],['最低→2',()=>2]]
]
let bindings=JSON.parse(localStorage.apexMounts||'{}')
function mounts(g,p){
 return p.map((j,i)=>bindings[g]?.[i]?.[j]??-1)
}
function choosePart(i,j){settings.p[i]=j;garage()}
function equipText(i,j){
 let n=bindings[settings.g]?.[i]?.[j]??-1
 return patches[i][j][0]+(n<0?' · 待贴':' · 骰 '+(n+1))
}
function factory(g){return kits[g].map(k=>molds[k].slice())}
function faces(g,p,own=true,links=own?mounts(g,p):[0,1,2]){
 let all=factory(g)
 links.forEach((n,i)=>{
 if(n<0)return
 let ds=all[n],k=kits[g][n],[,value,high]=patches[i][p[i]]
 let nums=ds.map(v=>+v[1]),idx=nums.indexOf((high?Math.max:Math.min)(...nums)),v=value(k)
 ds[idx]=actionTable[k][v-1]+v
 })
 return all
}
function needText(z){return '弯道 ×'+bends[z]+'　加速 ×'+(5-bends[z])}
// Opponent ratings in course order. First row attacks, second row defends.
const rivalGrid=[
 [[18,18,18,16,17,16],[18,18,18,16,19,16]],
 [[15,17,17,16,15,16],[16,17,18,17,16,17]],
 [[18,15,14,14,17,13],[17,15,15,13,18,14]],
 [[16,15,14,13,17,13],[17,14,15,14,16,13]],
 null,
 [[13,15,16,15,14,16],[14,16,15,16,13,15]],
 [[17,14,14,12,16,13],[16,14,13,13,17,12]],
 [[14,13,13,12,15,12],[15,14,12,12,14,13]]
]
function faceTarget(o,z,attack){return rivalGrid[o.i][+attack][z]+Number(attack)}
function checkFaces(vals,z,need){
 // Six is the only wild value. Allocate it to the cheapest slot left after natural faces.
 let slots=Array(5).fill(-1),b=bends[z],sub={}
 for(let [type,lo,hi] of [['B',0,b],['A',b,5]]){
 let indices=vals.map((_,i)=>i).filter(i=>vals[i][0]===type).sort((i,j)=>vals[j][1]-vals[i][1])
 slots.splice(lo,Math.min(hi-lo,indices.length),...indices.slice(0,hi-lo))
 }
 const points=i=>i<0?0:+vals[i][1]
 vals.forEach((v,i)=>{
 if(v[0]!=='W')return
 let k=slots.reduce((best,j,k)=>points(j)<points(slots[best])?k:best,0)
 if(points(slots[k])<6){slots[k]=i;sub[i]=k<b?'B':'A'}
 })
 let used=slots.filter(i=>i>=0),total=used.reduce((s,i)=>s+points(i),0)
 return {used,slots,sub,total,win:total>=need}
}
function ceiling(set,z){
 let dp=new Map([[0,0]])
 for(let ds of set){
 let next=new Map(dp)
 for(let [key,value] of dp)for(let v of ds){
 for(let inc of [1,10]){
 if(inc===1?(v[0]==='A'||key%10>=bends[z]):(v[0]==='B'||Math.floor(key/10)>=5-bends[z]))continue
 next.set(key+inc,Math.max(next.get(key+inc)||0,value+Number(v[1])))
 }
 }
 dp=next
 }
 return Math.max(...dp.values())
}
const iconFor=t=>icon({A:'chevrons-up',B:'corner-up-right',W:'sparkles'}[t])
function chip(v){return '<span class="chip type'+v[0]+'">'+iconFor(v[0])+types[v[0]]+' '+v[1]+'</span>'}
// Sum expected occupied slots at each pip threshold. Wild faces are always six.
function meanPips(set,z){
 let sum=0
 for(let pip=1;pip<=6;pip++){
 let d=new Map([[0,1]])
 for(let ds of set){
 let t=new Map()
 for(let [key,p] of d)for(let v of ds){
 let n=key+(v[1]<pip?0:({A:1,B:10,W:100})[v[0]])
 t.set(n,(t.get(n)||0)+p/6)
 }
 d=t
 }
 for(let [key,p] of d)sum+=p*Math.min(5,Math.floor(key/100)+Math.min(key%10,5-bends[z])+Math.min(Math.floor(key/10)%10,bends[z]))
 }
 return sum
}
function oddsRow(set){return '<div class="odds">'+[0,1,5].map(z=>'<span>'+['直道','高速弯','','','','发卡弯'][z]+' · '+bends[z]+'弯'+(5-bends[z])+'加<b>'+meanPips(set,z).toFixed(1)+' / '+ceiling(set,z)+' 点'+'</b></span>').join('')+'</div>'}
function faceGarage(){
 let {g,p}=settings
 $('.title p').textContent=g?'6 颗骰　·　4 颗加速复合 / 纯加速 / 均衡':'5 颗骰　·　3 颗弯道优势 / 2 颗加速复合'
 let box=$('.panel')
 box.innerHTML=box.innerHTML.split('<hr>')[0]+btn(icon('dices')+'骰面工坊　'+kits[g].length+' 颗','workshop()','yellow')
}
function totalPips(ds){return ds.reduce((sum,v)=>sum+Number(v[1]),0)}
function mount(i,n){
 let {g,p}=settings
 let rack=bindings[g]??={}
 ;(rack[i]??={})[p[i]]=n
 localStorage.apexMounts=JSON.stringify(bindings)
 fx('lock');workshop()
}
function workshop(slot=-1,base=false){
 let {g,p}=settings,original=factory(g),links=mounts(g,p)
 let all=base?original:faces(g,p),active=slot>=0
 let gear=p.map((j,i)=>btn(parts[i][j][0]+'　'+(links[i]<0?'待贴':'骰 0'+(links[i]+1))+'<small>'+patches[i][j][0]+'</small>','workshop('+i+')',slot===i?'yellow':'')).join('')
 let rows=all.map((ds,i)=>{
 let next=active?faces(g,p,true,links.map((v,k)=>slot===k?i:v))[i]:ds
 let from=active?ds:original[i]
 let diff=next.map((v,j)=>v===from[j]?chip(v):'<span class="change"><small>'+types[from[j][0]]+' '+from[j][1]+' →</small>'+chip(v)+'</span>').join('')
 return btn('<span>0'+(i+1)+'　'+moldNames[kits[g][i]]+'<small>原厂 '+totalPips(original[i])+' 点　'+(base?'':(active?'预览 ':'当前 ')+totalPips(next)+' 点')+'</small></span>'+diff+'<b>'+(active?'贴上':'查表')+'</b>',active?'mount('+slot+','+i+')':'dieInfo('+i+')','mountRow')
 }).join('')
 pop(girls[g]+'　/　骰面工坊', '<div class="mountGear">'+gear+'</div>'+
 row('<small>'+(active?'预览移装效果，点击目标骰确认。':base?'原厂骰面只读，选择上方配件开始安装。':'先选配件，再点任意一颗骰。叠装按动力、操控、辅助顺序生效。')+'</small>',active?(links[slot]>=0?btn('取下','mount('+slot+',-1)'):'')+btn('取消','workshop()'):btn(base?'查看实装':'对照原厂','workshop(-1,'+!base+')'))+
 rows+oddsRow(all)+row('<small>首投均值 / 最高点 · 不含大招</small>',btn('完成整备','garage()','yellow')))
}
function dieInfo(i){
 let {g,p}=settings,k=kits[g][i],ds=faces(g,p)[i]
 let line=a=>'<div class="dieKey">'+a.map(chip).join('')+'</div>'
 pop('骰面工坊　/　'+moldNames[k],'<p>点数对应动作</p>'+line(Array.from(actionTable[k],(t,j)=>t+(j+1)))+'<p>原厂 · '+totalPips(molds[k])+' 点</p>'+line(molds[k])+'<p>实装 · '+totalPips(ds)+' 点</p>'+line(ds)+'<p>同点的面越多，投出该动作的机会越多。若最低或最高点并列，配件只改最左一面。</p>'+btn('返回工坊','workshop()'))
}
function faceGuide(){pop('骰面改造 · 怎么赢','<p>每圈最多一次关键抢位，三圈最多三次。其他超车按车速处理。</p><p>赛段决定计分格。例如直道收 4 颗加速和 1 颗弯道。每格取一颗同类骰，优先高点。空格 0 点，万能 6 自动补到收益最大的格子。</p><p>进攻必须超过对手，守线平分就赢。界面上的目标已包含这条规则。首投后点击保留，再重投一次。</p><p>满能量时，大招把提升最大的一颗变为万能 6。工坊中，选择配件再点骰子可改变骰面。</p>')}
function faceStart(){
 D.need=faceTarget(D.o,D.z,D.attack);D.faces={set:faces(R.me.g,R.me.p),vals:[],hold:[],rolls:0}
 D.mode='';drawFaces()
}
function faceRoll(){
 let f=D.faces;if(f.rolls>=2||f.busy)return
 f.busy=true;fx('dice')
 f.vals=f.set.map((ds,i)=>f.hold.includes(i)?f.vals[i]:ds[die()-1])
 f.rolls++
 drawFaces()
 let which=D
 let land=()=>{if(D!==which)return;f.busy=false;drawFaces();fx('tap')}
 if(reduced()){land();return}
 let start=performance.now()
 function play(now){now=Math.max(now,start)
 if(which!==D)return
 if(now-start>=740){land();return}
 document.querySelectorAll('.driveDie').forEach((el,i)=>{
 if(f.hold.includes(i))return
 let x=f.set[i][(Math.floor((now-start)/75)+i*3)%6]
 el.querySelector('.flipSide').innerHTML=chip(x);el.style.transform='translateY('+(-Math.sin((now-start)/740*Math.PI)*2)+'cqw) rotate('+Math.round((now-start)/740*360)+'deg)'
 })
 refresh();requestAnimationFrame(play)
 }
 requestAnimationFrame(play)
}
function toggleFace(i){
 let f=D.faces;if(f.busy||f.rolls!==1)return
 f.hold=f.hold.includes(i)?f.hold.filter(j=>i!==j):f.hold.concat(i)
 fx('lock');drawFaces()
}
function wildIndex(f){
 let best=checkFaces(f.vals,D.z,D.need).total,index=-1
 f.vals.forEach((_,i)=>{
 let score=checkFaces(f.vals.map((v,j)=>j===i?'W6':v),D.z,D.need).total
 if(score>best){index=i;best=score}
 })
 return index
}
function wildFace(){
 let f=D.faces,i=wildIndex(f)
 if(i<0||R.me.energy<100||f.busy||D.result||!f.rolls)return
 R.me.energy=0;f.vals[i]='W6';f.hold=[...new Set([...f.hold,i])];drawFaces();fx('ult')
 document.querySelectorAll('.driveDie')[i].animate([{filter:'brightness(3)',transform:'scale(1.2)'},{transform:'none'}],480)
}
function finishFaces(){
 let f=D.faces;if(f.busy||!f.rolls||D.result)return
 f.total=checkFaces(f.vals,D.z,D.need).total;let won=f.total>=D.need
 D.u.rolls=f.rolls;D.u.outcome=won;D.v.finished=true
 settle()
}
function drawFaces(){
 let f=D.faces,m=R.me,show=f.rolls&&!f.busy,c=checkFaces(show?f.vals:[],D.z,D.need),b=bends[D.z]
 let txt='<strong class="tally '+(c.win?'met':'')+'">'+c.total+' / '+D.need+' 点</strong>　'+(D.result?D.outcome:!show?'目标 '+D.need+' 点':c.win?'已达标':'差 '+(D.need-c.total)+' 点')
 let slots=c.slots.map((idx,i)=>{
 let type=i<b?'B':'A'
 return '<div class="need type'+type+(idx>=0?' lit':'')+'">'+iconFor(type)+types[type]+' '+(idx<0?'—':'+'+f.vals[idx][1])+'</div>'
 }).join('')
 let tray=f.set.map((ds,i)=>{
 let v=f.vals[i],locked=f.hold.includes(i)
 return btn('<small>骰 0'+(i+1)+'</small><div class="flipSide">'+(v?chip(v):'？')+'</div><small>'+(locked?'◆ 已保留':show?c.sub[i]?'补 '+types[c.sub[i]]:c.used.includes(i)?'计入 +'+v[1]:'不计分':'弯 '+ds.filter(x=>x[0]==='B').length+'　加 '+ds.filter(x=>x[0]==='A').length+'　万 '+ds.filter(x=>x[0]==='W').length)+'</small>','toggleFace('+i+')','driveDie '+(locked?'held ':'')+(v==='W6'?'wild ':'')+(show&&!c.used.includes(i)?'surplus':''),!!D.result||f.rolls!==1||f.busy)
 }).join('')
 let controls=D.result?(R.practice?btn('再投一局','practice(D.z,D.attack)','yellow')+btn('回到整备','garage()'):btn('回到赛道','back()','yellow')):btn('查看六面','inspectSet()')+btn('⚡ 万能 '+m.energy+'%'+bar(m.energy),'wildFace()','',!show||m.energy<100||c.win||wildIndex(f)<0)+btn(!f.rolls?'投骰':f.rolls===2?'已重投':'重投未保留骰','faceRoll()',!show||!c.win?'yellow':'',f.busy||f.rolls>=2||f.hold.length===f.set.length||c.win)+btn(c.win?(D.attack?'执行超车':'守住位置'):'接受失败','finishFaces()',c.win?'yellow':'',!show||!c.win&&f.rolls<2)
 ui.innerHTML='<div class="tag">'+m.name+'　'+(R.practice?'':'抢位 '+R.duels+'/3　')+(D.attack?'进攻':'防守')+'</div><div class="tag other">'+D.o.name+'　'+(D.attack?'守线':'超车')+' '+(D.need-Number(D.attack))+' 点'+'</div><div class="duel custom">'+row('<h3>'+zones[D.z]+'</h3><b>'+txt+'</b>','<div>'+(R.practice?modeButton()+btn('换赛段 / 退出','practiceMenu()'):'')+btn('规则','faceGuide()')+'</div>')+'<div class="requirements">'+slots+'</div><div class="faceTray">'+tray+'</div><div class="tip">'+(D.result?D.voice:f.busy?'投掷中…':!show?'同类取高点，空格 0 点。'+(D.attack?'超过对手即可超车。':'平分即可守线。'):c.win?'够了，立即执行！':f.rolls===1?'点击保留高点骰，其他骰子可以重投一次。':'重投结束，满能量可用万能 6。')+'</div><div class="skills">'+controls+'</div></div>'
 refresh()
}
function inspectSet(){pop('当前骰组',D.faces.set.map((ds,i)=>'<div class="dieRow"><b>骰 '+(i+1)+'</b>'+ds.map(chip).join('')+'</div>').join('')+'<small>首投均值 / 最高点</small>'+oddsRow(D.faces.set))}
function faceBot(b,f){
 let z=zone(b.x),u=hand(b,true,z),v=hand(f,false,z)
 let set=faces(b.g,b.p,false),vals=set.map(ds=>ds[die()-1]),need=faceTarget(f,z,true),c=checkFaces(vals,z,need)
 if(!c.win){vals=vals.map((x,i)=>c.used.includes(i)&&+x[1]>=3?x:set[i][die()-1]);c=checkFaces(vals,z,need)}
 u.outcome=c.win;u.rolls=2;resolve(u,v)
}

