const types={
 anchor:{name:'龙锁',life:153,r:1.38,y:2.24,v:0,flying:true,color:hell},
 satellite:{name:'浮游眼',life:96,r:.966,y:2.9,v:0,flying:true,color:violet},
 drone:{name:'鸦眼',life:60,r:.91,y:2.9,v:3.3,flying:true,color:ill},
 blade:{name:'刃卫',life:97,r:.84,y:1.2,v:5.9,color:ill},
 snipe:{name:'隼',life:83,r:1.02,y:5.14,v:3.82,flying:true,color:violet},
 brute:{name:'铳将',life:233,r:1.39,y:1.764,v:2.72,color:hell},
 wasp:{name:'蜂刺',life:34,r:.66,y:2.4,v:7.1,flying:true,color:hell},
 lord:{name:'赤鬼 · 武神',life:2360,r:2.04,y:2.814,v:5.55,boss:true,color:ill},
 halo:{name:'天轮 · 百目',life:3370,r:2.67,y:5.44,v:4.24,flying:true,boss:true,color:violet},
 dragon:{name:'终焉 · 烛龙',life:5630,r:2.74,y:6.6,v:6.93,flying:true,boss:true,color:lava}
}
let uid=0,cursor=null,mouseHeld=false,cutHeld=false,overdrive=0,notice='',noticeT=0,hurtTime=0,hurtDir=0,stamp='',stampT=0,
 hitmark=0,critMark=false,killMark=false,combo=0,comboT=0,floats=[],pauseLock=false,fireBuf=0,cutBuf=0,parryT=0,dirSign=1,speedFX=0,
 skillTime=0,dashIntent=0,jumpIntent=0,lastHurt='',bigLabel='',bigTimer=0,clearDelay=-1,swap=0,earnT=0,lastFire=0
let perks={},activeWave=false
const rank=id=>perks[id]||0
const maxHP=()=>100+rank('shell')*32
const maxDash=()=>2+rank('dash')
const eyeNow=()=>eye.copy(p.pos).addScaledVector(UP,EYE)
const targetBody=()=>p.pos.clone().addScaledVector(UP,1.1)
function status(msg,t=1.46){notice=msg;noticeT=t}
function praise(msg,t=.76){stamp=msg;stampT=t}
function hitShake(strength){shake=max(shake,strength)}
function floatText(pos,text,color,big=false){
 if(floats.length>30)floats.shift()
 floats.push({pos:pos.clone().add(V(rr(-.34,.34),.45,0)),text,color,big,time:.66})
}
function player(){
 return {pos:V(0,0,13),vel:V(),yaw:0,pitch:0,hp:100,energy:0,jumps:2,speed:0,ifr:0,dash:2,dashT:0,dashV:V(),parry:0,cut:0,fire:0,ground:true,step:0,over:0,lock:null,chain:0,drone:0,shield:0,berserk:0,ghost:[],regen:0,mag:0}
}
function addEnergy(n){
 let prev=p.energy;p.energy=min(100,p.energy+n*(1+.32*rank('cell')))
 if(prev<100&&p.energy>=100){sound('ready');status('千刃就绪   ·   按 E 清场',2.35)}
}
function heal(n){
 let v=min(maxHP()-p.hp,n)
 if(v<=0)return
 p.hp+=v;earnT=.28;run.heal+=v
}
function addScore(n){run.score+=round(n*(1+min(30,combo)*.05)*(difficulty===2?1.6:difficulty===0?.72:1))}
function enemy(kind,x,z,y,wait=.37){
 let e=Object.assign(actor(kind),types[kind]),hp=round(e.life*(run?.hpScale||1))
 e.max=hp;e.hp=hp;e.pos=V(x,y??e.y,z);e.root.position.copy(e.pos);e.dir=random()<.5?1:-1
 e.id=++uid;e.born=wait;e.cool=rr(.66,1.55);e.wind=0;e.hurt=0;e.stun=0;e.swing=0;e.knock=V();e.t=0;e.pattern=0;e.sway=rr(0,TAU);e.pace=0;e.spread=0;e.frost=0;e.flash=0
 if(e.boss){e.cool=1.16;e.phase=1;e.seals=0;e.comet=0;e.anger=0;e.hazard=0;e.teleport=0;sound('boss')}
 if(kind==='dragon'){
 e.links=[];e.trail=[]
 for(let j=0;j<20;j++){
 let o=model('link');o.scale.setScalar(1.34-j*.045);foes.add(o)
 o.position.copy(e.pos).add(V(-j*.8,0,-(j+1)*2.2))
 e.links.push(o)
 }
 for(let j=0;j<177;j++)e.trail.push(e.pos.clone().add(V(-j*.278,sin(j*.047)*3.5,-j*.08+3*sin(j*.059))))
 }
 e.root.visible=wait<=.38;if(e.links)for(let o of e.links)o.visible=e.root.visible
 mob.push(e);return e
}
function removeEnemy(e){
 foes.remove(e.root)
 if(e.links)for(let o of e.links)foes.remove(o)
}
function shielded(e){return e?.boss&&e.seals>0}
function isLive(e){return e&&!e.dead&&e.born<=0}
function nearest(origin,d,skip,extra=null){
 let out=null
 for(let e of mob){if(!isLive(e)||shielded(e)||e===skip||extra?.has(e))continue
 let dist=e.pos.distanceTo(origin)
 if(dist<d){d=dist;out=e}}
 return out
}
function kill(e,source){
 if(e.dead)return
 e.dead=true;removeEnemy(e)
 if(e.master&&isLive(e.master)){
 let boss=e.master
 boss.seals=max(0,boss.seals-1)
 if(boss.seals===0){
  boss.stun=1.19;boss.wind=0;boss.cool=1.27;boss.flash=.9
  praise('破 甲   /   追 击',1);slowT=.22;addEnergy(13)
  sparks(boss.pos,hell,28,18);ring(boss.pos,hell,7,.5,true);sound('parry')
 }
 }
 combo++;comboT=3.36
 run.kills++;run.combo=max(run.combo,combo)
 if(source==='blade')run.slices++
 if(e.boss)run.bosses++
 addScore(e.boss?1500:100);addEnergy(source==='ult'?0:source==='blade'?13:9)
 if(source==='blade'){
 p.cut=min(p.cut,.162);heal(4+rank('drain')*3);p.dash=min(maxDash(),p.dash+.46)
 praise(combo>=3?'连 斩  × '+combo:'一 闪',.58)
 }
 if(combo%5===0){createEcho();heal(6);addEnergy(6);praise('连 破   × '+combo)}
 if(e.boss){
 for(let i=0;i<8;i++)blast(e.pos.clone().add(V(rr(-2,2),rr(-1.4,2),rr(-2,2))),i%2?hell:ill,1.25)
 if(e.links)for(let j=0;j<e.links.length;j+=2)blast(e.links[j].position,lava,1)
 slowT=max(slowT,.48);freeze=.078;hitShake(.34);flash=.37
 if(e.kind==='dragon')run.dragons++
 }else{
 blast(e.pos,e.color,min(1.35,e.r));hitShake(.078)
 if(run.kills%6===0||p.hp<38&&random()<.28)drop(e.pos,'hp')
 else if(run.kills%4===0&&p.energy<91)drop(e.pos,'en')
 }
 sound('explode',clamp((e.pos.x-p.pos.x)*.084,-1,1))
 if((rank('nova')||source==='barrel')&&source!=='blast'){
 let range=source==='barrel'?5:3.42+rank('nova')*.81
 ring(e.pos,orange,range,.35);for(let a of mob)if(isLive(a)&&a.pos.distanceTo(e.pos)<range)damage(a,26+rank('nova')*18,'blast')
 }
 if(rank('rush'))p.berserk=2.8
}
function damage(e,n,source,crit=false,point=null){
 if(!isLive(e))return
 if(shielded(e)){if(point&&e.flash<=0){floatText(point,'护盾','#ffc563');e.flash=.61}return}
 let physical=source==='gun'||source==='blade',raw=n*(1+rank('edge')*.23)*(p.hp<41?1+rank('rage')*.55:1)
 if(crit)raw*=1.62+.36*rank('crit')+(gunSlot===2?.32:0)
 if(e.master&&source==='ult')raw*=.28
 if(e.boss&&e.stun>0)raw*=1.35
 if(e.kind==='dragon'&&e.phase===2)raw=min(raw,e.hp-floor(e.max*.31))
 if(e.boss&&e.phase===1)raw=min(raw,e.hp-floor(e.max*(e.kind==='dragon'?.687:.585)))
 raw=round(raw)
 if(raw<=0)return
 let dealt=min(e.hp,raw);e.hp-=raw;run.damage+=dealt;e.hurt=.082;e.flash=.8
 if(source!=='ult')addEnergy(dealt*(e.boss?.03:.022))
 if(physical&&rank('frost'))e.frost=1.36
 if(source==='blade'&&!e.boss)e.stun=max(e.stun,.26)
 if(physical||source==='parry'){
 hitmark=.14;critMark=crit;killMark=e.hp<=0
 if(crit)run.crits++
 sound(crit?'crit':'hit')
 }
 if(opts.dmg)floatText(point||e.pos,raw,crit?'#ffd33f':source==='parry'?'#27fff8':'#ffffff',crit||source==='parry')
 if(e.hp<=0)kill(e,source)
}
function hurt(n,from,label){
 if(p.ifr>0||p.hp<=0||mode!=='play')return false
 if(p.shield>0){p.shield=0;p.ifr=.57;sound('parry');status('护盾已抵消伤害');return false}
 p.ifr=.66;hurtTime=.55;shake=.176;lastHurt=label
 let v=from.clone().sub(p.pos);hurtDir=atan2(v.x,-v.z)+p.yaw
 p.hp=max(0,p.hp-round(n*[.56,1,1.38][difficulty]))
 run.hits++;combo=0;comboT=0;p.regen=4.7
 sound('hurt');addEnergy(5)
 if(p.hp<=0&&rank('revive')&&!run.revived){run.revived=true;p.hp=60;p.ifr=2.2;p.energy=100;status('涅槃   ·   已重生',2);sound('ready')}
 return true
}
function targetInfo(o,d,e,assist=0,lim=120){
 let rel=e.pos.clone().sub(o),a=rel.dot(d);if(a<-.15||a>lim)return
 let d2=max(0,rel.lengthSq()-a*a),r=e.r+assist*max(3,a)
 if(d2>r*r)return
 let dist=max(.21,a-sqrt(max(0,e.r*e.r-d2))),at=o.clone().addScaledVector(d,dist)
 let h=e.flying?0:e.y*.47
 let crit=e.flying?d2<e.r*e.r*.182:at.y>e.pos.y+h*.64
 return {e,dist,at,crit,error:sqrt(d2)/r}
}
function targetEnemy(o,d,e,assist,lim){
 let head=targetInfo(o,d,e,assist,lim)
 if(head||!e.links)return head
 for(let link of e.links){
 let a=targetInfo(o,d,{pos:link.position,r:1.21*link.scale.x,flying:true},assist*.28,lim)
 if(a&&link.visible)return {...a,e,body:true,crit:false}
 }
}
function aimed(d,pad,lim=95){
 let best
 for(let e of mob)if(isLive(e)){
 if(shielded(e))continue
 let a=targetEnemy(eye,d,e,pad,lim)
 if(a&&(!best||a.dist<best.dist))best=a
 }
 return best
}
function chainFrom(e,steps,dam){
 let used=new Set([e]),a=e
 for(let i=0;i<steps;i++){
 let b=nearest(a.pos,12,a,used)
 if(!b)break
 lightning(a.pos,b.pos,ice);damage(b,dam,'chain');used.add(b);a=b
 }
}
function shoot(){
 let w=weapons[gunSlot],rate=(1+.21*rank('rapid'))*(p.berserk>0?1.34:1)
 p.fire+=w.delay/rate
 gunTime=gunSlot===0?.043:.081;kick=1
 hitShake(gunSlot===0?.023:.085);sound('gun'+gunSlot)
 let pellet=w.pellets+(gunSlot===1?rank('split')*3:0),aggregate=new Map()
 run.fired++;let didHit=false
 for(let j=0;j<pellet;j++){
 let spread=w.spread*(j===0&&gunSlot===1?0:1),dir=aim.clone().add(V(rr(-spread,spread),rr(-spread,spread),rr(-spread,spread))).normalize()
 let hits=[],end=91
 if(dir.y<0)end=min(end,-eye.y/dir.y)
 for(let e of mob)if(isLive(e)){let a=targetEnemy(eye,dir,e,(gunSlot===1&&j>0?.005:.019)*opts.assist,end);if(a&&!shielded(e))hits.push(a)}
 if(!hits.length)for(let e of mob)if(shielded(e)){let a=targetEnemy(eye,dir,e,.01,end);if(a)hits.push(a)}
 for(let box of crates)if(!box.dead){
 let a=targetInfo(eye,dir,box,.008,end);if(a)hits.push(a)
 }
 hits.sort((a,b)=>a.dist-b.dist)
 let pierce=gunSlot===2?10:rank('pierce')+1
 for(let a of hits.slice(0,pierce)){
 didHit=true
 if(!(--pierce))end=a.dist
 let prev=aggregate.get(a.e)
 if(prev)prev.count++
 else aggregate.set(a.e,{...a,count:1})
 }
 let to=eye.clone().addScaledVector(dir,end)
 beam(gunTip.clone(),to,w.color,gunSlot===2?.116:gunSlot===1?.018:.032,gunSlot===2?.19:.062)
 if(gunSlot===2)lightning(gunTip,to,w.color,.034,.24)
 if(!hits.length&&end<67&&j<2)sparks(to,hell,5,5)
 }
 if(didHit)run.landed++
 for(let [e,h] of aggregate){
 let {at,crit,count}=h
 sparks(at,crit?hell:w.color,gunSlot===0?5:12,8)
 if(e.isBox){detonate(e);continue}
 if(!isLive(e))continue
 if(gunSlot===0){p.chain=p.lock===e?min(9,p.chain+1):0;p.lock=e}
 let dmg=w.dmg*count*(h.body?.46:1)*(gunSlot===0?1+p.chain*.049:1)*(1+rank('core')*.25)
 if(gunSlot===1&&!e.boss)e.knock.addScaledVector(aim,8*min(1,count*.26))
 damage(e,dmg,'gun',crit,at)
 if(rank('arc')&&run.fired%(gunSlot===0?4:1)===0)chainFrom(e,rank('arc')+1,gunSlot===0?26:41)
 if(rank('split')&&gunSlot!==1){let near=nearest(e.pos,17,e)
 if(near){beam(at,near.pos.clone(),w.color,.048,.13);damage(near,w.dmg*.47*rank('split'),'ricochet')}}
 if(rank('leech')&&crit&&p.mag<=0){heal(2);p.mag=.44}
 }
 if(gunSlot===1&&!p.ground){p.vel.addScaledVector(aim,-8);p.vel.y+=1.1}
 if(rank('bolt')&&run.fired%5===0){
 let e=nearest(eye,40)
 if(e){lightning(eye.clone().add(V(0,2,0)),e.pos,hell,.098);damage(e,72,'bolt');burst(e.pos,hell)}
 }
}

function reflectHit(sender,site,amount=121){
 let e=isLive(sender)?sender:nearest(site,65)
 if(!e)return
 if(shielded(e)){
 let targets=mob.filter(m=>isLive(m)&&m.master===e)
 if(targets.length)e=choice(targets)
 }
 if(e.kind==='lord'){e.stun=.89;e.wind=0;e.cool=1.07;amount*=1.32}
 let first=parryT<=.28;parryT=.52
 if(first){
 slowT=.42;freeze=.049;flash=.17;sound('parry');praise('完 美 弹 反',.77)
 p.dash=min(maxDash(),p.dash+1);p.cut=min(p.cut,.105);p.ifr=.52
 heal(6);addEnergy(20);createEcho();run.parries++;addScore(165);hitShake(.16)
 }
 let a=e.pos.clone()
 lightning(site,a,ice,.137,.26);beam(site,a,white,.071,.19)
 burst(a,ice,5);sparks(site,ice,18,10)
 damage(e,(first?amount:amount*.54)*(1+.62*rank('mirror')),'parry')
 if(rank('mirror'))chainFrom(e,2,48)
}
function cutTarget(){
 let best=null,k=0,reach=8.6+rank('long')*3.6
 for(let e of mob)if(isLive(e)){
 let v=e.pos.clone().sub(eye),d=v.length(),f=v.normalize().dot(aim)
 if(shielded(e)||d>reach+e.r||f<(d<3?.04:.787))continue
 let score=2.8*f-.09*d
 if(score>k){best=e;k=score}
 }
 return best
}
function slash(){
 p.parry=.257+rank('mirror')*.082
 p.cut=.563/(1+rank('blade')*.145)
 slashAnim=1;slashDir*=-1;sound('blade');hitShake(.075)
 let target=cutTarget(),hit=false,point=target?.pos
 let shotsNear=shots.filter(a=>!a.dead&&a.vel&&a.pos.distanceTo(eye)<4.86&&a.vel.dot(a.pos.clone().sub(eye))<0)
 for(let a of shotsNear){reflectHit(a.owner,a.pos.clone(),a.impact);a.dead=true}
 if(target){
 let u=target.pos.clone().sub(p.pos);u.y=0
 let len=max(0,u.length()-max(1.83,target.r+1.1))
 if(len>.2){p.dashT=.103;p.dashV=u.normalize().multiplyScalar(len/.103);speedFX=.14}
 p.ifr=max(.219,p.ifr)
 }
 for(let e of mob){
 if(!isLive(e)||shielded(e))continue
 let v=e.pos.clone().sub(eye),d=v.length(),cosine=v.normalize().dot(aim)
 if(e!==target&&!(d<3.86+e.r&&cosine>-.14)&&!(point&&e.pos.distanceTo(point)<3.37))continue
 if(e.wind>0&&e.wind<.28&&['cut','dive'].includes(e.attack)){
 e.wind=0;e.stun=.83;reflectHit(e,e.pos.clone().lerp(eye,.51),175)
 }else{
 let a=e.pos.clone().add(V(1.83,1*slashDir,-1)),b=e.pos.clone().add(V(-1.83,-1*slashDir,1))
 beam(a,b,ice,.113,.239);sparks(e.pos,ice,18,12)
 damage(e,107+rank('blade')*38,'blade');hit=true
 if(rank('storm'))chainFrom(e,3,51)
 }
 }
 for(let box of crates)if(!box.dead&&box.pos.distanceTo(eye)<4)detonate(box)
 if(hit){freeze=max(.037,freeze);sound('cleave');hitShake(.146)}
}
function ultimate(){
 if(p.energy<100){status('千刃充能  '+floor(p.energy)+'%');return}
 sound('ult');p.energy=0;p.ifr=1.71;cast=.98;slowT=.83;flash=.28;hitShake(.22);freeze=.059
 skillTime=.87;praise('千 刃  ·  天 罚',1.05);run.ults++
 for(let a of shots)if(!a.dead){burst(a.pos,ice);a.dead=true}
 for(let e of mob)if(isLive(e)){
 for(let j=0;j<5;j++){
 let v=V(rr(-4,4),rr(-4,4),rr(-4,4)).normalize().multiplyScalar(5.5)
 let h=e.pos.clone().add(v),k=e.pos.clone().sub(v)
 beam(h,k,j%2===0?ice:0xffffff,rr(.07,.21),.24+j*.086)
 }
 lightning(e.pos.clone().add(V(0,22,0)),e.pos,ice,.29,.52)
 sparks(e.pos,ice,14,12);damage(e,(e.boss?464:275)*(1+.39*rank('tempest')),'ult')
 }
 heal(10+rank('tempest')*10)
}
function dodge(){
 if(p.dash<.998||p.dashT>0)return
 let d=movement();if(d.lengthSq()<.1)d=dirs(p.yaw)
 p.dash--;p.dashT=.142;p.ifr=max(p.ifr,.256);p.dashV=d.multiplyScalar(49);speedFX=.27;slide=1
 sound('dash');hitShake(.057);dashIntent=0
 if(rank('trail')){
 let a=p.pos.clone(),b=a.clone().addScaledVector(d,.143)
 a.y+=.7;b.y+=.7
 beam(a,b,ice,.28,.67)
 let line=new T.Line3(a,b)
 for(let e of mob)if(isLive(e)&&e.pos.distanceTo(line.closestPointToPoint(e.pos,true,V()))<e.r+2.1)damage(e,79,'dash')
 }
}
function movement(){
 let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),r=(keys.KeyD?1:0)-(keys.KeyA?1:0)
 return dirs(p.yaw).multiplyScalar(f).addScaledVector(dirs(p.yaw-PI/2),r).normalize()
}
function control(dt){
 for(let k of ['cut','parry','ifr','mag','berserk','regen'])p[k]=max(0,p[k]-dt)
 p.fire=max(-.006,p.fire-dt)
 p.dash=min(maxDash(),p.dash+dt*(.543+.193*rank('dash')))
 p.yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*2.86
 if(dashIntent>0){dodge();dashIntent-=dt}
 if(jumpIntent>0&&p.jumps>0){
 p.jumps--;p.vel.y=11.88;p.ground=false;jumpIntent=0;sound('jump')
 if(p.jumps===0){ring(p.pos,ice,1.4);sparks(p.pos,ice,8,4)}
 }
 jumpIntent-=dt
 let m=movement(),vel=(9.38+(p.berserk>0?1.51:0))*(1+.15*rank('stride'))
 let blend=p.ground?20:8.2
 p.vel.x=damp(p.vel.x,m.x*vel,blend,dt)
 p.vel.z=damp(p.vel.z,m.z*vel,blend,dt)
 p.vel.y-=dt*28.2
 if(p.dashT>0){
 p.pos.addScaledVector(p.dashV,min(p.dashT,dt));p.dashT=max(0,p.dashT-dt)
 if(p.vel.y<0)p.vel.y=0
 }else p.pos.addScaledVector(p.vel,dt)
 p.speed=hypot(p.vel.x,p.vel.z)
 if(p.pos.y<=0){
 if(!p.ground&&p.vel.y<-5){landing=clamp(-p.vel.y/17);sound('land');hitShake(.045)}
 p.pos.y=0;p.vel.y=0;p.jumps=2;p.ground=true
 }else p.ground=false
 p.pos.x=clamp(p.pos.x,-BOUND,BOUND);p.pos.z=clamp(p.pos.z,-BOUND,BOUND)
 for(let pad of pads){
 pad.timer=max(0,pad.timer-dt)
 if(pad.timer<=0&&p.pos.distanceTo(pad.pos)<1.62&&p.pos.y<.55){
 pad.timer=1.14;p.vel.y=16.7;p.jumps=1;p.pos.y=.146;p.ground=false;sound('dash');ring(pad.pos,ice,3)
 }
 }
 eyeNow();trackFocus(dt);aim.copy(dirs(p.yaw,p.pitch))
 if((cutHeld||cutBuf>0)&&p.cut<=0&&skillTime<=.58){slash();cutBuf=0}
 if((mouseHeld||fireBuf>0)&&p.fire<=0&&skillTime<=.59){shoot();fireBuf=0}
 cutBuf-=dt;fireBuf-=dt
 if(rank('orb')){
 p.drone-=dt
 if(p.drone<=0){
 let target=nearest(eye,29)
 if(target){
 let side=dirs(p.yaw-PI/2)
 let at=eye.clone().addScaledVector(side,1.5).addScaledVector(UP,.4)
 beam(at,target.pos.clone(),jade,.088,.12);damage(target,24,'orb');p.drone=.57/(rank('orb'))
 }
 }
 }
 echoFight(dt)
 if(p.hp<35&&p.regen<=0)p.hp=min(35,p.hp+dt*2.6)
}
function syncCamera(dt){
 const z=shake*opts.shake*.01
 camera.position.copy(eye).add(V(rr(-z,z),rr(-z,z),rr(-z,z)).multiplyScalar(.43))
 let strafe=dirs(p.yaw-PI/2).dot(p.vel)
 ang=damp(ang,-strafe*.003-.047*slide*dirSign,8,dt)
 camera.rotation.set(p.pitch+rr(-z,z)*.059+kick*.007,p.yaw+rr(-z,z)*.052,(ang+sin(slashAnim*PI)*.05*slashDir)*opts.shake*.01,'YXZ')
 let fov=opts.fov+speedFX*43-(parryT>0?parryT*8:0)-skillTime*6
 camera.fov=damp(camera.fov,fov,17,dt);camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function decay(dt){
 for(let f of floats)f.time-=dt;floats=floats.filter(f=>f.time>0)
 noticeT=max(0,noticeT-dt);stampT=max(0,stampT-dt);hitmark=max(0,hitmark-dt)
 bigTimer=max(0,bigTimer-dt);hurtTime=max(0,hurtTime-dt);earnT=max(0,earnT-dt);speedFX=max(0,speedFX-dt)
 parryT=max(0,parryT-dt);skillTime=max(0,skillTime-dt);gunTime=max(0,gunTime-dt)
 slashAnim=max(0,slashAnim-dt*3.26);slide=max(0,slide-dt*3.55)
 kick*=exp(-dt*25);shake*=exp(-dt*14);landing*=exp(-dt*10);swayX*=exp(-dt*11);swayY*=exp(-dt*11);flash=max(0,flash-dt*1.69)
 if((comboT-=dt)<=0)combo=0
}

function trackFocus(dt){
 if(!keys.KeyQ){p.focus=null;return}
 let e=p.focus
 if(!isLive(e)||shielded(e)||eye.distanceTo(e.pos)>46){
 let best=1e3
 e=null
 for(let a of mob)if(isLive(a)&&!shielded(a)){
 let v=a.pos.clone().sub(eye),d=v.length(),front=v.normalize().dot(aim)
 let cost=d*.6+(1-front)*12-(a.master?18:0)-(a.wind>0?2:0)
 if(cost<best){best=cost;e=a}
 }
 p.focus=e
 }
 if(!e)return
 let v=e.pos.clone().sub(eye),a=atan2(-v.x,-v.z)-p.yaw
 let y=atan2(sin(a),cos(a)),b=atan2(v.y,hypot(v.x,v.z))-p.pitch
 let alpha=1-exp(-dt*15)
 p.yaw+=clamp(y*alpha,-5.13*dt,5.13*dt)
 p.pitch=clamp(p.pitch+clamp(b*alpha,-4.45*dt,4.45*dt),-1.38,1.38)
}
