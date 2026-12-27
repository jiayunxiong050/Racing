const fleet=new Image();fleet.src='art/fleet.png'
function model(c){
 if(c.me||!fleet.naturalWidth)return -1
 return [0,1,-1,0,-1,-1,1,1][c.i]
}
function livery(c){
 let i=model(c)
 return c.me?'none':'hue-rotate('+(paints[c.i]-(i===0?185:i===1?48:0))+'deg)'
}
function fleetView(c,view,x,y,w){
 let i=model(c),box=[[[21,267,740,283],[805,267,702,288]],[[157,562,499,228],[934,562,421,232]],[[162,804,487,216],[935,801,431,218]]][view][i]
 let h=view===0?w*.43:w*box[3]/box[2]
 C.save();C.filter=livery(c);C.drawImage(fleet,...box,x-w/2,y-h/2,w,h);C.restore()
}
function fleetSide(c,x,y,s,t){
 let b=model(c),sx=b?792:0,boost=(D?.result&&D.result.win===c.me)||c.boostEnd>R.time
 C.save();C.translate(x,y);C.scale(s*.275,s*.275);C.translate(-377,-237)
 rect(50,220,660,29,'#0b12299a')
 if(boost||c.v>65){
 poly('#ff8533',54,195,-61-Math.sin(53*t)*31,216,62,223)
 poly('#fff28f',47,202,-25,216,45,220)
 }
 C.filter=livery(c);C.drawImage(fleet,sx,0,744+(b?0:24),255,0,0,744+(b?0:24),255)
 C.filter='none'
 for(let [a,d,r] of b?[[186,189,47],[570,189,48]]:[[176,180,54],[617,182,55]]){
 C.save();C.translate(a,d);C.rotate(t*(c.v*.43+2));C.beginPath();C.arc(0,0,r,0,7);C.clip()
 C.drawImage(fleet,sx+a-r,d-r,r*2,r*2,-r,-r,r*2,r*2);C.restore()
 }
 if(c.braking)rect(42,139,32,9,'#ff6a1c')
 C.restore()
}
function motion(c,dt){
 let forward=Math.max(.001,(c.x-c.prevX)*len/L),side=(c.lane-c.prevLane)*8
 let heading=clamp(Math.atan2(side,forward),-.36,.36)
 c.steer=(c.steer||0)+(heading-(c.steer||0))*(1-Math.exp(-dt*17))
 let k=Math.sin(angle(c.x+18)-angle(c.x-22)),drift=Math.sign(k)*clamp((Math.abs(k)-.16)*.63,0,.25)*clamp(c.v/40,0,1)
 c.yaw=(c.yaw||0)+(drift-(c.yaw||0))*Math.min(1,dt*9)
 if(c.finish||c.v<8)return
 if(Math.abs(c.yaw)>.074||c.braking||c.boostEnd>R.time){
 let p=pose(c),marks=c.trail??=[]
 marks.push({x:p.x,y:p.y,a:angle(c.x)+c.yaw+c.steer,t:R.time,boost:c.boostEnd>R.time,smoke:Math.abs(c.yaw)>.074})
 if(marks.length>64)marks.shift()
 }
}
function skidLayer(){
 for(let c of R.cars){
 let prev
 for(let m of c.trail||[]){
 let t=R.time-m.t
 if(t>1.6)continue
 let a=Math.cos(m.a),b=Math.sin(m.a)
 C.save();C.translate(m.x,m.y);C.rotate(m.a)
 if(prev&&m.t-prev.t<.08&&(m.smoke||!m.boost)){
 C.fillStyle='rgba(12,16,25,'+(.62*(1-t/1.6))+')'
 for(let y of [-3.3,2.5])C.fillRect(-9,y,3,.9)
 }
 if(t<.5&&m.smoke){
 C.globalAlpha=(.5-t)*.52
 for(let k of [-1,1])rect(-10-t*8,k*(3+t*10+Math.sin(m.t*33)),3+t*10,2+t*10,'#e1e5ec')
 }
 if(m.boost&&t<.34){
 C.globalAlpha=1-t/.34;rect(-10,-1,5,1.5,'#ff9414');rect(-10,0,4,.6,'#ffffbc')
 }
 C.restore();prev=m
 }
 }
}
function foreground(t){
 if(bay.naturalWidth){
 C.save()
 for(let k=0;k<96;k++){
 let x=9+k*71%120,y=(k*113)%540
 if(x>33&&y>125&&y<301)continue
 C.globalAlpha=.25+.25*Math.sin(k+t*2.8);rect(x,y,1+k%5,1,'white')
 }
 C.restore();return
 }
 C.save()
 for(let i=0;i<8;i++){
 let x=116+i*109+Math.sin(t*.3)*7,y=488+Math.sin(i*21)*16
 for(let j=0;j<3;j++)rect(x+j*3,y+j*2,9,1,'#bcecff')
 }
 for(let x=395;x<=645;x+=49){
 rect(x,454,1,13,'#dfdfcf')
 let y=454+Math.sin(t*5+x)*.85
 poly(x%2?'#f13b25':'#e9f2ff',x,y,x+7,y-1,x+12,y+Math.cos(t*6),x+11,y+5,x,y+5)
 }
 C.restore()
}
function impact(before,after,name){
 let delta=after-before
 let el=$('.labScore')||$('.hand:not(.rival) .sum')
 if(!el)return
 let x=el.getBoundingClientRect(),box=frame.getBoundingClientRect()
 let dx=960*(x.x+x.width*.5-box.x)/box.width,dy=540*(x.y+x.height*.5-box.y)/box.height
 let event=document.createElement('div')
 event.className='charge'
 let text=before<D.need&&after>=D.need?'逆转！':name
 event.innerHTML='<canvas width="960" height="540"></canvas><div>'+text+'　'+before+' → '+after+'　<b>'+(delta>=0?'+':'')+delta+'</b></div>'
 ui.append(event)
 fx(delta>0?'ult':'lock')
 let start=performance.now(),c=event.firstChild.getContext('2d')
 if(reduced()){setTimeout(()=>event.remove(),800);return}
 el.animate([{transform:'scale(1)'},{transform:'scale(1.4)',color:'#fff',textShadow:'0 0 15px gold'},{transform:'scale(1)'}],580)
 function burn(now){
 if(!event.isConnected)return
 let p=(now-start)/1050
 if(p>=1){event.remove();return}
 c.clearRect(0,0,960,540)
 if(p<.38){
 c.beginPath();c.moveTo(dx-125,0)
 for(let j=1;j<=16;j++)c.lineTo(dx-(16-j)*8+(j===16?0:Math.sin(j*44+Math.floor(p*21))*24),dy*j/16)
 c.strokeStyle='#278bf2';c.lineWidth=10;c.stroke();c.strokeStyle='#fff';c.lineWidth=3;c.stroke()
 }
 c.globalAlpha=1-p
 for(let i=0;i<55;i++){
 let a=i*4.19,r=25+p*(50+i%6*22)
 c.fillStyle=['#ff4d12','#ffdc26','#fff5be'][i%3]
 c.fillRect(Math.round(dx+Math.cos(a)*r),Math.round(dy+Math.sin(a)*r-100*p*p),5,3)
 }
 for(let i=0;i<24;i++){
 let h=12+Math.sin(i*7+p*43)*10
 c.fillStyle=i%2?'#ff6423':'#ffcb22'
 c.fillRect(dx-60+i*5,dy+27-h,5,h)
 }
 requestAnimationFrame(burn)
 }
 requestAnimationFrame(burn)
}
function flareSkill(old){impact(old,score(D.u).total,'技能触发')}
function podium(pos){
 let root=document.createElement('div')
 root.className='podium'
 root.innerHTML='<div class="flagline"></div><div class="winner">'+(pos===1?'冠军！':'冲线　P'+pos)+'</div><p>'+R.me.name+'　/　海湾环线</p><div class="flagline"></div>'
 let canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;root.prepend(canvas);ui.append(root)
 let c=canvas.getContext('2d'),start=performance.now()
 function show(now){
 if(!root.isConnected)return
 let p=(now-start)/2700
 if(p>1){root.remove();return}
 c.clearRect(0,0,960,540)
 if(pos===1)for(let i=0;i<220;i++){
 c.fillStyle=['#ffce34','#fb7031','#fff','#53ceff'][i%4]
 c.fillRect((i*119+Math.sin(i*5+p*13)*49)%970,(i*47+p*(760+i%6*50))%820-200,6,3)
 }
 let old=C;C=c;side(R.me,Math.min(490,-260+p*2200),408,2.56,now/1000,false);C=old
 requestAnimationFrame(show)
 }
 requestAnimationFrame(show)
}
