const ui=$('#ui'),modal=$('dialog'),frame=$('#frame'),icon=x=>'<i data-lucide="'+x+'"></i>',btn=(t,fn,cls='',off=false)=>'<button class="'+cls+'" onclick="'+fn+'" '+(off?'disabled':'')+'>'+t+'</button>',row=(a,b)=>'<div class="row">'+a+b+'</div>',bar=n=>'<meter min="0" max="100" value="'+n+'"></meter>',pic=g=>'art/'+(g?'red':'white')+'.png',avatar=g=>'<span class="avatar" style="background-image:url('+pic(g)+')"></span>'
const statNames=['极速','加速','操控','制动','稳定','空动','耐久','蓄能'],slots=['动力','操控','辅助'],modes=['激进','均衡','保守'],cams=['全景','跟随']
const shots=[0,1,2,0,1,2]
let sound=localStorage.gridSound!=='off',audio
function fx(type){
if(!sound||!window.AudioContext)return
audio??=new AudioContext()
if(audio.state==='suspended')audio.resume()
for(let i=0;i<(type==='dice'?6:1);i++){
let osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.051
let [f,to,dur,vol]=({tap:[320,72,.083,.09],dice:[720+i*151,130,.062,.04],win:[130,920,.33,.075],loss:[215,44,.32,.075],ult:[80,1200,.64,.07],lock:[900,560,.07,.03],start:[65,300,.5,.05]})[type]
osc.type=type==='dice'?'square':'triangle';osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(to,t+dur)
g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);osc.connect(g);g.connect(audio.destination);osc.start(t);osc.stop(t+dur)
}
}
function soundSwitch(){sound=!sound;localStorage.gridSound=sound?'on':'off';fx('lock');if(phase==='garage')garage();else pause()}
const muteButton=()=>btn(sound?'音效 开':'音效 关','soundSwitch()')
let phase='garage',D=null,last=0,carry=0,shotIndex=0
const refresh=()=>lucide.createIcons()
function pop(t,body,close=true){
modal.classList.toggle("wide",t.includes("工坊")||t.includes("当前骰组"));modal.innerHTML=row('<h2>'+t+'</h2>',close?btn('✕','modal.close()'):'')+body
if(!modal.open)modal.showModal()
refresh()
}
modal.oncancel=e=>{if(phase==='finish')e.preventDefault()}
function garage(g=settings.g){
modal.close();phase='garage';R=D=null;settings.g=g;localStorage.gridSetup=JSON.stringify(settings);cv.hidden=true
frame.style.backgroundImage='url('+pic(g)+')'
let stats=attributes(g,settings.p)
ui.innerHTML='<div class="shade"></div><header><div class="brand">极限共鸣 <span>APEX SYNC</span></div><div class="flex">'+icon('flag')+'海湾环线　<small>3.33 km　/　3 圈　/　8 车</small></div>'+modeButton()+btn(icon('dices')+'试骰','practice()','yellow')+muteButton()+btn(icon('book-open')+'比赛指南','guide()')+'</header><div class="title"><strong>'+(g?'12　AKABA':'07　BYAKUYA')+'</strong><h1>'+girls[g]+'</h1><p>'+(g?'过载共振　/　三颗以上同点，每颗 +1 点':'精密运算　/　顺子倍率 +0.4')+'</p></div><div class="crew">'+girls.map((n,i)=>btn(avatar(i)+n,'garage('+i+')',g===i?'selected':'')).join('')+'</div><div class="stats">'+stats.slice(0,4).map((v,i)=>'<div><small>'+statNames[i]+'</small><strong>'+v+'</strong></div>').join('')+btn('详情','detail()')+'</div><div class="box panel">'+row('<h2>赛前整备</h2>','<b>P5 发车</b>')+slots.map((n,i)=>{let p=parts[i][settings.p[i]];return btn(icon(['zap','disc-3','cpu'][i])+'<div><small>'+n+'　'+p[1]+'</small>'+p[0]+'<small>'+partEffect(i,settings.p[i])+'</small></div><span>›</span>','choose('+i+')')}).join('')+'<hr><small>主动技能</small>'+ (g?'数据复刻 · 复制点数 ×1':'精密调校 · 点数 ±1 ×2')+'<small>大招　'+(g?'赤焰临界':'零时超越')+'</small></div>'+btn('出 发　❯❯','start()','yellow start')
if(targetMode==='faces')faceGarage()
if(targetMode==='actions'){
 $('.title p').textContent=g?'引爆同点　/　同点骰和配件再次触发':'七选五　/　追加两颗骰，自选最佳五颗'
 let panel=$('.panel')
 panel.innerHTML=panel.innerHTML.split('<hr>')[0]+'<hr><small>招牌技　'+(g?'引爆同点':'七选五')+'</small>改写 · 指定一个动作'
}
refresh()
}
function choose(i){
pop(slots[i]+'系统',parts[i].map(([n,s,b],j)=>btn(n+'　'+s+'<small>'+partEffect(i,j)+'</small>','choosePart('+i+','+j+')','option '+(settings.p[i]===j?'selected':''))).join(''))
}
function detail(){if(targetMode==='faces')return faceGuide();if(targetMode==='actions')return labGuide();pop('同步数据 · '+girls[settings.g],attributes(settings.g,settings.p).map((v,i)=>[4,6].includes(i)?"":row(statNames[i]+'　'+v,'<small>'+['直道速度上限','起步及出弯提速','弯道速度上限','入弯前减速能力','','紧咬前车或甩掉后车','','提高能量收益'][i]+'</small>')).join('')+'<hr><p>'+(settings.g?'数据复刻可复制一颗骰子，每次交锋一次。赤焰临界将两颗骰子改成最多的点数，额外 +5。':'精密调校可将点数 ±1，每次交锋两次。零时超越可指定两颗骰子的点数。')+'</p>')}
function guide(){if(targetMode==='faces')return faceGuide();if(targetMode==='actions')return labGuide();pop('比赛指南','<p>争骰对决　'+draftRules+'</p><p>三圈冲线，以排名决定成绩。点排行榜查看对手。跟车与重复参赛可完善情报。空格暂停，数字 1–2 切镜头。</p><p>激进提高目标速度，保守降低速度并充能。每圈最多一次关键抢位，自动进入掷骰。其余超车按车速处理。</p><p>实投与数值模式　点击骰子锁定或解锁。对手先定分，你可首投一次、重投两次。提前确认每省一次重投获得 5 能量。先点技能再选骰子，大招耗能 100。平分守方胜。</p>'+scoringText()+'<small>25 秒内连续交锋会额外减速。</small>')}
function start(repeat=false){
fx('start');modal.close();init(repeat);carry=0;cv.hidden=false;phase='race';hud()
}
function radio(t){return '<div class="radio">'+avatar(settings.g)+'<div><b>'+R.me.name+'</b>　'+t+'</div></div>'}
function hud(){
ui.innerHTML='<header><div class="flex"><b>● LIVE</b>　<strong id="lap"></strong></div><div id="zone"></div><div>'+cams.map((x,i)=>btn(x,'camera('+i+')',R.cam===i?'selected':'')).join(' ')+'</div>'+btn('× '+R.rate,'rate()')+btn('Ⅱ 暂停','pause()')+'</header><div class="board"></div><div id="speech"></div><footer><div id="speed"></div><div id="energy"></div><div id="status"></div><div>'+modes.map((x,i)=>btn(x,'strategy('+i+')',R.me.mode===i?'selected':'')).join(' ')+'</div></footer>'
update()
}
function update(){
let m=R.me
$('#lap').textContent='LAP '+Math.min(3,1+m.lap)+'/3'
$('#zone').textContent=zones[zone(m.x)]+'　'+(targetMode==='faces'?needText(zone(m.x)):targetMode==='actions'?statsFor(zone(m.x)).map(i=>statLabel[i]).join(' / '):rules[zone(m.x)])
if(!$('.board').matches(':active'))$('.board').innerHTML=R.order.map((c,i)=>btn('<span>'+(i+1)+'　<span style="color:'+c.color+'">◆</span> '+c.name+'</span><span>'+(c.me?'◀':c.finish?'完赛':Math.round(Math.abs(c.x-m.x))+' m')+'</span>',c.me?'detail()':'scout('+c.i+')',c.me?'selected':'')).join('')
$('#speed').innerHTML='<strong>'+Math.round(m.v*3.6)+'</strong> km/h'
$('#speed').className=m.braking?'brakeSpeed':m.throttle?'pushSpeed':'';$('#speed').style.setProperty('--v',Math.min(100,m.v/96*100)+'%')
$('#energy').innerHTML='⚡ 能量 '+m.energy+'%'+bar(m.energy)
$('#status').innerHTML=(m.braking?'▼ 制动':m.throttle?'▲ 加速':m.tail?'尾流中':'巡航')
$('#speech').innerHTML=R.time<R.until?radio(R.talk):''
}
function camera(i){R.cam=i===1?1:0;hud()}
function rate(){R.rate=R.rate===1?2:R.rate===2?4:1;hud()}
function strategy(i){R.me.mode=i;speak([settings.g?'好！油门到底！':'收到，我会找准切线时机。','保持节奏，注意我的信号。','收到，我先把能量攒起来。'][i]);hud()}
function pause(){pop('比赛暂停',muteButton()+btn('继续比赛','modal.close()','yellow')+btn('比赛指南','guide()')+btn('重新发车','start(true)')+btn('退回整备','garage()'))}
function resume(t){modal.close();phase='race';D=null;carry=0;last=performance.now();speak(t);hud()}
let sparring=3
function practice(z=0,attack=true,same=false){
 modal.close();init(same);R.practice=true;cv.hidden=false
 let o=R.cars[targetMode==="faces"?sparring:0];R.me.energy=100;R.me.v=55;o.v=55;R.me.tail=attack?1:0;o.tail=attack?0:1
 D={o,attack,z,shot:shots[z]++%3}
 fight()
}
function practiceMenu(){
 pop('试骰 · 不影响正式比赛', (targetMode==='faces'?'<small>选择对手 · 按钮显示我方目标点数</small>'+R.cars.filter(c=>!c.me).map(c=>btn(c.name,'sparring='+c.i+';practiceMenu()',sparring===c.i?'selected':'')).join(''):'<p>沿用当前配件，满能量开局。</p>')+zones.map((z,i)=>row('<div>'+z+'<small>'+(targetMode==='faces'?needText(i):targetMode==='actions'?statsFor(i).map(j=>statLabel[j]).join(' / '):rules[i])+'</small></div>','<div>'+btn('进攻'+(targetMode==='faces'?' '+faceTarget(R.cars[sparring],i,true):''),'practice('+i+',true)')+btn('防守'+(targetMode==='faces'?' '+faceTarget(R.cars[sparring],i,false):''),'practice('+i+',false)')+'</div>')).join('')+btn('回到整备','garage()'))
}
function fight(){
modal.close();phase='fight';R.duels++;R.met[D.o.name]=(R.met[D.o.name]||0)+6
D.anchor=R.practice?L*(borders[D.z]+borders[D.z+1])/2:R.me.x;D.clock=performance.now()/1000;D.runSpeed=R.me.v
D.u=hand(R.me,D.attack,D.z);D.v=hand(D.o,!D.attack,D.z)
if(targetMode==='faces'){faceStart();return}
if(targetMode==='actions'){actionStart();return}
if(targetMode==='draft'){beginDraft();return}
let state=randomState
if(targetMode==='stats'){D.v.fixed=fixedTarget(D.o,!D.attack,D.z);D.v.finished=D.v.done=true;D.v.changes=[]}
else {randomState^=0xac413347;auto(D.v)}
randomState=state
D.need=score(D.v).total+Number(D.attack)
D.voice='目标锁定，拿到 '+D.need+' 分就赢！'
D.tip='亮色骰计分，点击锁定。每保留一次常规重投，基础蓄能 +5。';D.mode='';cv.className='zoom';setTimeout(()=>cv.className='',550);paint()
}
function skillName(c){return c.g?'数据复刻':'精密调校'}
function ultimateName(c){return c.g?'赤焰临界':'零时超越'}
function explain(h){
let c=h.c
return '<h3>'+c.name+'　'+(h.a?'进攻':'防守')+'</h3><p><b>'+skillName(c)+'</b>　'+(c.g?'先选来源，再选目标，复制点数。':'指定一颗骰子加一或减一，限 1–6 点。')+'剩余 '+h.uses+' 次。</p><p><b>'+ultimateName(c)+'</b>　'+(c.g?'最多两颗不同点数改为当前众数，并加 5 点。并列时取最先出现的点数。':'任选两颗不同骰子，分别指定点数。')+'需要 100 能量。</p><small>天赋　'+(c.g?'至少三颗同点时，每颗同点骰 +1':'顺子倍率 +0.4')+'</small>'+c.p.map((p,i)=>'<small>'+parts[i][p][0]+'　'+partEffect(i,p)+'</small>').join('')
}
function manual(){
pop('交锋手册',(D.draft?'<p>'+draftRules+'</p>':'')+scoringText()+explain(D.u)+(D.v.fixed||!R.practice&&familiarity(D.o)<100?'':'<hr>'+explain(D.v)))
}
function pips(v){
let dots=['','5','19','159','1379','13579','134679'][v]
return Array.from({length:9},(_,j)=>dots.includes(j+1)?'<i></i>':'<span></span>').join('')
}
function dice(h,opp){
let s=score(h),c=h.c
let remaining='重投 '+Math.max(0,2-h.rolls)+(c.extra?' +'+c.extra:'')
let state=D.result?'已结算':h.draft?'已选齐':opp?(h.finished?'定局':remaining):(h.stood?'已停手':remaining)
return '<div class="hand '+(opp?'rival':'')+'"><div class="who">'+c.name+' · '+(h.a?'攻':'守')+'<small>'+(D.started?s.name:'待投掷')+'　'+state+'</small></div><div class="dice">'+h.d.map((v,i)=>{
let content=D.started?pips(v)+(h.locks[i]?icon('lock-keyhole'):'')+(opp&&h.raw&&h.raw[i]!==v?'<span class="changed">'+h.raw[i]+'→'+v+'</span>':''):''
let cls='die '+(D.started&&!s.scoring[i]?'unused ':'')+(h.locks[i]?'locked':'')+(!opp&&(D.mode==='copy'&&D.source===i||['value','adjust'].includes(D.mode)&&D.pick===i)?' picked':'')
return opp?'<div class="'+cls+'">'+content+'</div>':btn(content,'selectDie('+i+')',cls,!D.started||!!D.result||h.stood&&!D.mode)
}).join('')+'</div><div class="points">'+(D.started?s.points+' × '+multiplier(s.coef)+'<small>成牌 '+s.base+'　属性 +'+s.attr+'　地形 +'+s.track+'</small>':'等待首投')+'</div>'+btn((D.started?s.total:'—')+'<small>明细</small>','scoreCard('+opp+')','sum gold',!D.started)+'</div>'
}
function paint(){
if(D.faces){drawFaces();return}
if(D.lab){drawActions();return}
let {u,v,started,mode,result}=D,m=u.c
let tip=D.tip
if(started&&!D.rolling&&!result&&D.voice!=='同步率突破极限！')D.voice=score(u).total>=D.need?'够了！现在就能赢。':u.c.g?'试试复刻高点数。':'差 '+(D.need-score(u).total)+' 分，看看能不能凑顺子。'
if(mode==='value')tip='选择目标点数　'+[1,2,3,4,5,6].map(x=>btn(x,'setVal('+x+')')).join('')
if(mode==='adjust')tip='调整点数　'+[-1,1].map(x=>{
let n=u.d[D.pick]+x,d=u.d.slice();d[D.pick]=n
let invalid=n<1||n>6
return btn((x===1?'+1':'−1')+(invalid?'':' → '+score({...u,d}).total+' 分'),'shift('+x+')','',invalid)
}).join('')
let waiting=!!D.free,canRoll=!u.stood&&!u.locks.every(Boolean)&&(u.rolls<2||m.extra>0)
let regular=btn(skillName(m)+' ×'+u.uses+'<small>'+(m.g?'复制一颗骰子的点数':'一颗骰子 ±1 点')+'</small>','skill()',mode&&!waiting?'selected':'',!started||!u.uses||waiting)
let special=btn('⚡ '+ultimateName(m)+' '+m.energy+'%<small>'+(m.g?'两颗改为众数，额外 +5':'指定两颗骰子的点数')+'</small>'+bar(m.energy),'ult()','ult',!started||m.energy<100||waiting)
let roll=D.draft?'':btn(!started?'开始投掷':u.rolls<2?'重投 '+(2-u.rolls)+'/2':'额外重投 ×'+m.extra,'rollBoth()','yellow',waiting||started&&!canRoll)
let confirm=btn('确认结算','settle()','yellow',waiting||!started)
let foe=v.c,info=modeName()+' · '+(D.attack?'进攻须超过':'防守可平分')
ui.innerHTML='<div class="tag">'+m.name+'　'+(D.attack?'进攻':'防守')+'　/　'+(D.voice||'准备同步！')+'</div><div class="tag other">'+foe.name+'　'+(D.attack?'防守':'进攻')+'<small>'+info+'</small></div>'+(result?'<div class="banner">'+D.outcome+'</div>':'')+'<div class="duel '+(mode?'target':'')+'">'+row('<h3>'+zones[D.z]+'　<b>'+rules[D.z]+'</b></h3>'+goal(),'<div>'+(R.practice?modeButton()+btn('换赛段 / 退出','practiceMenu()')+'　':'')+btn('双方技能与计分 ？','manual()')+'</div>')+targetRow()+dice(u,false)+'<div class="tip">'+tip+(mode&&!waiting?btn('取消','cancelSkill()'):'')+'</div><div class="skills">'+(result?(R.practice?btn('再投一局','practice(D.z,D.attack)','yellow')+btn('回到整备','garage()'):btn('回到赛道　❯','back()','yellow')):regular+special+roll+confirm)+'</div></div>'
if($('.ult'))$('.ult').style.setProperty('--e',m.energy+'%')
if(started)$('.duel').style.animation='none'
if(result&&!reduced())for(let el of document.querySelectorAll('.sum'))el.animate([{transform:'scale(1.7)',color:'white'},{transform:'scale(1)'}],450)
refresh()
}
function rollBoth(){
let {u,v,started}=D,moving=[Array(5).fill(false),u.locks.map(x=>!x)]
if(started)reroll(u)
D.started=true;D.mode='';D.rolling=true;D.voice='投掷中！';D.tip='骰子落定中…';paint()
toss(moving,()=>{
 D.rolling=false
 D.tip='亮色骰计分，点击锁定。每保留一次常规重投，基础蓄能 +5。'
 paint();flashDice(false,u.d.map((_,i)=>i).filter(i=>score(u).scoring[i]&&moving[1][i]))
})
}
function cancelSkill(){D.mode='';D.tip='点击骰子切换锁定。';paint()}
function skill(){
let h=D.u,best=score(h).total,hint=''
for(let i=0;i<5;i++){
let x=h.d[i]
for(let v of h.c.g?h.d:[x-1,x+1]){
if(v<1||v>6||x===v)continue
let d=h.d.slice();d[i]=v
let s=score({...h,d})
if(s.total>best){best=s.total;hint='　建议 '+(h.c.g?'复制 '+v+' 到 '+x:x+' → '+v)+'，可得'+s.name+' '+best+' 分'}
}
}
D.mode=h.c.g?'source':'delta';D.tip=(h.c.g?'先选要复制的点数。':'选择要微调的骰子。')+hint;paint()
}
function selectDie(i){
fx('lock')
let h=D.u
if(!D.mode){
 h.locks[i]=!h.locks[i];paint()
 if(!reduced())document.querySelectorAll('button.die')[i].animate([{transform:'translateY(-11%)'},{transform:'scale(.89)'},{transform:'scale(1)'}],215)
 return
}
else if(D.mode==='source'){D.source=i;D.mode='copy';D.tip='将 '+h.d[i]+' 点复制到另一颗骰子，点选目标。'}
else if(D.mode==='copy'){if(h.d[i]===h.d[D.source]){D.tip="请选择不同点数的目标骰。";paint();return};let old=score(h).total;h.d[i]=h.d[D.source];h.uses--;cancelSkill();flashDice(false,[i]);flareSkill(old);return}
else if(D.free){if(D.used.includes(i))return;D.pick=i;D.mode='value'}
else {D.pick=i;D.mode='adjust'}
paint()
}
function shift(n){let old=score(D.u).total;D.u.d[D.pick]+=n;D.u.uses--;cancelSkill();flashDice(false,[D.pick]);flareSkill(old)}
function setVal(n){let old=score(D.u).total;D.u.d[D.pick]=n;D.used.push(D.pick);D.free--;D.mode=D.free?'free':'';D.tip=D.free?'请选择另一颗骰子。':'零时超越完成！';paint();flashDice(false,[D.pick]);flareSkill(old)}
function ult(){
let old=score(D.u).total,previous=D.u.d.slice();fx('ult');ultimate(D.u);D.mode='';D.voice='大招已释放！';D.tip='赤焰临界！同点复写，点数 +5。'
if(!R.me.g){D.free=2;D.used=[];D.mode='free';D.tip='零时超越！任选两颗骰子，逐颗指定点数。'}
paint();if(R.me.g)flashDice(false,previous.map((v,i)=>i).filter(i=>previous[i]!==D.u.d[i]));cv.className='zoom';setTimeout(()=>cv.className='',550);if(R.me.g)flareSkill(old)
}
function settle(){
let {u,v}=D
if(!v.finished||D.result)return
D.result=resolve(u,v);D.stamp=performance.now()
fx(D.result.win?'win':'loss');D.outcome=D.result.win?(u.a?'超车成功':'守线成功'):(u.a?'超车失败':'防线突破')
D.voice=D.result.win?'漂亮！我们做到了！':'别急，我们还能追回来。'
D.tip=D.faces?D.outcome:'比分 '+D.result.us.total+' ∶ '+D.result.vs.total+(D.result.us.total===D.result.vs.total?'　平分守方胜':'')+'　目标间距 '+D.result.gap.toFixed(1)+' m　能量 '+u.c.energy+'%'+(u.c.chain>1?'　连续缠斗减速':'')
R.logs.push(zones[D.z]+' · '+v.c.name+'　'+D.outcome+(D.faces?'　'+D.faces.total+' / 目标 '+D.need:'　'+D.result.us.total+' / '+D.result.vs.total))
sortCars();paint();replay()
}
function back(){
R.next=R.time+(D.draft?27:21);cv.className=reduced()?'':'returning';setTimeout(()=>cv.className='',460)
let voice=D.voice
resume(voice)

}
function finish(){
phase='finish';let pos=R.order.indexOf(R.me)+1
for(let o of R.cars)if(!o.me)intel[o.name]=Math.min(100,familiarity(o)+12)
localStorage.gridIntel=JSON.stringify(intel)
let display=()=>pop('冲线　P'+pos+' / 8','<p>'+R.me.name+'　'+(pos===1?'冠军！一起把奖杯带回去吧。':'下一场，我们换条路线试试？')+'</p>'+row('赛道用时 '+R.time.toFixed(1)+' s','交锋 '+R.duels+' 次')+'<hr>'+R.logs.map(x=>'<p>'+x+'</p>').join('')+'<small>比赛种子 '+seed+'　对手情报已保存</small>'+btn('同种子复赛','start(true)','yellow')+btn('新一场','start()')+btn('回到整备','garage()'),false)
if(reduced()||phase!=='finish'){display();return}
let race=R;ui.innerHTML='';podium(pos);setTimeout(()=>{if(R===race&&phase==='finish')display()},2750)
}
let nextHud=0
function loop(now){
let dt=Math.min(.1,(now-last)/1000);last=now
if(phase==='race'&&!modal.open){
carry+=dt*R.rate*pace
while(carry>=1/60&&phase==='race'){carry-=1/60;tick(1/60)}
if(phase==='race'&&now>nextHud){update();nextHud=now+95}
}
if(R){
if(phase==='replay'||phase==='fight')movie(now/1000,true)
else drawMap(now/1000)
}
requestAnimationFrame(loop)
}
document.onkeydown=e=>{
if(phase==='replay'&&e.key==='Escape'){endReplay();return}
if(phase==='fight'&&R.practice&&!modal.open&&e.key==='Escape'&&!$('.duel').inert){practiceMenu();return}
if(phase!=='race'||modal.open)return
if(e.code==='Space'){e.preventDefault();pause()}
if(['1','2'].includes(e.key))camera(+e.key-1)
}
garage();requestAnimationFrame(loop)



