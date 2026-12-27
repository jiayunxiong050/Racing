function backdrop(distance){
 // Anchor a panorama strip to each physical sector. Crossfade the final 48 m into its successor.
 let x=mod(distance),z=zone(x),remain=L*borders[z+1]-x
 let blend=clamp(1-remain/48,0,1)
 function strip(i,alpha){
 let span=(borders[i+1]-borders[i])*L*1.65
 let offset=(i===z?x-borders[z]*L:-remain)*1.65
 C.globalAlpha=alpha
 let panel=[2,0,1,1,0,2][i]
 for(let j=-1;j<=Math.ceil(960/span)+1;j++){
 C.save();C.translate(j*span-offset+(j%2?span:0),0);C.scale(j%2?-1:1,1)
 C.drawImage(scenes,0,2+panel*314,1672,305,0,0,span+1,150);C.restore()
 }
 }
 if(scenes.naturalWidth){strip(z,1);if(blend>0)strip((z+1)%6,blend*blend*(3-2*blend))}
 C.globalAlpha=1
}
function movie(t,fight){
 let m=R.me,elapsed=fight&&D.result?(performance.now()-D.stamp)/1000:0
 let distance=fight?D.anchor+Math.sin((t-D.clock)*1.7)*6: m.x
 let transitioning=elapsed>0&&!reduced(),cut=transitioning&&elapsed>1
 if(transitioning)distance=D.anchor+D.runSpeed*Math.min(elapsed,3)
 let scroll=distance*4
 C.save()
 let full=!fight||phase==='replay'&&cut
 if(phase==='replay'&&elapsed>.48&&elapsed<1.32&&!D.lab){
 let q=(elapsed-.48)/.84,kind=[5,0,3,4,1][(D.z+(D.shot||0))%5]
 let lead=D.result.win?1:-1
 let field=[{...m,x:distance,lane:m.lane>=0?1:-1},{...D.o,x:distance-lead*(8+q*14),lane:m.lane>=0?-1:1}]
 if(kind===5)tyreCamera(t,distance)
 else if(kind===4)trackside(distance,t,q,field)
 else perspective(distance,kind,q,t,field)
 C.restore();return
 }
 if(full){
 rect(0,0,960,540,'#080f1e')
 C.translate(0,98)
 }
 C.beginPath();C.rect(0,0,960,full?344:230);C.clip()
 rect(0,0,960,344,'#41465a')
 let floor=full?216:147
 horizon(distance,floor)
 tarmac(floor,full?130:83,distance)
 for(let i=0;i<65;i++)rect(960-((scroll*2+i*311)%960+960)%960,floor+i*47%(full?125:78),13+i%23,1,'#939bbe55')
 for(let i=0;i<10;i++){let x=((i*135-scroll*3)%1350+1350)%1350-155;rect(x,floor+20,83,3,'#b8bfd4');rect(x,floor+(full?100:68),136,10,i%2?'white':'#fa4837')}
 let o=fight?D.o:R.order.filter(c=>c!==m&&!c.finish).sort((a,b)=>Math.abs(a.x-m.x)-Math.abs(b.x-m.x))[0]
 let px=480+(fight?(D.attack?-132:132):0),ox=480+(fight?(D.attack?166:-166):o?(o.x-m.x)*6:0)
 if(transitioning){
 let win=D.result.win
 if(!cut){
 let f=elapsed**2
 px+=win?980*f:-220*f;ox+=win?-220*f:980*f
 }else{
 let q=clamp((elapsed-(D.lab?1:1.32))/1.2,0,1),lead=-250+880*(1-(1-q)**3),behind=lead-270-180*q
 px=win?lead:behind;ox=win?behind:lead
 }
 }
 let follow=D.lab&&D.route?.length,arc=follow?Math.sin(Math.PI*clamp(elapsed,0,1))*(D.lab.side?1:-1)*(follow===3?33:17):0
 if(follow===3&&elapsed<1)px+=Math.sin(elapsed*6.28)*-60
 if(o)side(o,ox,(full?224:149)-arc*.43,1.39,t,false)
 side(m,px,(full?295:199)+arc,1.99,t,false)
 if(follow&&phase==='replay'&&elapsed<1.6){
 let step=Math.min(D.route.length-1,Math.floor(elapsed*D.route.length/1.6))
 let word=D.lab.defs[D.route[step]-1][0]
 C.save();C.translate(470,full?68:72);C.transform(1,0,-.15,1,0,0)
 rect(-79,-24,158,40,'#10213bef');rect(-79,14,158,4,'#ffcb2d')
 C.fillStyle='#ffcb2d';C.font='900 23px Microsoft YaHei';C.textAlign='center';C.fillText((step+1)+' / '+D.route.length+'  '+word,0,4)
 C.restore()
 }
 if(phase==='replay'&&elapsed>1.9&&D.result.win){
 for(let i=0;i<75;i++)rect((i*127+elapsed*92)%970,((elapsed-1.9)*(75+i%8*22)+i*41)%405-60,6,4,['#ffd44b','#fff','#ff6530','#63deff'][i%4])
 }
 C.restore()
}
function replay(){
 if(reduced())return
 phase='replay'
 let win=D.result.win
 ui.innerHTML='<div class="replay">'+btn('跳过  ❯','endReplay()')+'<div class="finishText">'+D.outcome+(D.route?.length?'　'+D.route.map(n=>D.lab.defs[n-1][0]).join(' › '):'')+(D.faces?'　'+D.faces.total+' / 目标 '+D.need:'　'+D.result.us.total+' / '+D.result.vs.total)+'</div>'+(win?'<div class="cheer">'+avatar(R.me.g)+'<div><b>'+R.me.name+'</b><h2>'+(D.attack?'漂亮，甩开她了！':'守住了，继续冲！')+'</h2></div></div>':'')+'</div>'
 D.timer=setTimeout(endReplay,win?3300:2500)
}
function endReplay(){
 if(phase!=='replay')return
 clearTimeout(D.timer);phase='fight';paint()
}
