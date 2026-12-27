// Race units along the centreline; collider dimensions are in projected track pixels.
function pose(c){
 let a=angle(c.x),p=pt(c.x),u=Math.cos(a),v=Math.sin(a)
 return {x:p.x-v*c.lane*8,y:p.y+u*c.lane*8,u,v}
}
function overlap(a,b){
 let dx=a.x-b.x,dy=a.y-b.y
 if(dx*dx+dy*dy>630)return false
 let dot=Math.abs(a.u*b.u+a.v*b.v),det=Math.abs(a.u*b.v-a.v*b.u)
 let length=10.6*(1+dot)+5.6*det,width=5.6*(1+dot)+10.6*det
 return Math.abs(a.u*dx+a.v*dy)<length&&Math.abs(b.u*dx+b.v*dy)<length&&Math.abs(a.u*dy-a.v*dx)<width&&Math.abs(b.u*dy-b.v*dx)<width
}
function pickLane(c,f,dt){
 let nearby=R.cars.filter(o=>o!==c&&!o.finish&&Math.abs(o.x-c.x)<48)
 let close=nearby.find(o=>Math.abs(o.x-c.x)<27&&Math.abs(o.lane-c.lane)>1)
 let lane=c.line??Math.sign(c.lane||1)
 if(close)lane=close.lane>0?-1:1
 else if(f&&f.x-c.x<54&&f.x-c.x>25){
 let side=f.lane>0?-1:1
 if(!nearby.some(o=>o!==f&&o.lane*side>0&&Math.abs(o.x-c.x)<34))lane=side
 }else if(!nearby.length&&Math.abs(Math.sin(angle(c.x+72)-angle(c.x)))>.35)lane=Math.sign(Math.sin(angle(c.x+72)-angle(c.x)))
 let move=activePass(c)
 if(move&&!close)lane=move.w===c?-move.side:move.side
 c.line=lane
 // Distance-limited steering. Ease into a second lane, then unwind before reaching it.
 let old=c.lane,delta=lane-old
 let rate=Math.min(2.65,c.v*len/L*.043)
 let target=Math.sign(delta)*Math.min(rate,Math.sqrt(10*Math.abs(delta)))
 c.lateral=(c.lateral||0)+clamp(target-(c.lateral||0),-6*dt,6*dt)
 let step=clamp(c.lateral,-rate,rate)*dt
 c.lane=clamp(old+(step*delta>=0&&Math.abs(step)>Math.abs(delta)?delta:step),-1,1)
 if(nearby.some(o=>overlap(pose(c),pose(o)))){c.lane=old;c.lateral=0}
}
function separate(){
 let queue=R.cars.filter(c=>!c.finish).sort((a,b)=>b.x-a.x),ahead=[]
 for(let car of queue){
 let p=pose(car)
 const conflict=q=>ahead.find(o=>overlap(o.p,q))
 let block=conflict(p)
 if(block){
 // Find the furthest clear pose within this step, including the lateral movement.
 let end=car.x,lane=car.lane,low=0,high=1
 function sample(t){
 car.x=car.prevX+(end-car.prevX)*t
 car.lane=car.prevLane+(lane-car.prevLane)*t
 return pose(car)
 }
 p=sample(0)
 if(!conflict(p)){
 for(let i=0;i<12;i++){
 let mid=(low+high)/2
 if(conflict(sample(mid)))high=mid
 else low=mid
 }
 p=sample(low)
 }else{
 // A turning leader can sweep across the follower. Move outward within the road.
 for(let side of [Math.sign(car.lane)||1,-Math.sign(car.lane)||-1]){
 car.lane=side;p=pose(car)
 if(!conflict(p))break
 }
 }
 car.v=Math.min(car.v,block.car.v);car.braking=true
 }
 ahead.push({car,p})
 }
}
