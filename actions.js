// Separate experiment. Route actions, rather than poker categories, determine the score.
const actionSets=[
 [['尾流','wind'],['增压','zap'],['抽头','move-up-right'],['变线','shuffle'],['冲刺','chevrons-up'],['封线','shield']],
 [['晚刹','disc-3'],['切弯','corner-up-right'],['出弯','chevrons-up'],['外绕','rotate-cw'],['回切','shuffle'],['守线','shield']]
]
const lines=[
 [['压住内线',[1,3,5],[4,5]],['封堵外侧',[2,4,5],[1,3]]],
 [['贴内线强攻',[6,2,5],[4,6]],['外侧加速',[4,6,5],[2,5]]],
 [['封死弯心',[4,5,3],[1,4]],['走外线保速',[1,2,3],[5,2]]],
 [['晚刹抢内线',[6,2,3],[4,5]],['外线绕行',[4,6,3],[1,6]]]
]
function actionStart(){
 let d=D,turn=![0,4].includes(d.z),side=rng()<.5?0:1
 let [intent,long,short]=lines[turn*2+Number(!d.attack)][side]
 d.lab={turn,side,intent,long,short,defs:actionSets[+turn],values:d.u.d.slice(),held:[],selected:[0,1,2,3,4],blast:0,picking:false,spent:false}
 d.v.finished=true
 let total=71+terrain(d.o,d.z)*2+Math.floor(rng()*7)+Math.floor(d.o.energy/30)
 d.v.fixed={name:intent,total};d.need=total+Number(d.attack)
 d.mode='';d.started=true;d.tip='点骰子锁定，再重投其余骰子。路线按图标自动组合。';drawActions()
}
function actionScore(d=D){
 let l=d.lab,h=d.u,c=h.c,vals=l.selected.map(i=>l.values[i])
 let has=route=>route.every(x=>vals.includes(x))
 let route=has(l.long)?l.long:has(l.short)?l.short:[]
 let data=vals.map(n=>{
 let hit=vals.filter(x=>x===n).length
 let engine=[n===6?3:0,h.a&&n===5?4:0,h.rolls][c.p[0]]
 let tire=[l.turn&&n===2?4:0,!h.a&&n===6?4:0,hit>=2?1:0][c.p[1]]
 let aero=c.p[2]===2&&c.tail&&n===1?4:0
 return {n,points:3+n,gear:engine+tire+aero}
 })
 let sum=k=>data.reduce((s,x)=>s+x[k],0),attrs=terrain(c,d.z),bonus=route.length===3?42:route.length===2?30:0
 let burst=data.reduce((s,x)=>s+(x.n===l.blast?x.points+x.gear:0),0)
 return {base:sum('points'),gear:sum('gear'),attrs,burst,route,bonus,total:sum('points')+sum('gear')+attrs+bonus+burst}
}
function actionHelp(){
 let l=D.lab,c=D.u.c,s=actionScore()
 pop('走线试验 · '+(D.attack?'进攻':'防守'),'<p>先读对手走线，集齐一条反制路线。无需按顺序投出，两条同时完成只取长路线。每颗入选骰得 3 + 强度点。</p>'+row('五骰动作 / 赛段属性',s.base+' / +'+s.attrs)+row('配件 / 路线 / 引爆','+'+s.gear+' / +'+s.bonus+' / +'+s.burst)+'<hr>'+c.p.map((x,i)=>'<p>'+parts[i][x][0]+'　'+partEffect(i,x)+'</p>').join('')+'<small>本模式独立于数字牌型。招牌技每次交锋一次，发动后停止重投。满能量可额外指定一颗骰面的动作，需在招牌技前使用。</small>')
}
function drawActions(){
 let d=D,l=d.lab,s=actionScore(),m=d.u.c
 let face=n=>l.defs[n-1][0]
 function route(r,b){
 let need=r.filter(n=>!l.selected.some(i=>l.values[i]===n))
 return '<div class="route '+(!need.length?'complete':'')+'">'+r.map(n=>'<span class="'+(need.includes(n)?'':'lit')+'">'+face(n)+'</span>').join(' › ')+' <b>+'+b+'</b></div>'
 }
 let disabled=l.spent||l.picking||d.result||l.choosing,ready=l.selected.length===5
 let caption=d.result?d.outcome:l.picking?'请选择要引爆的一种动作':l.choosing?'从七颗骰子中选出五颗':s.route.length?s.route.map(face).join(' → '):'尚未破招'
 let tools=R.practice?modeButton()+btn('换赛段 / 退出','practiceMenu()'):''
 let tip=l.transform===-1?D.tip:l.transform!==undefined?l.defs.map(([n],i)=>btn(n,'transformAction('+i+')')).join(''):d.tip
 let actions=btn(m.g?'引爆同点':'七选五','signature()','',disabled||l.transform!==undefined)+btn('⚡ 改写 '+m.energy+'%'+bar(m.energy),'rewriteAction()','ult',disabled||m.energy<100)+btn('重投 '+(2+m.extra-d.u.rolls),'actionRoll()','',disabled||l.held.length===5||d.u.rolls>=2&&!m.extra)+btn('执行路线','executeAction()','yellow',!ready||l.picking||l.choosing||l.transform!==undefined)
 if(l.choosing)actions=btn('已选 '+l.selected.length+' / 5　确认','commitFive()','yellow',!ready)
 if(l.picking||l.transform!==undefined)actions=btn('取消','cancelAction()')
 if(d.result)actions=R.practice?btn('再来一局','practice(D.z,D.attack)','yellow')+btn('回到整备','garage()'):btn('回到赛道　❯','back()','yellow')
 ui.innerHTML='<div class="tag">'+m.name+'　'+caption+'</div><div class="tag other">'+d.o.name+'　'+l.intent+'</div><div class="duel lab">'+row('<h3>'+zones[d.z]+'　'+(d.attack?'超车':'守线')+' ≥ '+d.need+'</h3>','<div>'+tools+btn('规则与配件','actionHelp()')+'</div>')+'<div class="read">'+route(l.long,42)+route(l.short,30)+'<div class="labScore"><strong>'+s.total+'</strong>　'+(s.total>=d.need?'已达标':'差 '+(d.need-s.total))+'</div></div><div class="moves">'+l.values.map((n,i)=>btn('<i>'+n+'</i>'+icon(l.defs[n-1][1])+'<span>'+face(n)+'</span>'+(l.held.includes(i)?'<b>◆</b>':''),'actionClick('+i+')','move '+(l.held.includes(i)||l.choosing&&l.selected.includes(i)?'held ':'')+(!l.selected.includes(i)?'dim ':'')+(n===l.blast?'ignited':''),!!d.result||l.spent&&!l.choosing)).join('')+'</div>'+row('<small>动作 '+s.base+'　属性 +'+s.attrs+'　配件 +'+s.gear+'　路线 '+(s.bonus>0?'+':'')+s.bonus+'　引爆 +'+s.burst+'</small>','<b>'+caption+'</b>')+'<div class="tip">'+tip+'</div><div class="skills">'+actions+'</div></div>'
 refresh()
}
function actionClick(i){
 let l=D.lab
 fx('lock')
 if(l.choosing){
 if(l.selected.includes(i))l.selected=l.selected.filter(j=>j!==i)
 else if(l.selected.length<5)l.selected.push(i)
 }else if(l.picking){
 let old=actionScore().total;l.blast=l.values[i];l.spent=true;l.picking=false
 let hits=l.values.filter(n=>n===l.blast).length
 D.tip='引爆 '+hits+' 颗同点骰，配件再次生效！';drawActions();impact(old,actionScore().total,'共振 ×'+hits);return
 }else if(l.transform!==undefined)l.transform=i
 else l.held=l.held.includes(i)?l.held.filter(j=>j!==i):[...l.held,i]
 drawActions()
}
function signature(){
 let l=D.lab;l.held=[]
 if(D.u.c.g){l.picking=true;D.tip='点击任一动作，所有同点骰及其配件再计一次。'}
 else {l.before=actionScore().total;l.values.push(die(),die());l.selected=[];l.choosing=true;D.tip='选满五颗，点击已选骰可取消。'}
 drawActions();fx('dice')
}
function cancelAction(){D.lab.picking=false;delete D.lab.transform;D.tip='点击骰子锁定。';drawActions()}
function commitFive(){
 let l=D.lab;if(l.selected.length!==5)return
 l.choosing=false;l.spent=true;D.tip='五颗动作骰已锁定。';drawActions();impact(l.before,actionScore().total,'七选五')
}
function actionRoll(){
 let l=D.lab,h=D.u;if(h.rolls>=2)h.c.extra--
 h.rolls++;l.values=l.values.map((x,i)=>l.held.includes(i)?x:die());drawActions();fx('dice')
 if(!reduced())document.querySelectorAll('.move:not(.held)').forEach((x,i)=>x.animate([{transform:'translateY(-4cqw) rotate(-150deg)'},{transform:'translateY(.4cqw)'},{transform:'none'}],380+33*i))
}
function rewriteAction(){D.lab.transform=-1;D.tip='点击想改写的骰子。';drawActions()}
function transformAction(n){
 let l=D.lab;if(l.transform<0)return
 let old=actionScore().total;l.values[l.transform]=n+1;D.u.c.energy=0;cancelAction();impact(old,actionScore().total,'极限改写')
}
function executeAction(){
 let s=actionScore();D.u.fixed=s;D.route=s.route;D.u.d=D.lab.selected.map(i=>D.lab.values[i]);settle()
}
function labGuide(){
 let stats=attributes(settings.g,settings.p)
 pop('走线试验','<p>看对手的走线，锁定能组成反制路线的动作，再重投其他骰子。短路线 +30，长路线 +42，两条都齐时只算长路线。每颗选中骰贡献 3 + 强度，再加属性与配件。</p><p>白夜多投两颗，亲手七选五。赤羽点选一颗，所有同点骰及其配件重复结算。招牌技每次交锋一次，发动后停止重投。</p><p>改写消耗 100 能量，在招牌技前指定一颗骰子的动作。</p>'+stats.map((n,i)=>[4,6].includes(i)?'':row(statNames[i],'<b>'+n+'</b>')).join(''))
}
