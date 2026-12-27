const modesByKey={roll:'对手实投',stats:'数值目标',draft:'争骰对决',actions:'走线试验',faces:'骰面改造'}
let targetMode=location.hash==='#faces'?'faces':location.hash==='#actions'?'actions':Object.hasOwn(modesByKey,localStorage.apexTarget)?localStorage.apexTarget:'faces'
const modeName=()=>modesByKey[targetMode]
const multiplier=n=>(n/10).toFixed(1)
const statLabel=['极速','爆发','操控','制动']
function comparison(o,z,attack){
 if(targetMode==='faces')return '<p>'+R.me.name+'　⚡ '+R.me.energy+'%　/　'+faces(R.me.g,R.me.p).length+' 颗骰</p><p>'+o.name+'　'+(attack===undefined?'进攻 '+rivalGrid[o.i][0][z]+' / 守线 '+rivalGrid[o.i][1][z]:((attack?'守线 ':'进攻 ')+rivalGrid[o.i][+attack][z]+' 点　我方目标 '+faceTarget(o,z,attack)+' 点'))+'</p>'
 let m=R.me,k=R.practice?100:familiarity(o)
 let cell=(a,b)=>'<span class="'+(a>b?'lead':'')+'">'+a+(a>b?' ▲':'')+'</span>'
 return '<div class="compare"><div>'+m.name+'</div><small>熟悉度 '+k+'%</small><div>'+o.name+'</div><b>⚡ '+m.energy+'%</b><small>大招</small><b>'+o.energy+'% ⚡</b>'+statsFor(z).map(i=>cell(m.S[i],o.S[i])+'<small>'+statLabel[i]+'</small>'+cell(o.S[i],m.S[i])).join('')+'<b>+'+terrain(m,z)+'</b><small>点数加成</small><b>+'+terrain(o,z)+'</b></div>'+(k===100&&targetMode!=='actions'?'<p class="intel">'+skillName(o)+' · '+(o.g?'复制点数 ×1':'点数 ±1 ×2')+'　⚡ '+ultimateName(o)+(targetMode==='stats'?'（本局按数值）':'')+'</p>':'')
}
function report(o){return comparison(o,zone(R.me.x))}
function scout(i){pop(zones[zone(R.me.x)]+' · '+(targetMode==='faces'?needText(zone(R.me.x)):rules[zone(R.me.x)]),report(R.cars[i]))}
function offer(o,attack){
 let z=zone(R.me.x)
 D={o,attack,z,shot:shots[z]++%3}
 fight()
}
function toggleTarget(){
 targetMode=({roll:'stats',stats:'draft',draft:'actions',actions:'faces',faces:'roll'})[targetMode];localStorage.apexTarget=targetMode
 if(R?.practice)practice(D.z,D.attack,true);else garage()
}
function modeButton(){return btn(modeName()+' ⇄','toggleTarget()')}
function scoringText(){
return '<p>成牌点数加上赛段、属性和配件点数，再乘修正后的倍率。最后四舍五入，平分守方胜。</p><small>'+names.map((n,i)=>n+' ×'+multiplier(factors[i])).join('　')+'</small><p>高牌只计最高点，小顺只计四颗。灰骰不触发点数加成。属性加成取赛段两项之和减 120，再除以 12，四舍五入，最低为零。</p><small>直道用极速与爆发（加速），弯道用操控与制动。数值模式按对手实力、角色位置、蓄能和赛段属性定分，不投骰或释放技能。</small>'
}
function scoreCard(opp){
 let h=opp?D.v:D.u,s=score(h),line=(text,num)=>row('<span>'+text+'</span>','<b>'+num+'</b>')
 if(s.fixed)return pop('数值目标 · '+h.c.name,line('基础点数',19)+line('赛段属性',s.attr)+line('对手实力',s.strength/2)+line('基础倍率','3.4')+line('蓄能修正','+'+multiplier(s.charge))+line('守方倍率',h.a?0:'+0.2')+line(s.points+' × '+multiplier(s.coef),s.total))
 pop(h.c.name+' · '+s.name,line('成牌　'+s.used.join(' + '),s.base)+line(zones[h.z]+' · '+rules[h.z],s.track)+line(statsFor(h.z).map(i=>statLabel[i]+' '+h.c.S[i]).join(' / '),s.attr)+line('配件点数',s.part)+(h.draft?line('争骰胜局',h.won):'')+line('天赋与大招点数',(h.c.g?s.talent:0)+h.bonus)+'<hr>'+line('牌型倍率',multiplier(factors[s.type]))+line('天赋倍率','+'+multiplier(h.c.g?0:s.talent))+line('配件倍率','+'+multiplier(s.mult))+'<hr>'+line(s.points+' × '+multiplier(s.coef),s.total)+'<small>只在最后取整，平分守方胜。</small>')
}
function targetRow(){
 let h=D.v,s=score(h),k=R.practice?100:familiarity(h.c)
 let desc=s.fixed?'实力 '+s.strength/2+'　属性 +'+s.attr+'　充能 +'+multiplier(s.charge):h.d.map((v,i)=>'<div class="die '+(s.scoring[i]?'':'unused')+'">'+pips(v)+'</div>').join('')
 return '<div class="hand rival"><div class="who">'+h.c.name+' · '+(h.a?'攻':'守')+'<small>'+s.name+'　定局</small></div><div class="dice">'+desc+'</div><div class="points">'+s.points+' × '+multiplier(s.coef)+'<small>'+(s.fixed?'数值目标':h.draft?'争骰 +'+h.won+' 点':k===100?(h.changes.join(' ')||'未使用技能'):'对手已投完')+'</small></div>'+btn(s.total+'<small>明细</small>','scoreCard(true)','sum gold')+'</div>'
}
function goal(){
 let diff=D.started&&!D.rolling?score(D.u).total-D.need:null
 return '<span class="goal">'+(D.attack?'超车':'守线')+' ≥ '+D.need+(diff===null?'':diff>=0?'　✓ 已达标':'　差 '+(-diff))+'</span>'
}

