const cv=$('canvas'),ctx=cv.getContext('2d')
let C=ctx
function rect(x,y,w,h,col){C.fillStyle=col;C.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function poly(col,...a){C.fillStyle=col;C.beginPath();for(let i=0;i<a.length;i+=2)C.lineTo(a[i],a[i+1]);C.closePath();C.fill()}
function label(t,x,y,size=10,color='#fff'){C.fillStyle=color;C.font='italic 900 '+size+'px Arial';C.fillText(t,x,y)}
function tree(x,y,s){
C.save();C.translate(x,y);C.scale(s,s)
rect(-6,-4,18,7,'#183c3a4d');rect(-3,-15,5,16,'#8c5341')
for(let [dx,dy] of [[-8,-14],[7,-17],[0,-24]]){
rect(dx-7,dy-5,14,12,'#114e4c');rect(dx-10,dy-3,20,7,'#19634b');rect(dx-7,dy-7,14,9,'#2e964e');rect(dx-5,dy-9,9,5,'#7cc64a');rect(dx-3,dy-9,4,2,'#d6e762')
}
for(let i=0;i<64;i++){
 let dx=Math.sin(x*24+i*11)*13,dy=-18+Math.cos(y*11+i*6)*10
 C.fillStyle=['#b6db58','#6cb836','#3d883d','#186943'][i%4];C.fillRect(Math.round(dx),Math.round(dy),2.4,1.6)
}
C.restore()
}
let map=document.createElement('canvas');map.width=2880;map.height=1620
function buildMap(){
C=map.getContext('2d');C.scale(3,3);let k=5,rand=()=>((k=k*16807%2147483647)/2147483647)
rect(0,0,960,540,'#1673c6')
for(let i=0;i<6500;i++)rect(rand()*960,rand()*540,rand()*22,1,rand()<.6?'#298eda':'#60bfe5')
for(let [radius,col] of [[123,'#3fbce0'],[103,'#90eada'],[93,'#fff5ce'],[88,'#ebc277'],[75,'#589955'],[70,'#83b84d']])
for(let i=0;i<L;i+=12){let p=pt(i);C.beginPath();C.arc(p.x,p.y,radius+rand()*4,0,7);C.fillStyle=col;C.fill()}
for(let i=0;i<3800;i++){let p=pt(rand()*L);rect(p.x+rand()*100-50,p.y+rand()*90-45,rand()*5,2,'#9ec958')}
for(let i=0;i<1200;i++){let p=pt(rand()*L);tree(p.x+rand()*120-60,p.y+rand()*120-50,rand()*.64+.28)}
for(let x=318;x<700;x+=48){
rect(x,454,47,38,'#253e5d');rect(x,455,47,5,'#fff');rect(x,460,47,3,'#eb5145')
for(let i=0;i<100;i++)rect(x+rand()*43,465+rand()*19,2,3,['white','#ffa024','#15c0ff','#f33'][i%4])
rect(x,487,47,6,'#66789b')
}
racePark(rand)
let p=new Path2D(path.getAttribute('d'))
C.lineJoin='round'
for(let [w,col,dash] of [[48,'#26354d'],[45,'#eaedf3'],[42,'#e9483f'],[42,'white',[8,8]],[35,'#555d70'],[31,'#343a4f'],[29,'#454b60'],[1,'#b3b7bf',[8,12]]]){
C.strokeStyle=col;C.lineWidth=w;C.setLineDash(dash||[]);C.stroke(p)
}
roadDetail(rand,p)
for(let i=0;i<3;i++)for(let j=0;j<10;j++)rect(400+i*3,411+j*3,3,3,(i+j)%2?'#111':'white')
for(let x of [450,545,640]){rect(x,380,76,16,'#11263f');label('APEX SYNC',x+6,392,10,'#ffcf40')}
C=ctx
}
buildMap()
cv.width=1920;cv.height=1080;ctx.scale(2,2)
const sprites=new Image()
sprites.src='art/cars.png'
function side(c,x,y,s,t,flip){
if(model(c)>=0)return fleetSide(c,x,y,s,t)
if(sprites.naturalWidth){
 let red=c.me?c.g:1,top=red?512:0
 C.save();C.translate(Math.round(x),Math.round(y));C.scale(s/7,s/7)
 C.imageSmoothingEnabled=false
 C.translate(-768,-462)
 rect(130,442,1290,33,'#081223b0')
 let boost=D?.result&&(D.result.win===c.me)
 if(boost||c.v>63){
 let l=(boost?220:80)+Math.sin(t*50)*45
 poly('#ff7325',110,376,50-l,417,125,433)
 poly('#ffe97a',110,391,80-l*.7,414,108,421)
 }
 if(!c.me)C.filter="hue-rotate("+paints[c.i]+"deg)"
 C.drawImage(sprites,0,top,1536,512,0,0,1536,512)
 C.filter="none"
 for(let [wx,wy] of red?[[364,336],[1126,338]]:[[364,348],[1077,352]]){
 C.save();C.translate(wx,wy)
 C.beginPath();C.arc(0,0,107,0,Math.PI*2);C.clip()
 C.rotate(t*(c.v*.43+2))
 C.drawImage(sprites,wx-109,top+wy-109,218,218,-109,-109,218,218)
 C.restore()
 }
 if(c.braking&&!boost)rect(130,216,70,13,'#ffec88')
 if(boost)for(let i=0;i<16;i++)rect(90-(t*1480+i*49)%600,416+i%4*17,25+i*3,6,i%2?'#fff6bb':'orange')
 C.restore();return
}
C.save();C.translate(x,y);C.scale(s*(flip?-1:1),s)
let b=c.color,d='#11182a',shade='#344360',hot=c.g?'#20233a':'#ff6b16'
if(c.tail>0)for(let i=0;i<4;i++)rect(-110-i*16,-10-i*6,(-t*45%18)-20,1,'#98edffbb')
if(c.braking)rect(-106,-29,14,10,'#ff232499')
rect(-98,0,208,5,'#11172cc0')
if(!c.braking)poly('#ff9637',-88,-12,-128-Math.sin(t*49)*13,-8,-89,-5)
rect(-83,-45,4,25,d);rect(-102,-47,38,6,d)
poly(d,-98,-29,-49,-37,-27,-55,15,-55,55,-34,94,-27,106,-14,106,0,-98,0)
poly(b,-96,-27,-49,-34,-24,-52,15,-52,55,-31,91,-25,101,-15,102,-5,-94,-5)
poly(d,-44,-32,-23,-49,14,-49,47,-31)
poly(shade,-12,-46,13,-46,34,-34,-8,-34)
poly('#87c5eb',9,-46,16,-46,38,-33,29,-33)
rect(-95,-27,18,6,c.braking?'#ffed87':'#ff3644')
rect(-39,-32,76,1,'#dffcff')
rect(-39,-6,80,2,d);rect(-16,-26,10,2,d);rect(18,-26,13,2,d)
rect(34,-35,11,4,d);rect(36,-35,9,2,b);rect(-100,-8,12,3,hot)
rect(-40,-26,77,2,'#ffffffa0')
poly(hot,-48,-20,-29,-20,-8,-7,46,-7,42,-3,-30,-3)
poly('#ddfcff',67,-25,91,-23,98,-17,77,-18)
rect(84,-12,19,6,d);rect(-100,-3,210,4,d)
for(let i of [-65,63]){
C.save();C.translate(i,-10);C.rotate(t*36)
for(let [r,col] of [[19,d],[13,'#8691a1'],[11,'#212637'],[4,'#fc8c32']]){C.beginPath();C.arc(0,0,r,0,7);C.fillStyle=col;C.fill()}
for(let k=0;k<5;k++){C.rotate(1.256);rect(-1,4,2,7,'#bac8d7')}
C.restore()
}
for(let i=-1;i<2;i++){rect(37,-21+i*3,6,2,d);rect(-42,-17+i*3,8,1,d)}

C.scale(flip?-1:1,1);label(c.me?(c.g?'12':'07'):'0'+(c.i+1),-9,-10,14,d);C.restore()
}
const scenes=new Image();scenes.src='art/scenes.png'
