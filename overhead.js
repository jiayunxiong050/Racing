const atlas=new Image();atlas.src='art/views.png'
const paints=[185,270,222,320,0,140,48,20]
function vehicle(c,view,x,y,width){
 if(model(c)>=0)return fleetView(c,view,x,y,width)
 let red=c.me?c.g:1
 let box=[[76,43,660,301],[172,380,486,285],[167,700,489,296]][view]
 let [sx,sy,w,h]=box
 C.save();C.translate(x,y)
 if(!c.me&&c.i!==6)C.filter='hue-rotate('+paints[c.i]+'deg)'
 C.imageSmoothingEnabled=true;C.imageSmoothingQuality='medium'
 C.drawImage(atlas,sx+red*724,sy,w,h,-width/2,-width*h/w/2,width,width*h/w)
 C.restore()
}
function topCar(c,t){
 let p=pose(c),a=angle(c.x)+(c.yaw||0)+(c.steer||0)
 C.save();C.translate(p.x,p.y);C.rotate(a)
 if(c.v>47){
 let power=clamp((c.v-47)/43,0,1)
 C.save()
 for(let i of [-1,1]){
 let l=power*(c.me?28:13),h=i*3.3
 let streak=C.createLinearGradient(-10-l,0,-10,0)
 streak.addColorStop(0,'transparent');streak.addColorStop(1,c.braking?'#ff452eaa':c.me?'#aaf6ffbd':'#eefaff6e')
 C.fillStyle=streak;C.fillRect(-10-l,h,l,.95)
 }
 C.restore()
 }
 if(c.tail>0)for(let i=0;i<3;i++)rect(-13-(t*47+i*7)%12,i*3-3,8,.6,'#bcffff9a')
 rect(-9,-3,19,9,'#07122699')
 if(atlas.naturalWidth)vehicle(c,0,0,0,19)
 else rect(-9,-4,18,8,c.color)
 if(c.braking)for(let y of [-3,2]){rect(-10,y,2,1,'#ff231b');rect(-12,y-1,4,3,'#ff2b124a')}
 if(c.v>65){poly('#ff9231',-9,-1,-13-Math.sin(t*39),0,-9,1)}
 C.restore()
 if(c.me){
 C.save();C.translate(p.x,p.y)
 C.strokeStyle='#ffd424';C.lineWidth=1;C.beginPath();C.arc(0,0,12,0,7);C.stroke()
 poly('#16223a',-7,-23,7,-23,0,-13);poly('#ffd129',-5,-22,5,-22,0,-15);C.restore()
 }
}
function drawMap(t){
 let m=R.me,p=pt(m.x+18),z=R.cam?3.55:1
 C.save();C.translate(R.cam?480:0,R.cam?270:0);C.scale(z,z)
 if(R.cam)C.translate(-clamp(p.x,480/z,960-480/z),-clamp(p.y,270/z,540-270/z))
 trackTexture()
 skidLayer();foreground(t);for(let c of R.cars)if(!c.finish)topCar(c,t)
 C.restore()
 if(R.cam&&m.v>55&&!reduced()){
 let factor=clamp((m.v-55)/38,0,1),a=angle(m.x)
 C.save();C.globalAlpha=.32*factor;C.translate(480,270);C.rotate(a)
 for(let i=0;i<46;i++){
 let x=600-(i*139+R.time*490)%1200,y=(i*53)%1100-550
 if(Math.abs(y)>175)rect(x,y,14+factor*(i%6)*11,.85,'#f1fcff')
 }
 C.restore()
 }
}
function roadDetail(rand,path){
 C.save();C.setLineDash([])
 C.clip(new Path2D('M0 0H960V540H0Z'))
 for(let i=0;i<45000;i++){
 let s=rand()*L,p=pt(s),a=angle(s),d=rand()*32-16
 C.fillStyle=i%2?'#bdcbe01c':'#09172a30';C.fillRect(p.x-Math.sin(a)*d,p.y+Math.cos(a)*d,rand()*1.1,.44)
 }
 for(let side of [-1,1]){
 for(let d of [5,10]){
 C.beginPath()
 for(let i=0;i<=L;i+=2){
 let a=angle(i),p=pt(i),n=side*d
 C.lineTo(p.x-Math.sin(a)*n,p.y+Math.cos(a)*n)
 }
 C.lineWidth=1.45;C.strokeStyle='#0d15252b';C.stroke()
 }
 for(let i=0;i<L;i+=7){
 let p=pt(i),a=angle(i);C.save();C.translate(p.x,p.y);C.rotate(a)
 rect(-4,side*23,8,1,'#dae4e8');rect(-3,side*24,1,2,'#26354c')
 if(i%35===0)rect(-2,side*22,3,2,'#ffd333')
 C.restore()
 }
 }
 for(let i=0;i<8;i++){
 let s=-i*22,p=pt(s);C.save();C.translate(p.x,p.y);C.rotate(angle(s));C.translate(0,i%2?8:-8)
 C.strokeStyle='#effafa99';C.lineWidth=.65;C.strokeRect(-10,-5,20,10);C.restore()
 }
 C.restore()
}
function racePark(rand){
 // Infield garages, scaffolding, hospitality tents and boardwalk.
 for(let i=0;i<8;i++){
 let x=334+i*34
 rect(x,313,34,28,'#293654')
 rect(x,315,33,22,'#9ca9b5');rect(x+1,316,30,15,'#edf4ec')
 for(let j=0;j<4;j++)rect(x+4,318+j*3,24,1,'#bcced3')
 rect(x+3,332,26,4,['#ec673f','#ffdb39','#557bde','#b72c40'][i%4])
 rect(x+3,337,26,2,'#13263a')
 }
 for(let i=0;i<6;i++){
 let x=360+i*41,y=46
 rect(x-19,y,38,26,'#1e3e50')
 for(let j=0;j<87;j++)rect(x-18+rand()*34,y+rand()*15,2,2,['#fff','#f44436','#ffba36','#137eda'][j%4])
 rect(x-18,y+15,36,7,'#e0e6e7');rect(x-18,y+20,36,3,'#2255a2')
 rect(x-19,y-12,1,16,'#ccc');rect(x-19,y-11,10,6,i%2?'#fd8622':'#f3f3ef')
 }
 for(let [x,y] of [[169,221],[161,269],[191,363],[891,103],[809,463],[747,58]]){
 C.save();C.translate(x,y)
 rect(-4,-7,8,28,'#14618c');poly('#e8e9e3',-6,11,-6,-10,0,-19,6,-10,6,11)
 rect(-4,-7,8,9,'#2d3e59');rect(-4,5,8,3,'#e46b33');C.restore()
 }
 for(let x=316;x<651;x+=27){
 rect(x-8,77,22,12,'#3c644f')
 poly('#edf3fa',x-10,85,x,73,x+10,85)
 poly('#adbccf',x,73,x,85,x+10,85)
 }
}
