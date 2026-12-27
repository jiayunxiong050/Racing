const draftRules='每轮三颗公共骰，双方各取一颗，最后一颗弃掉。赛段两项属性合计高者首轮先选，同值守方先选，之后轮换，落后两局的一方优先。每轮点数高者获得 1 点，平局双方不得分。五轮组牌，双方可用技能，不再重投。混合动力按争骰胜局加点（最多 2 点），智能计算机固定 +2 点。'
function priority(h){return statsFor(h.z).reduce((s,i)=>s+h.c.S[i],0)}
function draftInit(u,v){
 for(let h of [u,v]){h.d=[];h.draft=true;h.won=0;h.rolls=0}
 return {u,v,first:priority(u)>priority(v)||priority(u)===priority(v)&&!u.a,round:0,history:[]}
}
function draftAI(h,other,pool){
 let best=-Infinity,pick
 pool.forEach((x,i)=>{
 if(!x)return
 let join=h.d.concat(x),copies=h.d.filter(n=>n===x).length,block=other.d.filter(n=>n===x).length
 let distinct=[...new Set(join)],run=Math.max(...[1,2,3].map(n=>distinct.filter(v=>v>=n&&v<n+4).length))
 let value=x*1.2+block*1.7+(h.c.g?copies*6:run*4+distinct.length*2)
 if(join.length===5)value=score({...h,d:join}).total+x*.8+block*2
 if(value>best){best=value;pick=i}
 })
 return pick
}
function draftDeal(q){
 q.pool=Array.from({length:3},die);q.cpu=-1
 if(!q.first)q.cpu=draftAI(q.v,q.u,q.pool)
}
function draftTake(q,index){
 if(!q.pool[index]||index===q.cpu||q.round>=5)return
 let {u,v,pool}=q,x=pool[index]
 if(q.first)q.cpu=draftAI(v,u,pool.map((n,i)=>i===index?0:n))
 let y=pool[q.cpu]
 u.d.push(x);v.d.push(y)
 if(x>y)u.won++;if(y>x)v.won++
 q.history.push({x,y});q.round++;q.first=Math.abs(u.won-v.won)>=2?u.won<v.won:!q.first
 if(q.round===5){aiFinish(v);return}
 draftDeal(q)
}
function beginDraft(){
 D.draft=draftInit(D.u,D.v);draftDeal(D.draft);D.mode='';drawDraft()
}
function chooseDraft(i){
 let q=D.draft;fx('lock');draftTake(q,i)
 if(q.round<5){drawDraft();return}
 D.started=true;D.u.stood=true;D.need=score(D.v).total+Number(D.attack)
 D.tip='争骰结束　我方 +'+D.u.won+' 点，对方 +'+D.v.won+' 点。可使用技能调整牌型。'
 paint()
}
function drawDraft(){
 let q=D.draft,{u,v,first,pool,round,history}=q,last=history.at(-1)
 function tray(h,other){
 return '<div class="hand '+(h===v?'rival':'')+'"><div>'+h.c.name+' · '+(h.a?'攻':'守')+'<small>属性合计 '+priority(h)+'</small></div><div class="dice">'+Array.from({length:5},(_,i)=>'<div class="die '+(i>=round?'empty':h.d[i]>other.d[i]?'locked':'')+'">'+(h.d[i]?pips(h.d[i]):'')+'</div>').join('')+'</div><b>争骰 +'+h.won+' 点</b></div>'
 }
 ui.innerHTML='<div class="tag">'+u.c.name+'　'+(first?'轮到我们先选！':'看准她留下的骰子。')+'</div><div class="tag other">'+v.c.name+'　'+(first?'后手':'先手')+'</div><div class="duel draft">'+row('<h3>'+zones[D.z]+'　<b>'+rules[D.z]+'</b></h3>','<span>第 '+(round+1)+' / 5 轮</span>','')+'<div class="draftTools">'+(R.practice?modeButton()+btn('换赛段 / 退出','practiceMenu()'):'')+btn('规则','manual()')+'</div>'+tray(v,u)+'<div class="pool"><div>选一颗骰子<small>'+(first?'你先选，对手再选':'对方已拿走 '+pool[q.cpu]+' 点')+'</small></div>'+pool.map((x,i)=>btn(pips(x),'chooseDraft('+i+')','die '+(i===q.cpu?'taken':''),i===q.cpu)).join('')+'<div>高点方 +1 点<small>五轮后组牌 × 倍率</small></div></div>'+tray(u,v)+'<div class="tip">'+(last?'上轮　我方 '+last.x+' / 对方 '+last.y+'　'+(last.x===last.y?'平局':last.x>last.y?'我方 +1':'对方 +1'):'属性高者首轮先手，随后交替，落后两局优先。')+'　'+statsFor(D.z).map(i=>statLabel[i]+' '+u.c.S[i]+' vs '+v.c.S[i]).join('　')+'</div></div>'
 refresh()
}

function partEffect(i,p){
 if(targetMode==="faces")return equipText(i,p)
 if(targetMode==='actions')return [['守线或封线 +3','进攻的冲刺或回切 +4','每次重投每骰 +1'],['弯道切弯 +4','防守的守线或封线 +4','每颗重复骰 +1'],['交锋后 +10 能量','每场额外重投两次','尾流下的尾流或晚刹 +4']][i][p]
 if(targetMode==='draft'&&p===2&&i===0)return '胜一轮 +1 点，上限 2'
 if(targetMode==='draft'&&p===1&&i===2)return '争骰固定 +2 点'
 return parts[i][p][2]
}
