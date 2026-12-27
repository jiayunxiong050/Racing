const $=x=>document.querySelector(x),d=$('dialog'),icon=x=>'<i data-lucide="'+x+'"></i>',btn=(t,f,c='',off=false)=>'<button class="'+c+'" onclick="'+f+'" '+(off?'disabled':'')+'>'+t+'</button>',row=(t,s,a='')=>'<div class="row"><div>'+t+'<small>'+s+'</small></div>'+a+'</div>',cash=n=>n.toLocaleString('en-US')
const fresh=()=>({week:1,money:12500,mat:6,fame:0,part:0,owned:[0,1],bond:[1,1,1],team:0,skill:0,lv:[0,0],lab:0,won:[],story:0,bid:0})
let s=JSON.parse(localStorage.apex1||'null')||fresh(),r=null
const menus=['车队管理','配件研发','技能训练','羁绊故事','拍卖中心','场馆建设'],teams=['白夜','赤羽','林岚 × 蓝调'],events=['海湾环线','山脊短道','港湾大奖赛'],parts=[['流星涡轮',5,0,1,0],['矢量尾翼',0,5,0,1],['破风套件',8,3,2,0],['磁轨底盘',3,8,0,2],['脉冲引擎',9,4,1,1]]
const stage=()=>[0,1,2].find(i=>!s.won.includes(i))??2
function home(){
localStorage.apex1=JSON.stringify(s)
$('header').innerHTML='<div class="logo">极限共鸣<small>APEX SYNC</small></div>'+['calendar-days','coins','boxes','trophy'].map((x,i)=>'<span title="'+['赛周','资金','素材','声望'][i]+'">'+icon(x)+[s.week+' / 8',cash(s.money),s.mat,s.fame][i]+'</span>').join('')+btn(icon('settings'),'settings()')
$('nav').innerHTML=menus.map((m,i)=>btn(icon(['users','wrench','target','heart','gavel','warehouse'][i])+m,'panel('+i+')')).join('')
$('article').innerHTML='<b>NO. 0'+(s.team+1)+'　 /　'+(s.team===2?'固定搭档':'出战机娘')+'</b><h1>'+teams[s.team]+'<small>'+['BYAKUYA','AKABA','BLUE'][s.team]+'</small></h1>'+icon('heart')+'羁绊 Lv.'+s.bond[s.team]+'　 │　 '+parts[s.part][0]
$('aside').innerHTML='<b>'+icon('flag-triangle-right')+'地方联赛　/　'+(s.won.includes(2)?'已夺冠':stage()===2?'决赛':'第 0'+(stage()+1)+' 站')+'</b><h2>'+events[stage()]+'</h2><small>晴朗　 ·　 3 圈　 ·　 '+[4.28,3.16,5.12][stage()]+' km</small><svg class="map" viewBox="0 0 160 100"><path d="M12 67L43 22Q50 12 63 16L137 30Q154 34 143 48L117 81Q109 91 99 77L83 55Q78 48 68 56L26 81Q2 92 12 67Z" fill="none" stroke="#eee" stroke-width="5"/><circle cx="44" cy="23" r="7" fill="#ff7121"/></svg>'+btn('赛事准备　'+icon('chevrons-right'),'prep(stage())','cta')
lucide.createIcons()
}
function show(title,html,lock=false){
d.innerHTML='<div class="row"><h2>'+title+'</h2>'+btn(lock?'退赛':'✕',lock?'quit()':'d.close()')+'</div>'+html
if(!d.open)d.showModal()
d.scrollTop=0;lucide.createIcons()
}
d.oncancel=e=>{if(r)e.preventDefault()}
function settings(){show('车队档案','<p>本机自动保存。八周内赢下任一分站即可挑战港湾大奖赛。试车和分站不耗周，分站首次夺冠奖励 4,000 资金、3 素材和 20 声望。决赛失利或退赛消耗一周。</p><p>训练、建设、研发和羁绊事件各用一周。第八周留给决赛。超期后保留成长，重新开始八周备战。</p>'+btn('重置存档','resetGame()'))}
function resetGame(){if(confirm('清除本机车队进度？')){s=fresh();home();d.close()}}
function pay(n,m=0){if(s.week>=8||s.money<n||s.mat<m)return false;s.money-=n;s.mat-=m;s.week++;s.bid=0;return true}
function panel(i){
let html='',t=s.team,l=s.bond[t],cost=3000-s.lab*800
const act=(text,f,n,m=0,stop=false)=>btn(text,f,'',stop||s.week>=8||s.money<n||s.mat<m)
if(i===0)html=teams.map((a,j)=>row(a,['你驾驶 · 进攻 +1','你驾驶 · 防守 +1','绑定参赛 · 弯道 +5，攻防各 +1'][j],btn(t===j?'出战中':j===2&&!s.fame?'首胜招募':'选择','s.team='+j+';home();panel(0)','',t===j||j===2&&!s.fame))).join('')+'<p>车库立绘为白夜。配件全队共用，主角技能仅本人有效。</p>'
if(i===1)html='<p>研发耗时一周，已拥有的配件可免费切换。</p>'+parts.map(([a,v,c,p,g],j)=>row(a,'直线 +'+v+'　弯道 +'+c+'　攻 +'+p+'　守 +'+g,s.owned.includes(j)?btn(s.part===j?'已装备':'装备','s.part='+j+';home();panel(1)','',s.part===j):j===4?'拍卖限定':act(cost+' / 3 素材','develop('+j+')',cost,3))).join('')
if(i===2)html='<p>主角可自由切换已训练的路线，每次训练花费 2,000 和一周。</p>'+['切线突袭','封锁内线'].map((a,j)=>row(a+' Lv.'+s.lv[j],['进攻','防守'][j]+' +'+s.lv[j],btn(s.skill===j?'启用中':'启用','s.skill='+j+';home();panel(2)','',j===s.skill)+act('训练','train('+j+')',2000,0,s.lv[j]>=3))).join('')
if(i===3)html=row(teams[t]+'　羁绊 Lv.'+l,'每级额外蓄力 3，三级起攻防 +1')+'<p>'+[['“你真的会把最后一个弯交给我？”','“那就等我说，现在。”'],['“我听得见身后的引擎。”','“不用回头，我会守住。”'],['“两个人的节奏，你也想试试？”','“跟紧了，我们只示范一次。”']][t][l===1?0:1]+'</p>'+(l<4?act('一起试跑 · 1,000 / 一周','bond()',1000):'默契已满')
if(i===4)html=row('脉冲引擎','直线 +9　弯道 +4　攻防 +1')+'<p>每周一次密封竞价。对手报价 3,000 至 6,000，平价流拍。仅成交时付款。</p>'+[3500,5000,6100].map(n=>btn('报价 '+n,'bid('+n+')','',s.money<n||s.bid||s.owned.includes(4))).join(' ')+(s.bid?'<p>对方出价 '+s.bid+(s.owned.includes(4)?'，你已拍得。':'，本周流拍。')+'</p>':'')
if(i===5)html=row('研发车间 Lv.'+s.lab,'每级降低研发费用 800',act('扩建 · 1,200 / 一周','build()',1200,0,s.lab>=2))
show(menus[i],html)
}
function develop(j){if(pay(3000-s.lab*800,3)){s.owned.push(j);s.part=j;home();panel(1)}}
function train(j){if(pay(2000)){s.lv[j]++;s.skill=j;home();panel(2)}}
function bond(){if(pay(1000)){s.bond[s.team]++;home();panel(3)}}
function build(){if(pay(1200)){s.lab++;home();panel(5)}}
function bid(n){s.bid=3000+Math.floor(Math.random()*3001);if(n>s.bid){s.money-=n;s.owned.push(4);s.part=4}home();panel(4)}
let tactic=0
function stats(){
let t=s.team,[,v,c,a,g]=parts[s.part],b=+(s.bond[t]>=3)
return [80+v,80+c+(t===2?5:0),a+b+(t!==1?1:0)+(t!==2&&!s.skill?s.lv[0]:0),g+b+(t!==0?1:0)+(t!==2&&s.skill?s.lv[1]:0)]
}
function prep(j){
let [v,c,a,g]=stats()
show('赛事准备',events.map((x,k)=>btn(x+(s.won.includes(k)?' ✓':''),'prep('+k+')',k===j?'cta':'',k===2&&!s.fame)).join(' ')+row(teams[s.team]+' · '+parts[s.part][0],'直线 '+v+'　弯道 '+c+'　进攻 +'+a+'　防守 +'+g,btn('调校','panel(1)'))+'<p>'+['长直道为主，适合极速突围。','连续弯道，考验底盘抓地。','决赛 · 霜刃接触时必定交锋。失利或退赛耗一周。'][j]+(s.won.includes(j)?' 已夺冠，仅供试车。':j===2?' 首冠奖励 10,000。':' 首冠奖励 4,000，任一首胜解锁决赛。')+'</p>'+['抢跑压制','尾流蓄势'].map((x,k)=>btn((tactic===k?'✓ ':'')+x,'tactic='+k+';prep('+j+')')).join(' ')+'<small>'+(tactic?'末位起步，初始能量 55，跟车提速。':'前排起步，初始能量 0。')+'</small>'+btn('出发  》','start('+j+')','cta'))
}
function start(j){
if(j===2&&!s.story){show('决赛前夜','<p>霜刃把一份湿地测试数据推到你面前。“明天最后一圈会下雨。你想拿什么交换？”</p>'+btn('共享遥测 · 雨弯 +4','s.story=1;home();start(2)')+btn('保密 · 接受赞助 2,000','s.story=2;s.money+=2000;home();start(2)'));return}
r={j,n:0,e:tactic?55:0,cars:['霜刃','飞隼','流萤','北辰'].map((name,k)=>({name,x:12-k*4,v:[84,82,80,74][k]+[0,0,3][j],mod:[2,1,0,0][k]+(j===2?1:0)})),me:{name:teams[s.team],x:tactic?-2:10},log:'起跑灯熄灭！'}
r.order=[...r.cars,r.me].sort((a,b)=>b.x-a.x);step()
}
