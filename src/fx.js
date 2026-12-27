const solidFx=new T.InstancedMesh(cubeG,basic(0xffffff),1600),
 trails=new T.InstancedMesh(cubeG,basic(0xffffff,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),700),
 shock=new T.InstancedMesh(new T.TorusGeometry(1,.014,4,52),basic(0xffffff,{transparent:true,blending:T.AdditiveBlending,depthWrite:false}),120),
 shades=new T.InstancedMesh(quadG,basic(0x000000,{transparent:true,map:flareTex,opacity:1,depthWrite:false}),80),
 photons=new T.InstancedMesh(quadG,basic(0xffffff,{transparent:true,map:flareTex,blending:T.AdditiveBlending,depthWrite:false}),500),
 cores=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),basic(0xffffff),280)
const batches=[solidFx,trails,shock,shades,photons,cores]
for(let o of batches){o.frustumCulled=false;o.count=0;o.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(o)}
let dummy=new T.Object3D(),zAxis=V(0,0,1)
const beam=(a,b,col,size=.035,life=.11)=>{fx.push({k:1,a,b,col,size,life,max:life})}
const burst=(a,col,size=3,life=.19)=>fx.push({k:2,a:a.clone(),col,size,life,max:life})
const ring=(a,col,size=2,life=.42,vertical=false)=>fx.push({k:3,a:a.clone(),col,size,life,max:life,vertical})
function sparks(a,col,n=10,speed=9,metal=false){
 n=ceil(n*(low?.54:1))
 for(let i=0;i<n&&fx.length<830;i++){
 let v=V(rr(-1,1),rr(-.54,1.3),rr(-1,1)).normalize().multiplyScalar(rr(.32,1)*speed),
 life=metal?rr(.48,1.25):rr(.14,.46),size=metal?rr(.061,.223):rr(.017,.063)
 fx.push({k:0,a:a.clone(),v,col:i%5===0?0xfffdf1:col,size,life,max:life,metal})
 }
}
function lightning(a,b,color=ice,width=.072,life=.16){
 let prev=a.clone(),n=min(17,max(4,ceil(a.distanceTo(b)/.86)))
 for(let i=1;i<=n;i++){
 let v=a.clone().lerp(b,i/n)
 if(i<n)v.add(V(rr(-.3,.3),rr(-.32,.32),rr(-.31,.31)))
 beam(prev,v,color,width,life);prev=v
 }
}
function blast(a,col,size=1){
 sparks(a,col,24,14*size);burst(a,col,5*size);burst(a,0xffeed8,size*2.4,.145)
 ring(a,col,size*2.1,.29,true)
 sparks(a,0x3f5368,11,9*size,true);sparks(a,col,5,6*size,true)
}
function particles(dt){
 for(let i=fx.length-1;i>=0;i--){
 let f=fx[i];f.life-=dt
 if(f.life<=0){fx[i]=fx[fx.length-1];fx.pop();continue}
 if(f.k===0){
 f.a.addScaledVector(f.v,dt);f.v.y-=dt*21
 if(f.a.y<.06){f.a.y=.061;f.v.y=abs(f.v.y)*.43;f.v.x*=.61;f.v.z*=.61}
 }
 }
}
function inst(o,col,amp=1){
 if(o.count>=o.instanceMatrix.count)return
 dummy.updateMatrix();o.setMatrixAt(o.count,dummy.matrix)
 if(col!==null)o.setColorAt(o.count,C(col).multiplyScalar(amp))
 o.count++
}
function rayDraw(a,b,col,r,amp=1,solid=false){
 let v=b.clone().sub(a)
 dummy.position.copy(a).lerp(b,.5)
 dummy.scale.set(r,r,v.length());dummy.quaternion.setFromUnitVectors(zAxis,v.normalize())
 inst(solid?solidFx:trails,col,amp)
}
function bloom(a,col,size,amount=1,h=size){
 dummy.position.copy(a);dummy.scale.set(size,h,1);dummy.quaternion.copy(camera.quaternion)
 inst(photons,col,amount)
}
function donut(a,col,r,amp=.8,vertical=false){
 dummy.position.copy(a);dummy.scale.setScalar(r)
 if(vertical)dummy.quaternion.copy(camera.quaternion);else dummy.rotation.set(PI/2,0,0)
 inst(shock,col,amp)
}
function shadow(pos,r){
 dummy.position.set(pos.x,.023,pos.z);dummy.scale.set(r,r,1);dummy.rotation.set(-PI/2,0,0);inst(shades,null)
}
function fxFrame(){
 for(let o of batches)o.count=0
 trainEffects();for(let f of fx){
 let k=clamp(f.life/f.max)
 if(f.k===0){
 dummy.position.copy(f.a);let s=f.size*sqrt(k)
 if(f.metal){dummy.rotation.set(f.life*10,f.life*15,f.life*3);dummy.scale.set(s,s*1.8,s*.8)}
 else{let v=f.v.clone();dummy.scale.set(s,s,s+v.length()*.031*k);dummy.quaternion.setFromUnitVectors(zAxis,v.normalize())}
 inst(solidFx,f.col)
 }else if(f.k===1){rayDraw(f.a,f.b,f.col,f.size*(.18+k),k);if(k>.64)rayDraw(f.a,f.b,white,f.size*.45,k)}
 else if(f.k===2)bloom(f.a,f.col,f.size*(1.24-k*.48),k*1.43)
 else if(f.k===3)donut(f.a,f.col,f.size*(1-k*k)+.03,k,f.vertical)
 }
 for(let e of mob)if(!e.dead){
 shadow(e.pos,e.r*4.36)
 if(e.master){
 rayDraw(e.pos,e.master.pos,e.color,.056,.88)
 bloom(e.pos,e.color,4,.53)
 }
 if(shielded(e)){donut(e.pos,hell,e.r*1.39,.51,true);donut(e.pos,hell,e.r*1.5,.65)}
 if(e.beamEnd){
 let at=e.pos.clone();at.y-=1.2
 rayDraw(at,e.beamEnd,0xff4108,.976,1.26)
 rayDraw(at,e.beamEnd,0xfff5ba,.228,1.14)
 bloom(e.beamEnd,lava,7)
 for(let j=0;j<21;j++)bloom(at.clone().lerp(e.beamEnd,j/21),lava,3.2,.46)
 }
 if(e.wind>0&&e.target){
 let at=e.pos.clone(),amt=clamp(1-e.wind/e.prep)
 if(e.kind==='snipe'||e.kind==='halo'||e.attack==='laser'){
 rayDraw(at,e.target,0xff1855,.027+.037*amt,.89)
 bloom(at,0xff2167,1+amt*2,1)
 }else if(e.attack==='slam'||e.attack==='dive'){
 let center=e.target.clone();center.y=.07
 donut(center,0xff1434,e.area,1.5);donut(center,0xffa51f,e.area*(1-amt)+.12)
 }else bloom(at,0xff4c17,1.6+amt*1.8,amt)
 }
 }
 for(let a of shots){
 if(a.type==='wave'){donut(a.pos,a.color,a.r,1);donut(a.pos.clone().add(V(0,.18,0)),a.color,a.r+.1,.71);continue}
 if(a.type==='mine'){
 let center=a.pos.clone();center.y=.08;donut(center,ill,a.r,1);donut(center,hell,a.r*max(.03,a.life/a.max),1)
 rayDraw(center,center.clone().add(V(0,10,0)),0xee2222,.05,.43);continue
 }
 let v=a.vel.clone().normalize(),col=a.color
 dummy.position.copy(a.pos);dummy.scale.setScalar(a.r);dummy.rotation.set(0,0,0)
 inst(cores,col)
 dummy.position.addScaledVector(v,a.r*.55);dummy.scale.setScalar(a.r*.66);inst(cores,0xfff2ba)
 rayDraw(a.pos,a.pos.clone().addScaledVector(v,-a.r*5.3),col,a.r*.74,1)
 bloom(a.pos,col,a.r*7.6,1.15)
 donut(a.pos,col,a.r*1.29,.8,true)
 }
 for(let i of loot){bloom(i.pos,i.col,1.9,.67)}
 for(let o of batches)if(o.count){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
}

