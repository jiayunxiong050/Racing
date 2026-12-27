function perspective(x,kind,q,t,field=R.cars){
 let m=R.me,reverse=kind===3,onboard=kind===1,sign=reverse?-1:1
 let cam=x-sign*(onboard?-5:reverse?93-65*q:32),a=angle(cam),base=pt(cam),horizonHeight=184
 let offset=onboard?m.lane*7:reverse?14:0
 function project(d){
 let p=pt(cam+d*sign),dx=p.x-base.x,dy=p.y-base.y
 let lateral=(-Math.sin(a)*dx+Math.cos(a)*dy)*sign
 let scale=510/(d+8)
 return {x:480+clamp(lateral,-d*.37,d*.37)*scale-offset*scale*sign,y:horizonHeight+(onboard?6:18)*scale,w:scale*18,scale}
 }
 horizon(x,horizonHeight)
 rect(0,horizonHeight,960,360,'#679448')
 for(let i=0;i<57;i++){
 let h=1+i*i*.11,yy=horizonHeight+h
 rect(0,yy,960,1+h*.08,i%2?'#688f3b':'#749e40')
 for(let k=0;k<16;k++)rect((i*59+k*197)%960,yy,h*.09+1,1+h*.012,k%2?'#91ad54':'#466a39')
 }
 roadProps(project,cam,sign)
 let prev=project(390)
 for(let d=388;d>=0;d-=2){
 let p=project(d),s=cam+d*sign
 function band(left,right,color){
 poly(color,prev.x+prev.w*left,prev.y-.6,prev.x+prev.w*right,prev.y-.6,p.x+p.w*right,p.y+.8,p.x+p.w*left,p.y+.8)
 }
 band(-1.19,1.19,Math.floor(s/6)%2?'#e44732':'#fff5d9')
 band(-1.02,1.02,'#f7f5df');band(-.99,.99,Math.floor(s/10)%2?'#42485b':'#454b5e')
 if(coast.naturalWidth){
 C.save()
 C.beginPath();C.moveTo(prev.x-prev.w,prev.y-1);C.lineTo(prev.x+prev.w,prev.y-1);C.lineTo(p.x+p.w,p.y+1);C.lineTo(p.x-p.w,p.y+1);C.clip()
 C.globalAlpha=.53
 C.drawImage(coast,841,475+Math.floor(mod(s)*4)%415,818,9,p.x-p.w*1.15,prev.y-1,p.w*2.3,p.y-prev.y+2)
 C.restore()
 }
 for(let n of [-.63,-.41,.41,.63])band(n,n+.06,'#363b4d')
 if(Math.floor(s/11)%2)band(-.016,.016,'#d5dbe1')
 for(let side of [-1,1]){
 let l=side*1.35
 let ax=prev.x+prev.w*l,bx=p.x+p.w*l
 poly(Math.floor(s/12)%2?'#e7e8e6':'#bb342e',ax,prev.y+1,bx,p.y+1,bx,p.y-p.w*.32,ax,prev.y-prev.w*.32)
 for(let level of [.07,.16,.25]){
 poly('#858796aa',ax,prev.y-prev.w*level,bx,p.y-p.w*level,bx,p.y-p.w*(level+.012),ax,prev.y-prev.w*(level+.012))
 }
 for(let level of [.41,.49,.57]){
 poly('#353f4f66',ax,prev.y-prev.w*level,bx,p.y-p.w*level,bx,p.y-p.w*(level+.007),ax,prev.y-prev.w*(level+.007))
 }
 poly('#2b3648',ax,prev.y-prev.w*.32,bx,p.y-p.w*.32,bx,p.y-p.w*.35,ax,prev.y-prev.w*.35)
 poly('#d5dce3',ax,prev.y-prev.w*.65,bx,p.y-p.w*.65,bx,p.y-p.w*.66,ax,prev.y-prev.w*.66)
 if(Math.floor(s/24)!==Math.floor((s+sign*2)/24)){
 rect(bx,p.y-p.w*.66,p.scale*.48,p.w*.39,'#182944')
 if(zone(s)===2||zone(s)===3)tree(bx+side*p.w*.19,p.y-p.w*.2,p.scale*.56)
 }
 }
 prev=p
 }
 let visible=field.map(c=>({c,d:(c.x-cam)*sign})).filter(({c,d})=>!c.finish&&d>4&&d<360).sort((a,b)=>b.d-a.d)
 for(let {c,d} of visible){
 let p=project(d),w=p.scale*10.8,X=p.x+c.lane*p.scale*8*sign
 rect(X-w*.53,p.y-w*.065,w*1.06,w*.09,'#0e142788')
 if(atlas.naturalWidth)vehicle(c,reverse?1:2,X,p.y-w*.30,w)
 if(!reverse&&c.braking)for(let s of [-1,1])rect(X+w*s*.32-w*.11,p.y-w*.34,w*.21,w*.04,'#fff380')
 if(c.me&&reverse)poly('#ffcc28',X-8,p.y-w*.65-14,X+8,p.y-w*.65-14,X,p.y-w*.65)
 }
 if(onboard){
 poly('#131826',0,440,166,396,780,396,960,440,960,540,0,540)
 poly(m.color,0,450,180,406,770,406,960,450,960,540,0,540)
 poly(m.g?'#161b26':'#ff731a',406,407,470,407,457,540,330,540)
 for(let side of [-1,1])for(let i=0;i<4;i++)rect(450+side*225,427+i*10,55,5,'#212836')
 }
}
function trackside(x,t,q,field=R.cars){
 horizon(x,205)
 rect(0,205,960,335,'#454b5b');tarmac(205,176,x)
 let drift=q*475
 for(let i=-4;i<21;i++)rect(i*78-drift,282,46,4,'#faf4ec')
 let m=R.me
 for(let c of field.filter(o=>!o.finish&&Math.abs(o.x-x)<140).sort((a,b)=>a.lane-b.lane)){
 let px=120+q*720+(c.x-x)*13.5
 side(c,px,295+c.lane*53,1.65,t,false)
 }
 for(let i=-4;i<22;i++){
 let x=i*97-drift*1.75
 rect(x,380,98,38,i%2?'#e54a37':'#f0eee2');rect(x,375,98,5,'#f4f5ef')
 rect(x,418,98,122,'#45884b')
 rect(x,411,98,6,'#23344a')
 for(let k=0;k<5;k++)rect(x+k*19,421,2,54,'#657883')
 rect(x,421,98,3,'#d7e8eb')
 }
}

function tyreCamera(t,x=R.me.x){
 let m=R.me,slip=Math.abs(m.yaw||0)
 horizon(x,219)
 rect(0,219,960,321,'#424759');tarmac(219,320,x)
 for(let k=0;k<140;k++){
 let y=238+(k*49)%250
 rect(960-((x*(6+y*.018)+k*811)%1200+1200)%1200,y,10+k%47,1+k%3,'#72809a')
 }
 for(let k=0;k<11;k++)rect(960-((x*13+140*k)%1400),436,140,39,k%2?'#fff':'#d63226')
 side(m,-218,392+Math.sin(t*38)*1.3,10.3,t,false)
 if(slip>.05||m.braking)for(let i=0;i<40;i++){
 let x=(t*390+i*37)%440
 C.globalAlpha=.62*(1-x/440)
 rect(240-x,404-x*.15+Math.sin(i*13)*18,12+x*.16,8+x*.1,'#dee9f4')
 }
 C.globalAlpha=1
}
