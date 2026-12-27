const bay=new Image(),coast=new Image()
bay.src='art/bay.png';coast.src='art/circuit.png'
let raceSurface
function bakeRaceSurface(){
 let layer=document.createElement('canvas')
 layer.width=2880;layer.height=1620
 let g=layer.getContext('2d');g.scale(3,3)
 g.filter='saturate(72%) brightness(90%)'
 g.drawImage(bay,0,0,960,540);g.filter='none'
 const road=new Path2D(path.getAttribute('d'))
 g.lineJoin='round'
 for(let [w,col] of [[34,'#e6ebec'],[32.6,'#393d43'],[29,'#494c51']]){
 g.strokeStyle=col;g.lineWidth=w;g.stroke(road)
 }
 let state=297,rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 for(let s=0;s<L;s+=.55){
 let p=pt(s),a=angle(s)
 g.save();g.translate(p.x,p.y);g.rotate(a)
 let k=Math.sin(angle(s+36)-angle(s-36))
 for(let y of [-9,-5,5,9]){
 g.fillStyle='rgba(14,18,22,'+(.044+.085*Math.abs(k))+')'
 g.fillRect(-.48,y-1+2*k,1,2.2)
 }
 for(let j=0;j<22;j++){
 g.fillStyle=j%2?'#090e1526':'#ffffff1e'
 g.fillRect(-.5,rand()*31-15.5,.3+rand()*.9,.18+rand()*.23)
 }
 g.restore()
 }
 for(let i=0;i<8;i++){
 let s=-i*22,p=pt(s)
 g.save();g.translate(p.x,p.y);g.rotate(angle(s));g.translate(0,i%2?8:-8)
 g.strokeStyle='#ffffffcb';g.lineWidth=.53;g.strokeRect(-10,-5,20,10)
 g.fillStyle='#ffc637';g.fillRect(8,-4,1,8);g.restore()
 }
 for(let j=0;j<16;j++)for(let i=0;i<3;i++){
 g.fillStyle=(i+j)%2?'#191f24':'#fff';g.fillRect(411+i*2,410+j*2,2,2)
 }
 return layer
}
function trackTexture(){
 if(!bay.naturalWidth){C.drawImage(map,0,0,960,540);return}
 C.save()
 C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high'
 C.drawImage(raceSurface??=bakeRaceSurface(),0,0,960,540)
 C.restore()
}
function horizon(distance,height){
 if(!coast.naturalWidth){C.save();C.scale(1,height/150);backdrop(distance);C.restore();return}
 let meters=Math.max(0,distance),x=mod(meters),z=zone(meters),left=L*borders[z+1]-x,fade=clamp(1-left/54,0,1)
 function layer(idx,opacity){
 let [sx,sy]=[[1,1],[837,1],[1,471]][[0,1,2,2,1,0][idx]]
 let w=Math.max(880,height*2.65),dx=mod(meters)*.43%w
 C.save();C.globalAlpha=opacity
 for(let k=0;k<3;k++){
 C.save()
 C.translate(k*w-dx+(k%2?w:0),0);C.scale(k%2?-1:1,1)
 C.drawImage(coast,sx,sy,832,465,0,0,w+1,height)
 C.restore()
 }
 C.restore()
 }
 layer(z,1);if(fade)layer((z+1)%6,fade*fade*(3-2*fade))
}
function tarmac(y,h,meters){
 if(!coast.naturalWidth)return
 C.save();C.globalAlpha=.68
 let offset=(meters*9%570+570)%570
 for(let k=0;k<3;k++)C.drawImage(coast,843,479,810,435,k*570-offset,y,571,h)
 C.restore()
}
const props=new Image();props.src='art/props.png'
function roadProps(project,cam,sign){
 if(!props.naturalWidth)return
 let sprites=[[80,0,631,459],[729,0,942,430],[0,465,912,470],[1049,434,445,504]]
 C.save();C.imageSmoothingEnabled=true
 for(let dir of [-1,1]){
 for(let i=0;i<88;i++){
 let x=i*L/88,d=mod(sign*(x-cam))
 if(d<5||d>330)continue
 let p=project(d),z=zone(x),id=z===1&&dir===1&&i===19?3:z===0&&dir===1||z===5&&dir===-1?1:i%5===0?2:0
 let w=p.scale*[20,40,32,26][id],b=sprites[id],h=w*b[3]/b[2]
 let X=p.x+dir*(p.w*1.53+w*.49),Y=p.y
 if(X+w/2<0||X-w/2>960)continue
 C.drawImage(props,...b,X-w*.5,Y-h,w,h)
 }
 }
 C.restore()
}
