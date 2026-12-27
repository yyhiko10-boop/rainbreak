const mint='#62ffef',snow='#f1faff',yellow='#ffc149',pink='#ff4757',ink='#040b15e6',gr='#a6c4d8'
let scaleUI,cw,ch,mx,my,lockTarget
const fmt=n=>('0'+n).slice(-2),clockStr=n=>fmt(floor(n/60))+':'+fmt(floor(n%60))
function polygon(pts,color,stroke,width=1){
 cx.beginPath();for(let i=0;i<pts.length;i+=2)cx.lineTo(pts[i],pts[i+1]);cx.closePath()
 if(color){cx.fillStyle=color;cx.fill()}
 if(stroke){cx.lineWidth=width;cx.strokeStyle=stroke;cx.stroke()}
}
function slab(x,y,w,h,c,k=8){
 polygon([x+k,y,x+w,y,x+w-k,y+h,x,y+h],c)
}
function segment(x,y,u,v,color,size=2){
 cx.beginPath();cx.moveTo(x,y);cx.lineTo(u,v);cx.strokeStyle=color;cx.lineWidth=size;cx.stroke()
}
function rect(x,y,w,h,col){cx.fillStyle=col;cx.fillRect(x,y,w,h)}
function txt(s,x,y,size=16,col=snow,align='left',wt=700,shadow=false,font='Bahnschrift,Microsoft YaHei,sans-serif'){
 cx.font=wt+' '+size+'px '+font;cx.fillStyle=col;cx.textAlign=align;cx.textBaseline='middle'
 if(shadow){cx.lineJoin='round';cx.lineWidth=4;cx.strokeStyle='#030917a6';cx.strokeText(s,x,y)}
 cx.fillText(s,x,y)
}
function arc(x,y,r,a,b,col,w=2){
 cx.beginPath();cx.arc(x,y,r,a,b);cx.strokeStyle=col;cx.lineWidth=w;cx.stroke()
}
function normHud(){
 scaleUI=clamp(min(W/1536,H/835),.52,2.5)
 cw=W/scaleUI;ch=H/scaleUI;mx=cw/2;my=ch/2
 cx.setTransform(ds*scaleUI,0,0,ds*scaleUI,0,0)
 cx.globalAlpha=1;cx.clearRect(0,0,cw,ch);cx.lineCap='butt';cx.lineJoin='round'
}
function proj(v){
 let q=v.clone().project(camera);return {x:(q.x+1)*mx,y:(1-q.y)*my,ok:q.z<1&&q.z>0}
}
function edgeFX(){
 let hurt=hurtTime*1.58+(p.hp<31?.21+.09*sin(wall*6):0)
 let g=cx.createRadialGradient(mx,my,my*.38,mx,my,hypot(mx,my))
 let col=hurt>0?'222,11,35':earnT>0?'32,255,175':parryT>0||speedFX>.11?'25,201,247':'1,6,21'
 g.addColorStop(0,'rgba('+col+',0)');g.addColorStop(1,'rgba('+col+','+clamp(max(.36,hurt),0,.93)+')');rect(0,0,cw,ch,g)
 if(flash>0)rect(0,0,cw,ch,'rgba(210,255,255,'+(flash*opts.flash*.01)+')')
 if(hurtTime>0){
 let a=hurtDir-PI/2;arc(mx,my,126,a-.46,a+.46,pink,6)
 }
 if(speedFX>0||skillTime>0||parryT>0){
 let t=max(speedFX,skillTime*.54,parryT*.43);cx.globalAlpha=clamp(t*1.6)
 for(let i=0;i<57;i++){
 let a=i*2.4,r=.6+((19.7*i+wall*4)%1)*.6
 let x=cos(a)*mx,y=sin(a)*my
 segment(mx+x*r,my+y*r,mx+x*(r+.29),my+y*(r+.29),i%4?mint:snow,1+i%3)
 }
 cx.globalAlpha=1
 }
 if(slashAnim>.07){
 let k=1-slashAnim,c=clamp(sin(k*PI)*1.32)
 cx.save();cx.translate(mx,my+(k-.44)*310);cx.rotate((.47-k*1.17)*slashDir)
 cx.globalAlpha=c*.91
 let s=mx*1.37,w=163*c
 let grad=cx.createLinearGradient(0,-w,0,4)
 grad.addColorStop(0,'#13adfa00');grad.addColorStop(.82,'#26cfff62');grad.addColorStop(.96,'#4fffff');grad.addColorStop(1,'#ffffff')
 cx.beginPath();cx.moveTo(-s,-190);cx.quadraticCurveTo(0,193,s,-190);cx.quadraticCurveTo(0,186-w,s*-1,-190);cx.fillStyle=grad;cx.fill()
 cx.beginPath();cx.moveTo(-s,-190);cx.quadraticCurveTo(0,193,s,-190);cx.strokeStyle='#f4ffff';cx.lineWidth=4;cx.stroke()
 cx.restore()
 }
}
function tags(){
 for(let e of mob)if(isLive(e)){
 let q=proj(e.pos),d=e.pos.distanceTo(eye)
 if(!q.ok||q.x<25||q.x>cw-25||q.y<0||q.y>ch){
 let rel=e.pos.clone().sub(eye),a=atan2(rel.x,-rel.z)+p.yaw
 if(d>20&&!e.boss&&!e.master&&e.wind<=0)continue
 cx.save();cx.translate(mx,my);cx.rotate(a)
 let r=min(mx*.69,my*.70)
 cx.translate(0,-r)
 polygon([-8,6,0,-7,8,6,0,2],e.boss||e.master?yellow:e.wind>0?pink:'#ffe1b698',ink)
 cx.restore()
 }else{
 let top=proj(e.pos.clone().add(V(0,e.y*(e.flying?0:1.1)+(e.flying?e.r*1.49:.11),0)))
 let y=top.y-9
 if(e===p.focus&&keys.KeyQ){
 let r=clamp(e.r*my/max(.2,d)/tan(camera.fov*PI/360)*1.21,23,143)
 for(let i=0;i<4;i++)arc(q.x,q.y,r,i*PI/2+.51,i*PI/2+1.06,mint,2.23)
 }
 if(e.master)txt('◆ '+e.name,q.x,max(y-21,115),18,yellow,'center',800,true)
 if(e.wind>0){
 let k=1-e.wind/e.prep
 let r=clamp(1.19*e.r*my/(tan(camera.fov*PI/360)*d),27,117)
 arc(q.x,q.y,r,-PI/2,-PI/2+k*TAU,illCSS(e),3)
 if(e.attack==='laser'||e.attack==='dive'||e.attack==='slam')txt(e.attack==='laser'?'锁 定':'重 击',q.x,q.y-r-16,17,yellow,'center',800,true)
 }
 if(!e.boss&&(e.flash>0||e===lockTarget?.e)&&top.ok&&y>13){
 let w=clamp(1020/d,46,99)
 slab(q.x-w*.5-3,y-3,w+6,10,ink,3)
 slab(q.x-w*.5,y,w*max(0,e.hp/e.max),4,e.frost>0?mint:pink,1)
 }
 }
 }
 for(let f of floats){
 let q=proj(f.pos);if(!q.ok)continue
 cx.globalAlpha=clamp(f.time*4)
 txt(f.text,q.x+19,q.y-22-75*(.66-f.time),f.big?31:21,f.color,'center',800,true)
 }
 cx.globalAlpha=1
}
function illCSS(e){return e.wind<.23?yellow:pink}
function reticle(){
 let hot=cutTarget(),col=hot?mint:lockTarget?pink:'#f2ffff',s=8+kick*10+(gunSlot===1?14:0)
 for(let j=0;j<4;j++){
 let a=j*PI*.5,x=cos(a),y=sin(a)
 segment(mx+x*(s-1),my+y*(s-1),mx+x*(s+10),my+y*(s+10),'#020911b9',5)
 segment(mx+x*s,my+y*s,mx+x*(s+9),my+y*(s+9),col,2.5)
 }
 rect(mx-2.5,my-2.5,5,5,ink);rect(mx-1.5,my-1.5,3,3,snow)
 if(gunSlot===1)arc(mx,my,s+9,0,TAU,'#fff8db8a',1.3)
 if(hitmark>0){
 for(let j=0;j<4;j++){
 let a=PI/4+j*PI*.5,x=cos(a),y=sin(a),r=killMark?25:18
 segment(mx+x*9,my+y*9,mx+x*r,my+y*r,killMark?pink:critMark?yellow:snow,killMark?4:2.4)
 }}
 if(p.parry>0)arc(mx,my,46,0,p.parry/.257*TAU,mint,3)
 let threat=shots.some(a=>a.vel&&a.pos.distanceTo(eye)<5.9&&a.vel.dot(a.pos.clone().sub(eye))<0&&new T.Ray(a.pos,a.vel.clone().normalize()).distanceToPoint(targetBody())<1.65)
 if((hot||threat)&&p.cut<.09&&stampT<=0){
 txt(threat?'右键  ·  弹反':'右键  ·  闪斩',mx,my+(threat?92:54),17,threat?yellow:mint,'center',800,true)
 }
 if(stampT>0){
 cx.globalAlpha=clamp(stampT*4)
 txt(stamp,mx,my+101,32,parryT>0?mint:snow,'center',900,true)
 cx.globalAlpha=1
 }
}
function radar(){
 let x=cw-98,y=108,r=68
 cx.fillStyle='#04101ac9';cx.beginPath();cx.arc(x,y,r,0,TAU);cx.fill()
 arc(x,y,r,0,TAU,'#8ec4d28c',1.5);arc(x,y,r*.58,0,TAU,'#80acc34c',1)
 segment(x-r,y,x+r,y,'#9fc7da44',1);segment(x,y-r,x,y+r,'#9fc7da44',1)
 if(express){
 let a=express,d0=a.track-p.pos[a.across],ang=p.yaw-(a.across==='z'?PI/2:0)
 cx.save();cx.beginPath();cx.arc(x,y,r-1,0,TAU);cx.clip();cx.translate(x,y);cx.rotate(-ang)
 rect(d0*2.28-5,-90,10,180,'#ff393a80')
 cx.restore()
 }
 for(let e of [...mob,...loot]){
 if(e.dead||e.born>.5)continue
 let rel=e.pos.clone().sub(p.pos),a=atan2(rel.x,-rel.z)+p.yaw
 let d=min(r-6,rel.length()*2.28),u=x+sin(a)*d,v=y-cos(a)*d
 let size=e.boss?11:e.wind>0?8:6
 rect(u-size/2,v-size/2,size,size,e.boss||e.master?yellow:e.kind?pink:mint)
 }
 polygon([x-6,y+5,x,y-8,x+6,y+5,x,y+2],snow)
 txt('击破 '+run.kills+'   /   '+clockStr(run.time),x,y+r+24,17,snow,'center',700,true)
}

function ability(x,y,key,name,ready,k,hot=false){
 let c=ready?(hot?yellow:mint):gr
 slab(x,y,130,47,'#051020dd',11)
 slab(x+9,y+9,40,27,ready?c:'#435568',6)
 txt(key,x+29,y+24,key.length>2?13:16,ink,'center',900)
 txt(name,x+85,y+24,17,ready?snow:gr,'center',800)
 slab(x,y+44,max(2,119*clamp(k)),3,c,1)
}
function hudStatic(){
 let hp=p.hp/maxHP(),lowHp=hp<.36,hcol=lowHp?pink:mint
 slab(33,31,298,60,ink,12)
 slab(42,31,66,60,pink,12)
 let num=run.type==='infinite'?run.step+1:wave+1
 txt(fmt(num),72,63,34,snow,'center',900)
 txt(pal.name,121,52,21,snow)
 txt((wave%3===2?'首领战':'第 '+pack+' / '+(encounter.length-1)+' 波')+'   ·   '+encounter[0],121,77,15,gr)
 txt(String(run.score).padStart(7,'0'),40,119,25,snow,'left',700,true)
 if(opts.fps)txt(fps+' FPS',196,119,16,mint,'left',600,true)
 if(echoClock>0){
 slab(35,231,154,32,'#041d2ad9')
 txt('影分身  '+echoClock.toFixed(1)+' s',50,247,17,mint)
 slab(35,263,146*echoClock/4.1,3,mint,1)
 }
 if(combo>1){
 txt(combo+' ×',40,176,48,combo>6?yellow:snow,'left',900,true)
 txt('连破',125,181,19,snow,'left',900,true)
 slab(38,207,138,4,ink,2);slab(38,207,clamp(comboT/3.36)*138,4,yellow,2)
 }
 let boss=mob.find(e=>e.boss&&!e.dead)
 if(boss){
 let w=min(578,cw*.38)
 slab(mx-w*.5-14,31,w+28,58,ink,14)
 txt(boss.name,mx-w*.5+13,52,19,snow)
 txt((boss.seals?'护盾  × '+boss.seals+'    ':boss.phase===3?'焚城  /  ':boss.phase===2?'狂暴  /  ':'')+ceil(boss.hp)+'  /  '+boss.max,mx+w*.5-9,52,17,boss.phase>=2?yellow:snow,'right')
 slab(mx-w*.5,70,w,10,'#542432',4)
 slab(mx-w*.5,70,max(1,w*boss.hp/boss.max),10,boss.seals?yellow:boss.phase>=2?'#ff9736':pink,4)
 }
 radar()
 let y=ch-117
 slab(31,y+13,328,74,ink,17)
 txt(ceil(p.hp),62,y+43,43,hcol,'left',900)
 txt('/ '+maxHP(),151,y+48,20,snow)
 txt(p.shield?'护盾在线':'生命值',322,y+45,16,snow,'right')
 slab(50,y+67,275,11,'#344557',4);slab(50,y+67,max(2,hp*275),11,hcol,4)
 for(let i=1;i<10;i++)segment(50+27.5*i,y+78,54+27.5*i,y+67,ink,1.7)
 let d=maxDash()
 for(let i=0;i<d;i++){
 let r=176/d
 slab(53+r*i,y-10,r-5,12,ink,4)
 slab(54+r*i,y-9,max(1,(r-7)*clamp(p.dash-i)),10,p.dash>=i+1?mint:'#689399',4)
 }
 txt('SHIFT  冲刺',239,y-3,16,snow,'left',700,true)
 let w=weapons[gunSlot]
 slab(cw-310,y+14,281,74,ink,17)
 txt(w.name,cw-275,y+43,27,snow)
 txt(w.kind,cw-190,y+45,16,gr)
 txt('∞',cw-64,y+49,40,w.tint,'right')
 for(let i=0;i<3;i++){
 slab(cw-287+i*78,y+68,71,9,i===gunSlot?w.tint:'#375063',4)
 }
 txt('Q 追敌     1 / 2 / 3 切枪',cw-58,y-3,16,snow,'right',700,true)
 ability(mx-199,y+36,'右键','闪斩',p.cut<.03,1-p.cut/.56)
 ability(mx-64,y+36,'E',p.energy>=100?'千刃':floor(p.energy)+'%',p.energy>=100,p.energy*.01,true)
 ability(mx+71,y+36,'空格','二段跳',p.jumps>0,p.jumps/2)
 if(express&&express.t<.8){
 let z=abs(p.pos[express.across]-express.track),danger=z<2.4&&p.pos.y<2
 let left=(35+p.pos[express.along]*express.sign)/48-express.t
 let step=abs(dirs(p.yaw)[express.across])>.707?'W / S':'A / D'
 let word=danger?'列车 '+(left>0?left.toFixed(1)+'s':'通过中')+'　·　二段跳或 '+step+' 躲避':'轨道净空　·　可引敌上轨'
 slab(mx-182,ch-148,364,38,danger?'#c8221bef':'#072021df',10)
 txt(word,mx,ch-129,18,danger?snow:mint,'center',800)
 if(danger)slab(mx-182,ch-112,354*clamp(1-left/3),4,yellow,1)
 }else if(noticeT>0){
 cx.globalAlpha=clamp(noticeT*3)
 let nw=max(270,notice.length*18+42)
 slab(mx-nw*.5,ch-143,nw,35,'#040f1cbf',9)
 txt(notice,mx,ch-125,18,snow,'center',700)
 cx.globalAlpha=1
 }
 if(bigTimer>0){
 cx.globalAlpha=clamp(bigTimer*2)
 txt(bigLabel,mx,149,30,snow,'center',900,true)
 cx.globalAlpha=1
 }
}
function drawHud(){
 normHud();lockTarget=aimed(aim,opts.assist*.019)
 edgeFX();tags();hudStatic();reticle()
}

