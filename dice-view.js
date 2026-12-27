const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
// Draw the six faces in a low-resolution buffer. Opposing sides add to seven.
function cubePixel(c,x,y,r,val,red,ax,ay,az){
 let sx=Math.sin(ax),cx=Math.cos(ax),sy=Math.sin(ay),cy=Math.cos(ay),sz=Math.sin(az),cz=Math.cos(az)
 let basis=[[cy*cz,cy*sz,-sy],[sx*sy*cz-cx*sz,sx*sy*sz+cx*cz,sx*cy],[cx*sy*cz+sx*sz,cx*sy*sz-sx*cz,cx*cy]]
 let other=[1,2,3,4,5,6].filter(n=>n!==val&&n!==7-val)
 for(let k=0;k<3;k++){
 let normal=basis[k],a=basis[(k+1)%3],b=basis[(k+2)%3],sign=Math.sign(normal[2])
 if(Math.abs(normal[2])<.008)continue
 let face=k===2?val:other[k],num=sign>0?face:7-face
 function draw(points,col){
 c.beginPath()
 for(let [u,v] of points)c.lineTo(Math.round(x+r*(sign*normal[0]+u*a[0]+v*b[0])),Math.round(y+r*(sign*normal[1]+u*a[1]+v*b[1])))
 c.closePath();c.fillStyle=col;c.fill()
 }
 let shade=sign*(normal[2]-.45*normal[1]-.25*normal[0]),tone=shade>.77?0:shade>.38?1:2
 draw([[-1,-1],[1,-1],[1,1],[-1,1]],red?'#691f37':'#87675a')
 draw([[-.96,-.94],[.94,-.94],[.94,.92],[-.96,.92]],(red?['#f04446','#ca2a43','#942139']:['#fff4d8','#f4d099','#c98f5c'])[tone])
 for(let n of ['','5','19','159','1379','13579','134679'][num]){
 let u=((n-1)%3-1)*.55,v=(Math.floor((n-1)/3)-1)*.55
 draw([[-.18,-.09],[-.09,-.18],[.09,-.18],[.18,-.09],[.18,.09],[.09,.18],[-.09,.18],[-.18,.09]].map(([i,j])=>[i+u,j+v]),red?'#fff1d8':'#11213c')
 }
 }
}
function toss(moving,land){
 if(reduced()){land();return}
 let grid=$('.duel'),area=frame.getBoundingClientRect(),layer=document.createElement('canvas'),jobs=[]
 grid.inert=true;grid.classList.add('tossing')
 layer.width=768;layer.height=432;layer.className='throwLayer';frame.append(layer)
 let c=layer.getContext('2d'),scale=768/area.width
 grid.querySelectorAll('.hand').forEach((hand,j)=>hand.querySelectorAll('.die').forEach((el,i)=>{
 if(!moving[j][i])return
 let box=el.getBoundingClientRect()
 el.style.visibility='hidden'
 jobs.push({x:(box.x+box.width/2-area.x)*scale,y:(box.y+box.height/2-area.y)*scale,r:box.width*scale/2,val:(j?D.u:D.v).d[i],red:!j,i,delay:i*46+j*65})
 }))
 let start=performance.now(),current=D
 function animate(now){
 c.clearRect(0,0,768,432)
 let done=true
 for(let job of jobs){
 let {x,y,r,val,red,i,delay}=job,t=clamp((now-start-delay)/870,0,1),dir=red?1:-1
 if(t<1)done=false
 if(!t)continue
 let u=Math.min(1,t/.63),h=4*u*(1-u)*(52+i*3)
 if(t>.63&&t<.86)h=Math.sin((t-.63)/.23*Math.PI)*17
 if(t>=.86)h=Math.sin((t-.86)/.14*Math.PI)*5
 let px=x+dir*(1-t)**2*(224-i*14),py=y+(red?-22:42)*(1-u)
 c.fillStyle='#06091699';c.fillRect(px-r,py+r*.62,2*r,r*.53)
 if(t>=.63&&!job.hit){job.hit=true;fx('tap')}
 if(t>=.63&&t<.84)for(let k=0;k<6;k++){
 let angle=k*1.21,dist=(t-.63)*170+r
 c.fillStyle=k%2?'#ffbc26':'#fff7cb';c.fillRect(Math.floor(px+dist*Math.cos(angle)),Math.floor(py+r-Math.abs(dist*Math.sin(angle))),3,2)
 }
 let rot=(1-t)**1.36
 cubePixel(c,px,py-h,r*(1+h/380),val,red,rot*(11+i*1.4),dir*rot*(9+i),dir*rot*3)
 }
 if(done||D!==current){layer.remove();if(D===current)land()}else requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate)
}
function flashDice(opp,idxs){
 if(reduced())return
 let hand=document.querySelectorAll('.hand')[opp?0:1]
 if(!hand)return
 idxs.forEach((i,n)=>hand.querySelectorAll('.die')[i].animate([
 {transform:'translateY(0)'},{transform:'translateY(-15%) rotateX(85deg)',filter:'brightness(2.3)'},{transform:'scale(1.12)',filter:'brightness(1.55)'},{transform:'scale(1)'}],{duration:370,delay:n*42}))
 hand.querySelector('.sum').animate([{transform:'scale(1.42)',color:'#fff'},{transform:'scale(1)'}],450)
}
