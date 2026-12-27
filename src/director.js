let propsG=group(scene),cacheProps={}
function prop(id){
 if(!cacheProps[id]){
 let b=new Build()
 if(id==='barrel'){
 b.cyl(black,0,0,0,.56,1.64,10)
 b.cyl(red,0,0,0,.591,1.29,10)
 for(let s of [-1,1]){
 b.cyl(steel,0,s*.694,0,.629,.169,10)
 b.cyl(hell,0,s*.454,0,.602,.073,10,0,0,0,true)
 }
 for(let j=0;j<8;j++){let a=j*TAU/8;b.b(black,sin(a)*.595,0,cos(a)*.595,.15,.49,.056,0,a,.36)}
 }else if(id==='pad'){
 b.cyl(black,0,.009,0,1.82,.163,12)
 b.ring(ice,0,.136,0,1.58,.035,PI/2,0,0,true,24)
 for(let j=0;j<3;j++)for(let s of [-1,1])b.e(ice,s*.36,.117,(j-1)*.53,.94,.042,.13,0,-s*.52)
 }else{
 let col=id==='hp'?jade:hell
 b.ring(col,0,0,0,.428,.044,0,0,0,true,12)
 if(id==='hp'){b.e(col,0,0,0,.174,.571,.164);b.e(col,0,0,0,.571,.174,.164)}
 else b.ball(col,0,0,0,.18,.35,.18,true)
 }
 cacheProps[id]=b.done()
 }
 let o=cacheProps[id].clone();propsG.add(o);return o
}
function resetProps(){
 propsG.clear();crates.length=pads.length=loot.length=0
 for(let [x,z] of [[-13,4],[12,-2],[-5,-13],[6,14]]){
 let root=prop('barrel');root.position.set(x,.822,z)
 crates.push({root,pos:root.position,r:.803,isBox:true})
 }
 for(let [x,z] of [[-15,-10],[15,10]]){
 let root=prop('pad');root.position.set(x,.014,z);pads.push({root,pos:root.position,timer:0})
 }
}
function detonate(box){
 box.dead=true;propsG.remove(box.root)
 sound('explode');blast(box.pos,orange,1.72);ring(box.pos,orange,7);hitShake(.129)
 for(let e of mob)if(isLive(e)&&e.pos.distanceTo(box.pos)<7.6)damage(e,166,'barrel')
}
function drop(pos,id){
 let root=prop(id)
 root.position.copy(pos);root.position.y=.96
 loot.push({root,pos:root.position,col:id==='hp'?jade:hell,id,t:0})
}
function pickups(dt){
 for(let i=loot.length-1;i>=0;i--){
 let o=loot[i];o.t+=dt;o.root.rotation.y=o.t*2.8
 let v=targetBody().sub(o.pos),dist=v.length()
 if(dist<(rank('magnet')?19:5.32)||clearDelay>=0)o.pos.addScaledVector(v.normalize(),dt*17)
 else o.pos.y=1+.21*sin(o.t*4)
 if(dist<1.14||o.t>18){
 if(dist<1.14){
 if(o.id==='hp'){heal(19);floatText(o.pos,'+19','#66ffba')}
 else{addEnergy(16);floatText(o.pos,'⚡ +16','#ffcc77')}
 sound('pick')
 }
 propsG.remove(o.root);loot.splice(i,1)
 }
 }
}
function fire(e,target,speed=11,damage=12,r=.286,col=e.color,src=null){
 let pos=(src||e.pos).clone(),vel=target.clone().sub(pos).normalize().multiplyScalar(speed)
 shots.push({owner:e,pos,vel,r,color:col,damage,impact:min(190,damage*8+42),life:7})
 burst(pos,col,1.78);sound('enemy')
}
function fan(e,num,angle,velocity,damage,col=e.color){
 let dir=e.target.clone().sub(e.pos).normalize()
 for(let i=0;i<num;i++){
 let a=i-(num-1)*.5
 fire(e,e.pos.clone().add(dir.clone().applyAxisAngle(UP,a*angle)),velocity,damage,.313,col)
 }
}
function orbit(e,n,speed,offset=0){
 let y=clamp((targetBody().y-e.pos.y)/max(9,targetBody().distanceTo(e.pos)),-.65,.12)
 for(let j=0;j<n;j++){
 let a=j*TAU/n+offset
 fire(e,e.pos.clone().add(V(sin(a),y,cos(a))),speed,12,.258,j%2?hell:e.color)
 }
}
function shockwave(e,r=1,v=11){
 let pos=e.pos.clone();pos.y=.25
 shots.push({type:'wave',owner:e,r,color:e.color,pos,life:4.6,v,damage:17})
 sound('explode')
}
function mine(e,at,r,life=1.26){
 at.y=.07;shots.push({type:'mine',owner:e,r,pos:at,life,max:life,damage:19,color:ill})
}
function bullets(dt){
 let body=targetBody()
 for(let i=shots.length-1;i>=0;i--){
 let a=shots[i];a.life-=dt
 if(a.dead){shots.splice(i,1);continue}
 let d=hypot(p.pos.x-a.pos.x,p.pos.z-a.pos.z)
 if(a.type==='wave'){
 a.r+=a.v*dt
 if(!a.passed&&abs(a.r-d)<.68&&p.pos.y<.74){
 a.passed=true
 if(p.parry>0)reflectHit(a.owner,body,143);else hurt(a.damage,a.pos,'震荡环')
 }
 }else if(a.type==='mine'){
 if(a.life<=0){
 let top=a.pos.clone().add(V(0,25,0));beam(a.pos,top,ill,1.34,.287);lightning(a.pos,top,hell,.392,.39);blast(a.pos,ill,1.61)
 if(d<a.r)hurt(a.damage,a.pos,'落雷')
 }
 }else{
 a.pos.addScaledVector(a.vel,dt)
 let near=a.pos.distanceTo(body)
 if(p.parry>0&&near<3.66&&a.vel.dot(a.pos.clone().sub(body))<0){
 reflectHit(a.owner,a.pos.clone(),a.impact);a.dead=true
 }else if(d<.516+a.r&&a.pos.y>p.pos.y-a.r&&a.pos.y<eye.y+.2+a.r){
 if(hurt(a.damage,a.owner?.pos||a.pos,a.owner?.name||'流弹'))sparks(a.pos,ill,8)
 a.dead=true
 }else if(a.pos.y<.11||abs(a.pos.x)>55||abs(a.pos.z)>55){
 if(a.pos.y<.11)sparks(a.pos,a.color,4,4);a.dead=true
 }
 }
 if(a.dead||a.life<=0)shots.splice(i,1)
 }
}
function begin(e,attack,wind,area=0){
 e.attack=attack;e.wind=e.prep=wind;e.target=targetBody();e.area=area;e.pattern++
 if(attack==='sweep'||attack==='laser'||attack==='slam'||attack==='dive')sound('danger')
 else sound('charge')
 if(attack==='laser'){
 let d=e.target.clone().sub(e.pos).normalize()
 e.target.addScaledVector(d,12)
 }
 if(attack==='slam')e.target.copy(e.pos)
 if(attack==='dive')e.start=e.pos.clone()
}
function pickAttack(e,d){
 let n=e.pattern,hard=e.phase>=2
 if(shielded(e)){begin(e,e.kind==='dragon'?'fan':'laser',1.16);e.cool=2.4;return}
 switch(e.kind){
 case 'wasp':case 'blade':if(d<(e.kind==='blade'?3.91:3.14))begin(e,'cut',.49);break
 case 'drone':begin(e,'burst',.57);break
 case 'snipe':begin(e,'laser',1.14);break
 case 'brute':begin(e,'fan',.78);break
 case 'lord':
 if(n%4===0)begin(e,'dive',1.07,4.76)
 else if(n%4===2)begin(e,'slam',.89,5.67)
 else if(d<5.8)begin(e,'cut',.56)
 else begin(e,'fan',.61)
 break
 case 'halo':
 if(n%4===0)begin(e,'circle',.79)
 else if(n%4===2)begin(e,'mines',.47)
 else begin(e,'laser',hard?.635:.85)
 break
 case 'dragon':
 if(e.phase===3&&n%2===1)begin(e,'sweep',1.04)
 else if(n%5===0)begin(e,'fan',.73)
 else if(n%5===1)begin(e,'mines',.52)
 else if(n%5===2)begin(e,'dive',1.31,5.7)
 else if(n%5===3)begin(e,'circle',.62)
 else begin(e,'laser',.93)
 break
 }
}
function attack(e){
 let at=targetBody(),d=at.distanceTo(e.pos),hard=e.phase>=2
 e.swing=1;e.cool=e.boss?(hard?.54:.85):e.kind==='drone'?rr(1.65,2.35):e.kind==='snipe'?2.18:e.kind==='brute'?1.76:1.17
 e.cool*=[1.16,1,.684][difficulty]/(1+.12*min(6,floor(run.step/9)));if(shielded(e))e.cool=1.94
 switch(e.attack){
 case 'cut':
 if(d<(e.boss?5.91:4.11)){
 if(p.parry>0){reflectHit(e,eye.clone(),172);e.stun=.69}
 else hurt(e.boss?21:13,e.pos,e.name)
 }
 sound('blade');beam(e.pos.clone(),e.target.clone(),ill,.16,.155)
 break
 case 'burst':fire(e,e.target,11+level*1.41,12,.319);break
 case 'fan':
 fan(e,e.boss?(hard?11:7):5,e.boss?.153:.134,e.boss?15.1:12,14)
 if(e.kind==='dragon'&&hard)orbit(e,22,8,e.t)
 break
 case 'circle':
 orbit(e,hard?32:24,10,e.t)
 if(hard||e.kind==='dragon')orbit(e,16,6,e.t+.39)
 fan(e,3,.16,13,13);break
 case 'sweep':{
 let v=at.clone().sub(e.pos)
 e.sweepYaw=atan2(-v.x,-v.z);e.sweepRange=max(8,hypot(v.x,v.z))
 e.sweepSide=random()<.5?-1:1;e.sweepStart=e.t;e.deflected=false
 sweep(e,0);sound('boss');break}
 case 'laser':{
 let to=e.target.clone(),from=e.pos.clone(),line=new T.Line3(from,to)
 let a=line.closestPointToPoint(at,true,V())
 beam(from,to,violet,.316,.172);beam(from,to,white,.163,.225);burst(a,violet,2.33);sound('gun2')
 if(a.distanceTo(at)<1.06){if(p.parry>0)reflectHit(e,a,224);else hurt(19,from,'锁定光束')}
 break}
 case 'mines':{
 let center=p.pos.clone()
 mine(e,center.clone(),3.63)
 for(let i=0;i<(hard?9:5);i++){
 let a=i*2.4+e.t,d=rr(5,13)
 let q=center.clone().add(V(d*sin(a),0,d*cos(a)));q.x=clamp(q.x,-21,21);q.z=clamp(q.z,-21,21)
 mine(e,q,3.17,1.36+i*.083)
 }
 break}
 case 'dive':case 'slam':{
 let range=hypot(p.pos.x-e.target.x,p.pos.z-e.target.z)
 if(range<e.area&&p.pos.y<2.64){
 if(p.parry>0)reflectHit(e,eye.clone(),208);else hurt(23,e.pos,e.name)
 }
 let at=e.target.clone();at.y=.31
 blast(at,lava,2.15);shockwave(e,e.area,12)
 if(hard)orbit(e,18,9)
 hitShake(.18);break}
 }
}

function dragonMove(e,dt){
 let hard=e.phase>=2
 if((e.wind<=0||e.attack!=='dive')&&!e.beamEnd){
 let ang=e.t*(hard?.57:.405)-.38
 let x=16*sin(ang),z=-14*cos(ang*1.17),y=6+2.6*sin(ang*1.77)
 let step=V(x,y,z).sub(e.pos)
 e.pos.addScaledVector(step,min(1,dt*(hard?12:10)/max(.01,step.length())))
 }
 let sep=e.pos.clone().sub(eye),gap=sep.length()
 if(gap<6.42){if(gap<.01)sep.set(0,1,0);e.pos.copy(eye).addScaledVector(sep.normalize(),6.42);e.pos.y=max(e.pos.y,2.69)}
 if(e.trail[0].distanceTo(e.pos)>.29){
 e.trail.unshift(e.pos.clone());e.trail.pop()
 }
 let i=0,prev=e.pos
 for(let j=0;j<e.links.length;j++){
 let o=e.links[j],len=(1.34-j*.045)*1.586
 while(i<e.trail.length-1&&e.trail[i].distanceTo(prev)<len)i++
 let q=e.trail[i]
 o.position.copy(q).sub(prev).normalize().multiplyScalar(len).add(prev)
 o.lookAt(prev);prev=o.position;o.visible=o.position.distanceTo(eye)>1.65*o.scale.x
 }
}
function enemyStep(e,dt){
 if(e.dead)return
 if(e.born>0){
 e.born-=dt
 if(e.born>.38)return
 let f=1-clamp(e.born/.38)
 e.root.visible=true;e.root.scale.setScalar(e.scale*(1-(1-f)**3))
 if(e.links)for(let o of e.links)o.visible=true
 if(e.born<=0){sparks(e.pos,e.color,9);ring(e.pos,e.color,e.r*2,.26,true)}
 }
 let u=p.pos.clone().sub(e.pos);u.y=0
 let d=u.length();u.normalize()
 let side=V(-u.z,0,u.x)
 let t=dt*(e.frost>0&&!e.boss?.61:1)
 e.t+=t;e.cool-=t;e.hurt=max(0,e.hurt-dt);e.flash-=dt;e.frost-=dt;e.stun-=t;e.swing=max(0,e.swing-t*3.7)
 tintActor(e,e.hurt>.047)
 if(e.master){sealStep(e);return}
 if(e.boss)bossUpdate(e,t)
 if(e.stun<=0&&e.born<=0){
 if(e.wind>0){
 e.wind-=t
 if(e.attack==='dive'){
 let k=1-clamp(e.wind/e.prep),h=e.kind==='dragon'?2.69:e.y
 let a=clamp((k-.29)*1.42)
 e.pos.lerpVectors(e.start,e.target,a);e.pos.y=lerp(e.start.y,h,a)+sin(k*PI)*(e.kind==='dragon'?4.7:4.28)
 }else if(e.attack==='burst'||e.attack==='fan'||e.attack==='cut'){
 if(e.wind>e.prep*.24||e.attack==='cut'){
 e.target=targetBody()
 if(difficulty===2&&e.attack!=='cut')e.target.addScaledVector(p.vel.clone().setY(0),min(.51,d/23))
 }
 }
 if(e.wind<=0)attack(e)
 }else if(e.cool<=0&&!e.beamEnd)pickAttack(e,d)
 }
 if(e.kind==='dragon')dragonMove(e,t)
 else if(e.stun<=0&&e.wind<=0&&e.born<=0){
 let a=e.t*1.26+e.sway,strafe=e.dir*.63*cos(a*.8),f=1
 if(e.flying){
 let yy=e.y+sin(a)*.69
 if(e.kind==='wasp'){yy=lerp(yy,1.52,clamp(1-d*.1));strafe*=.45}
 else{
 let keep=e.kind==='snipe'?19:e.kind==='halo'?12.1:11.4
 f=clamp((d-keep)*.27,-.84,1)
 strafe*=1.73
 }
 e.pos.y=damp(e.pos.y,yy,3.8,t)
 }else{
 if(e.kind==='brute')f=clamp((d-8)*.33,-.52,1)
 else{f=clamp((d-(e.boss?3.56:2.18))*.64,-1,1);strafe*=.33}
 e.pos.y=e.y
 }
 e.pace=abs(f)
 e.pos.addScaledVector(u,f*e.v*t).addScaledVector(side,strafe*e.v*t)
 }else e.pace=0
 if(e.kind!=='dragon'){
 if(e.knock.lengthSq()>.01){e.knock.y=0;e.pos.addScaledVector(e.knock,t);e.knock.multiplyScalar(exp(-t*6.2))}
 if(e.attack!=='dive'||e.wind<=0){
 for(let other of mob){
 if(other===e||other.dead||other.born>.3)continue
 let diff=e.pos.clone().sub(other.pos),l=diff.length(),ld=e.r+other.r+.266
 if(l<ld&&l>.01){diff.y=0;e.pos.addScaledVector(diff.normalize(),min(1,t*4)*(ld-l))}
 }
 if(d<e.r+1.13)e.pos.addScaledVector(u,-(e.r+1.13-d))
 }
 e.pos.x=clamp(e.pos.x,-21.1,21.1);e.pos.z=clamp(e.pos.z,-21.1,21.1)
 }
 e.root.position.copy(e.pos)
 if(e.flying){
 let target=e.wind>0&&e.attack==='laser'?e.target:targetBody()
 e.root.lookAt(target);e.root.rotateZ(sin(e.t*1.66+e.sway)*(e.kind==='dragon'?.19:.097))
 }else e.root.rotation.y=atan2(u.x,u.z)
 animateActor(e,e.t)
}
function spawnAround(kind,wait=.5,index=-1){
 let a=-p.yaw+rr(-1.13,1.13),x,z
 for(let i=0;i<10;i++){
 let dist=rr(11,20.2)
 x=clamp(p.pos.x+sin(a)*dist,-20.2,20.2);z=clamp(p.pos.z-cos(a)*dist,-20.2,20.2)
 if(hypot(x-p.pos.x,z-p.pos.z)>9&&mob.every(m=>m.dead||hypot(m.pos.x-x,m.pos.z-z)>2.89))break
 a+=2.4
 }
 return enemy(kind,x,z,null,wait)
}
const encounters=[
 ['第一滴雨','DDW','WDBW','BBDSW'],
 ['追猎','SBDD','WWBBDS','TBDWDS'],
 ['赤鬼','L'],
 ['雨幕穿行','TTDB','SBWWDS','SDBTWWBD'],
 ['霓虹伏击','SDSBWW','BTDDBB','WTTSBWSDB'],
 ['百目','H'],
 ['风暴眼','BTSDWBD','TTWWBSWB','SDDBBWTSTS'],
 ['破晓前夜','TTBBBSS','DSSWTTBWW','BBTSDWBDTSS'],
 ['逆鳞','R']
]
const codeType={W:'wasp',B:'blade',S:'snipe',D:'drone',T:'brute',L:'lord',H:'halo',R:'dragon'}
let pack=0,queue=[],roomTime=0,phaseT=0,roomKills=0,encounter
function schedulePack(){
 let list=encounter[++pack]
 for(let i=0;i<list.length;i++)queue.push({kind:codeType[list[i]],time:roomTime+i*(pack===1?.29:.42),index:i})
}
function resolveWave(){
 let i=run.step
 if(run.type==='dragon')return 8
 if(run.type==='boss')return 2+(i%3)*3
 return i%9
}
function nextFight(resetView=false){
 wave=resolveWave();let zone=floor(wave/3)
 if(level!==zone||!deck)loadZone(zone)
 clearActors();resetProps();express=null;expressGroup.clear();expressDue=3.44
 if(resetView||run.type!=='story'&&run.type!=='infinite'||wave%3===0||wave%3===2){
 p.pos.set(0,0,13);p.yaw=0;p.pitch=wave===8?.175:wave===5?.114:.041
 p.vel.set(0,0,0)
 }else if(abs(p.pos.x)>12||abs(p.pos.z)>12){p.pos.set(0,0,12);p.yaw=0;p.pitch=.06}
 else {p.pos.y=0;p.pitch=.038}
 p.ground=true;p.vel.set(0,0,0);p.jumps=2;p.cut=p.dashT=p.parry=p.fire=0;p.dash=maxDash();p.ifr=1.02;p.shield=rank('shield')?1:0
 eyeNow();aim.copy(dirs(p.yaw,p.pitch))
 encounter=encounters[wave];pack=0;roomTime=0;queue=[];clearDelay=-1;phaseT=0;roomKills=run.kills
 run.hpScale=([.79,1,1.27][difficulty])*(1+floor(run.step/9)*.73)*(run.type==='dragon'?1.18:1)
 activeWave=true;combo=comboT=parryT=slowT=freeze=shake=flash=cutBuf=fireBuf=jumpIntent=dashIntent=stampT=skillTime=slashAnim=slide=hurtTime=earnT=hitmark=0
 bigLabel=pal.name+'   /   '+encounter[0];bigTimer=1.8
 noticeT=0
 if(wave===0&&run.step===0){
 pack=1
 let a=enemy('drone',0,1,2.29,.23);a.cool=.45
 enemy('drone',-5.83,-1.41,3.57,1.19)
 enemy('wasp',6.4,-4,2.24,1.84)
 status('按住左键开火   ·   红弹贴近时按右键',5.6)
 }else if(wave%3===2){
 pack=1
 let e=enemy(codeType[encounter[1]],0,wave===8?-12:-8,null,.38)
 if(e.kind==='dragon'){e.pos.z=-12;e.pos.y=7.5}
 status(['落地冲击环可以跳过','侧移躲开瞄准线','瞄准龙头  ·  近身炮弹可以弹反'][zone],3.36)
 }else schedulePack()
 syncCamera(1);pose(0)
}
function clearActors(){
 echoClock=0;if(echoGirl)echoGirl.visible=false
 for(let e of mob)removeEnemy(e)
 mob.length=shots.length=floats.length=fx.length=0
}
function director(dt){
 roomTime+=dt
 if(clearDelay>=0){
 clearDelay-=dt
 if(clearDelay<=0){activeWave=false;reward();return}
 }else{
 let remaining=mob.filter(e=>!e.dead).length
 if(!queue.length&&pack<encounter.length-1&&remaining<=(pack===1&&wave===0?0:1)){phaseT+=dt;if(phaseT>.65){schedulePack();phaseT=0}}
 while(queue.length&&roomTime>=queue[0].time){let a=queue.shift();spawnAround(a.kind)}
 if(!mob.some(e=>!e.dead)&&!queue.length&&pack>=encounter.length-1){
 clearDelay=wave%3===2?1.29:.94;shots.length=0;p.ifr=2;bigLabel='区域肃清';bigTimer=1.4;sound('ready')
 }
 }
 for(let e of mob)enemyStep(e,dt)
 for(let i=mob.length-1;i>=0;i--)if(mob[i].dead)mob.splice(i,1)
 trainStep(dt);bullets(dt);pickups(dt)
}

function breakPhase(e){
 e.phase=2;sound('boss');ring(e.pos,ill,12,.68,true)
 e.wind=0;e.cool=.81;e.stun=0
 if(e.kind==='lord'){
 e.pattern=2
 status('赤鬼拔刀  ·  挥刀弹反可打断斩击',3.2)
 shockwave(e);orbit(e,16,9,.18)
 for(let i of [-1,1]){let k=spawnAround('blade',.38);k.hp=k.max=117}
 }else if(e.kind==='dragon'){
 status('龙锁展开  ·  摧毁三座金色龙锁解除护盾',4)
 e.seals=3
 for(let j=0;j<3;j++){
 let a=j*TAU/3+.2
 let q=enemy('anchor',sin(a)*14,-cos(a)*14,2.76,.489)
 q.master=e;q.angle=a;q.cool=.6+j*.53
 }
 e.pattern=0
 }else{
 e.seals=3
 status('天轮展开  ·  瞄准环绕首领的浮游眼',4)
 for(let j=0;j<3;j++){
 let a=j*TAU/3,q=enemy('satellite',e.pos.x+6.1*cos(a),e.pos.z+5*sin(a),e.pos.y,.38)
 q.master=e;q.angle=a;q.cool=.52+j*.66
 }
 }
}
function sealStep(e){
 if(e.kind==='satellite'){
 let t=e.t*.86+e.angle
 e.pos.set(e.master.pos.x+cos(t)*5.44,e.master.pos.y+sin(t)*3.33,e.master.pos.z+sin(t)*4.37)
 }else e.pos.y=2.45+.39*sin(e.t*2)
 if(e.cool<0&&e.born<=0){
 let target=targetBody()
 if(e.kind==='satellite')fire(e,target,11.7,11,.247)
 else mine(e,target,2.54,1.5)
 e.cool=e.kind==='anchor'?4.1:2.97
 }
 e.root.position.copy(e.pos);e.root.lookAt(eye)
}
function finalPhase(e){
 e.phase=3;e.wind=0;e.cool=.82;e.stun=0;e.pattern=3
 e.hazard=.66;slowT=.33;praise('烛 龙  ·  焚 城',1.46)
 status('侧移躲避龙息  ·  跨过火环',3)
 sound('boss');ring(e.pos,lava,11,.73,true)
}
function sweep(e,dt){
 let k=clamp((e.t-e.sweepStart)/1.92)
 let d=dirs(e.sweepYaw+e.sweepSide*lerp(-.845,.845,k))
 let at=e.pos.clone();at.y=1.12
 at.addScaledVector(d,39)
 let a=e.pos.clone();a.y-=1.2
 at.y=lerp(a.y,1.08,39/e.sweepRange)
 let end=at.clone()
 if(end.y<.13)end.lerp(a,(.13-end.y)/(a.y-end.y))
 e.beamEnd=end
 if(k>.09&&k<.98){
 let pt=new T.Line3(a,end).closestPointToPoint(targetBody(),true,V())
 if(pt.distanceTo(targetBody())<1.14){
 if(p.parry>0&&!e.deflected){reflectHit(e,pt,228);e.deflected=true}
 else if(!e.deflected)hurt(19,e.pos,'龙息')
 }
 if(random()<dt*23)sparks(end,hell,7,8)
 }
 if(k>=1||e.deflected)e.beamEnd=null
}
function bossUpdate(e,t){
 if(e.phase===1&&e.hp<=e.max*(e.kind==='dragon'?.687:.585))breakPhase(e)
 if(e.phase===2&&e.kind==='dragon'&&e.hp<=e.max*.31)finalPhase(e)
 if(e.phase===3&&e.kind==='dragon'&&(e.hazard-=t)<=0){
 shockwave(e,.79,10);e.hazard=4.06
 }
 if(e.beamEnd)sweep(e,t)
 if(e.kind==='halo'&&e.phase>=2&&!e.seals&&(e.anger-=t)<=0){
 orbit(e,18,9,e.t);e.anger=2.66
 }
}

let express=null,expressDue=0,expressGroup=group(scene),expressModel,marker
function freight(){
 let b=new Build()
 for(let j=0;j<3;j++){
 let x=-3.5-j*7.11
 b.b(black,x,1,0,7,1.65,3.44)
 b.b(0x933128,x,1.9,0,6.87,.241,3.37)
 b.b(steel,x,.343,0,6.74,.34,3.59)
 b.b(black,x,1.356,0,6.89,.92,3.59)
 b.e(lava,x,.781,0,6.949,.12,3.622)
 b.e(hell,x,.28,0,6.81,.071,3.616)
 for(let i=-2;i<=2;i++){
 b.b(steel,x+i*1.18,1.359,0,.995,.648,3.6)
 b.e(0xff9342,x+i*1.18,1.411,0,.896,.412,3.617)
 }
 }
 b.b(white,-.26,1.017,0,.67,1.72,3.677,0,0,.36)
 b.b(black,-.07,1.356,0,.448,.686,3.79,0,0,.36)
 b.e(hell,.246,.784,0,.35,.11,3.326)
 b.e(0xff2518,.076,1.355,0,.19,.123,3.795,0,0,.36)
 for(let i=0;i<3;i++)b.e(lava,-22.8,.43,-1.35+i*1.35,4,.095,.16)
 let t=b.done()
 for(let s of [-1,1])light(t,hell,.444,.831,s*1.34,4,2,1)
 return t
}
function trainStart(){
 expressModel??=freight()
 let along=wave===1?'x':wave===4?'z':random()<.5?'x':'z',across=along==='x'?'z':'x',sign=p.pos[along]<0?1:-1
 let track=clamp(p.pos[across]+p.vel[across]*.229,-19,19)
 express={track,along,across,sign,t:-2.08,hits:new Set(),head:-35*sign}
 expressModel.position[across]=track;expressModel.position[along]=-35*sign
 expressModel.rotation.y=along==='x'?(sign<0?PI:0):-sign*PI/2
 marker??=plane(null,basic(0xff1f15,{transparent:true,opacity:.19,depthWrite:false}),45,4.16,0,.044,0,0,-PI/2)
 marker.rotation.y=along==='x'?0:PI/2
 marker.position[across]=track;marker.position[along]=0
 expressGroup.add(marker,expressModel)
 sound('danger')
}
function trainStep(dt){
 if(!express){
 if(clearDelay<0&&roomTime>=expressDue&&wave%3===1)trainStart()
 return
 }
 let a=express;a.t+=dt
 if(a.t<0){marker.material.opacity=.14+.26*(.5+.5*cos(a.t*13))}
 else{
 if(a.t<dt){sound('boss');sound('dash');hitShake(.117)}
 a.head=(-35+a.t*48)*a.sign;expressModel.position[a.along]=a.head
 let check=(pos,w)=>abs(pos[a.across]-a.track)<1.86+w&&(a.head-pos[a.along])*a.sign>=-w&&(a.head-pos[a.along])*a.sign<=21.5+w
 if(!a.hits.has(p)&&check(p.pos,.27)&&p.pos.y<2.04){
 a.hits.add(p);hurt(26,expressModel.position,'磁轨列车')
 }
 for(let e of mob)if(isLive(e)&&!a.hits.has(e)&&check(e.pos,.6*e.r)&&e.pos.y-e.r<2.04){
 a.hits.add(e);damage(e,260,'train');if(e.dead)praise('借 刀 杀 敌')
 }
 if(a.t>1.91){expressGroup.clear();express=null;expressDue=roomTime+3.72}
 }
}
function trainEffects(){
 let a=express
 if(!a)return
 let hz=a.t<0?min(1,.4+(2+a.t)*.31):.67
 for(let s of [-1,1]){
 let l=V(0,.082,0),r=l.clone()
 l[a.along]=-22;r[a.along]=22
 l[a.across]=r[a.across]=a.track+2.07*s
 rayDraw(l,r,lava,.13,hz);rayDraw(l.clone().add(V(0,.21,0)),r.clone().add(V(0,.21,0)),hell,.036,hz)
 }
 if(a.t<0)for(let i=0;i<9;i++){
 let l=V(0,.088,0);l[a.across]=a.track;l[a.along]=(i*5-21+((a.t+3)*7%5))*a.sign
 for(let s of [-1,1]){
 let r=l.clone();r[a.along]-=1.31*a.sign;r[a.across]+=1.34*s
 rayDraw(l,r,hell,.096,hz)
 }
 }
}

