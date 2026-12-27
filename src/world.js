const noiseTex=texCanvas(256,256,(c,w,h)=>{
 let a=c.createImageData(w,h),rnd=seeded(4599)
 for(let i=0;i<a.data.length;i+=4){a.data[i]=rnd()*255;a.data[i+1]=rnd()*255;a.data[i+2]=rnd()*255;a.data[i+3]=255}
 c.putImageData(a,0,0)
})
noiseTex.wrapS=noiseTex.wrapT=T.RepeatWrapping;noiseTex.colorSpace=T.NoColorSpace
function shader(uni,vertexShader,fragmentShader,props={}){
 let uniforms={};for(let k in uni)uniforms[k]={value:uni[k]}
 return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,...props})
}
const straight=`varying vec3 vWorld;
varying vec2 vUv;
void main(){
 vec4 p=modelMatrix*vec4(position,1.0);vWorld=p.xyz;vUv=uv;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
const endShader=`
#include <colorspace_fragment>
}`
const noiseCode=`
uniform sampler2D nmap;
float n(vec2 p){return texture2D(nmap,p/256.).r;}
float clouds(vec2 p){
return .56*n(p)+.26*n(p*2.21)+.13*n(p*4.37)+.05*n(p*9.3);
}`
let dome,deck,cityTime=0,skyMat,tiles,cityTrain=[],props=[],dustWorld,icons=[],weather,extraFloor,windFX
function makeSky(){
 skyMat=shader({sky:C(pal.sky),sun:C(pal.sun),air:C(pal.cloud),mist:C(pal.fog),nmap:noiseTex,t:0,zone:level},straight,`
 varying vec3 vWorld;uniform vec3 sky,sun,air,mist;uniform float t,zone;
 `+noiseCode+`
 void main(){
 vec3 d=normalize(vWorld-cameraPosition);
 float alt=max(.0,d.y);
 vec3 dir=normalize(vec3(-.29,.36,-1.));
 float r=length(d-dir);
 float front=max(0.,dot(d,dir));
 vec2 p=d.xz/(.2+alt)*vec2(3.,9.)+vec2(.055*t,.0);
 float a=clouds(p);
 vec3 co=mix(air,sky,smoothstep(.04,.64,alt+a*.18));
 co=mix(co,sky,smoothstep(.51,.8,a)*.78);
 co+=air*pow(max(0.,1.-abs(a-.47)*3.1),5.)*.24;
 co+=sun*(pow(front,18.)*.26+pow(front,5.)*.10);
 float rr=zone==1.? .107:.155;
 float disk=1.-smoothstep(rr-.001,rr+.0004,r);
 vec3 moon=sun*(1.15-.27*clouds(p*5.));
 if(zone==2.)moon=mix(sky,moon,smoothstep(rr-.012,rr-.006,r));
 co=mix(co,moon,disk*.99);
 co+=sun*exp(-abs(r-rr)*54.)*.48;
 co+=sun*exp(-abs(r-rr*1.18)*1100.)*.42;
 co=mix(co,sky,smoothstep(.61,.77,clouds(p*vec2(1.,2.)+14.))*.67);
 co=mix(mist,co,smoothstep(-.12,.16,d.y));
 gl_FragColor=vec4(co,1.);
 `+endShader,{side:T.BackSide,depthWrite:false})
 dome=mesh(new T.SphereGeometry(276,32,16),skyMat,world);dome.renderOrder=-20;dome.frustumCulled=false
}
function cityTexture(){
 return texCanvas(2048,1024,(c,w,h)=>{
 let rnd=seeded(531+level),select=a=>a[floor(rnd()*a.length)]
 for(let i=0;i<8;i++){
 let l=i*256,cols=select([8,10,12,16]),s=240/cols,facade=c.createLinearGradient(l,0,l+256,0)
 facade.addColorStop(0,'#20354c');facade.addColorStop(.16,'#112139');facade.addColorStop(1,'#070c21')
 c.fillStyle=facade;c.fillRect(l,0,256,h)
 let base=select(['#7cc6fb','#65c4dd','#ff906e','#fdffc7','#7d87ed','#40bee0'])
 for(let j=0;j<64;j++){
 let y=j*16
 c.fillStyle='#080f24';c.fillRect(l+4,y+1,248,12)
 let br=rnd()
 for(let k=0;k<cols;k++){
 c.globalAlpha=rnd()>.6?.1:br*rnd()*.98
 c.fillStyle=rnd()<.17?select(['#ffe783','#43dfff','#ff3946','#fffcee']):base
 c.fillRect(l+8+k*s,y+3,s-2,select([6,8,9]))
 }
 c.globalAlpha=1
 if(j%9===0){c.fillStyle='#263745';c.fillRect(l,y+13,256,3)}
 }
 if(i%2===0){c.fillStyle=base;c.fillRect(l+4,0,2,h)}
 c.fillStyle='#091427';c.fillRect(l+249,0,7,h)
 }
 })
}
function cityscape(){
 let rnd=seeded(3131+level),range=(a,b)=>a+(b-a)*rnd()
 let g=[],b=new Build(),near=new Build()
 function tower(x,z,w,h,d,top){
 let geom=cubeG.clone(),u=geom.attributes.uv,fac=floor(rnd()*8)
 for(let k=0;k<u.count;k++)u.setXY(k,(u.getX(k)*.996+fac+.002)/8,u.getY(k)*min(1,h/96))
 geom.scale(w,h,d);geom.translate(x,top-h/2,z);g.push(geom.toNonIndexed())
 }
 for(let i=0;i<275;i++){
 let a=i*2.399963,r=range(55,202),x=sin(a)*r,z=cos(a)*r
 let h=range(7,37)+pow(rnd(),4)*r*.39
 if(z<0&&abs(x/z-.29)<.29)h*=.22
 let w=range(6,19),d=range(6,17)
 tower(x,z,w,h+54,d,h)
 if(rnd()<.62){
 b.b(black,x,h+1,z,w*.73,2,d*.8)
 b.e(rnd()<.5?pal.neon:pal.hot,x,h+.72,z,w*.75,.3,d*.82)
 if(rnd()<.5){b.b(black,x,h+5,z,.32,9,.32);b.e(0xff3522,x,h+10,z,.56,.65,.56)}
 }
 }
 const texts=['东 港','雷 電','天 宫','夜 航','九 龍','不 夜 城','极 光','风 雷','云 端','斩 雨','機 動','长 夜']
 for(let i=0;i<24;i++){
 let a=(i+.3)*TAU/24,r=range(38,58),x=sin(a)*r,z=cos(a)*r,w=range(7,12),h=range(4,24)
 if(z<0&&abs(x/z-.29)<.45)h*=.21
 tower(x,z,w,h+40,w,h);let color=i%3===0?pal.hot:i%3===1?pal.neon:0xffaf49
 near.b(black,x,h+.23,z,w+.8,.46,w+.8);near.e(color,x,h,z,w+.87,.14,w+.87)
 for(let s of [-1,1])for(let k of [-1,1])near.e(color,x+s*w*.494,h*.5-4,z+k*w*.5,w*.019,h+8,w*.02)
 if(i%2===0){
 let tx=String(texts[i/2]).split(' '),m=texCanvas(160,640,(c,w,h)=>{
 c.fillStyle='#061126';c.fillRect(0,0,w,h);c.strokeStyle=c.shadowColor=c.fillStyle='#'+C(color).getHexString();c.shadowBlur=13;c.lineWidth=6;c.strokeRect(5,5,w-10,h-10)
 c.textAlign='center';c.font='bold 126px Microsoft YaHei'
 tx.forEach((ch,k)=>c.fillText(ch,w/2,(k+1)*138+65))
 c.font='bold 33px Bahnschrift';c.fillText('RB  /  '+(i+10),w/2,h-55)
 c.fillRect(24,24,112,9)
 })
 let sign=plane(world,basic(0xffffff,{map:m}),3.9,15.6,x-sin(a)*w*.76,h-4,z-cos(a)*w*.76,a+PI)
 light(sign,color,0,0,.1,8,20,.26)
 }
 }
 let m=new T.MeshBasicMaterial({map:cityTexture()});mesh(mergeGeometries(g),m,world);b.done(world);near.done(world)
}

function groundMap(){
 let col='#'+C(pal.neon).getHexString(),warm='#'+C(pal.hot).getHexString()
 return texCanvas(2048,2048,(c,w,h)=>{
 let rnd=seeded(1390)
 function line(x,y,u,v,color,size=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=size;c.stroke()}
 function circle(r,color,size=3){c.beginPath();c.arc(0,0,r,0,TAU);c.lineWidth=size;c.strokeStyle=color;c.stroke()}
 c.fillStyle='#040b18';c.fillRect(0,0,w,h)
 for(let y=0;y<2048;y+=128)for(let x=0;x<2048;x+=128){
 c.fillStyle='#'+C(pal.ground).multiplyScalar(.54+.95*rnd()).getHexString();c.fillRect(x+1,y+1,126,126)
 line(x+1,y+2,x+126,y+2,'#78899b55',1)
 for(let j of [7,121])for(let k of [7,121]){c.fillStyle='#020914';c.fillRect(x+j-1,y+k-1,3,3)}
 if(rnd()<.13){
 for(let j=15;j<110;j+=9){line(x+19,y+j,x+106,y+j,'#010610',5);line(x+19,y+j+2,x+106,y+j+2,'#465569',1)}
 }
 }
 c.translate(1024,1024)
 circle(395,'#60788c',4);circle(402,'#31404d',3);circle(343,'#0a1422',18)
 c.setLineDash([5,16]);circle(344,col,7);c.setLineDash([])
 c.font='900 250px Bahnschrift,Impact';c.textAlign='center';c.fillStyle='#72879880';c.fillText('0'+(level+1),0,60)
 c.font='bold 48px Microsoft YaHei';c.fillText(pal.sign,0,139)
 for(let i=0;i<4;i++){
 c.rotate(PI/2)
 line(-940,945,940,945,warm,7);line(-968,968,968,968,'#ffb144',2)
 for(let j=-983;j<988;j+=36)line(j-13,978,j+11,1002,'#ffba56',12)
 for(let s of [-1,1]){
 line(471*s,455,471*s,940,'#768ba7',2)
 line(434*s,461,933*s,461,'#667e9b',2)
 line(493*s,-221,892*s,-221,'#050d17',10)
 line(497*s,-221,885*s,-221,col,3)
 line(197*s,444,197*s,925,'#050912',9)
 line(197*s,487,197*s,885,col,3)
 line(397*s,900,397*s,817,'#df9046',6)
 line(333*s,900,395*s,900,'#df9046',6)
 }
 c.fillStyle='#8798a7';c.font='bold 29px Bahnschrift';c.fillText('LANDING   //   0'+(i+1),0,901)
 for(let z=720;z<=810;z+=40){
 line(-69,z,0,z-24,'#70879a',9);line(0,z-24,69,z,'#70879a',9)
 }
 }
 for(let i=0;i<4200;i++){
 let x=rnd()*w-1024,y=rnd()*h-1024
 line(x,y,x+rnd()*17,y+rnd()*22,'#7a9cab40',.9)
 }
 })
}
function makeDeck(){
 tiles=groundMap()
 let mat=shader({uBase:tiles,rt:mirror.texture,nmap:noiseTex,t:0,useRefl:1,sky:C(pal.cloud),glow:C(pal.neon)},straight,`
 varying vec2 vUv;varying vec3 vWorld;
 uniform sampler2D uBase,rt;uniform float t,useRefl;uniform vec3 sky,glow;
 `+noiseCode+`
 void main(){
 vec2 q=vWorld.xz;vec3 dir=normalize(cameraPosition-vWorld);
 float fres=1.-clamp(dir.y,0.,1.);
 vec3 base=texture2D(uBase,vUv).rgb;
 vec2 uv=gl_FragCoord.xy;
 vec4 clip=projectionMatrix*viewMatrix*vec4(vWorld,1.);
 uv=clip.xy/clip.w*.5+.5;uv.y=1.-uv.y;
 vec2 grain=texture2D(nmap,q*vec2(.66,.27)).rg-.5;
 float puddle=smoothstep(.26,.7,n(q*.66)+.25*n(q*4.)-.16);
 float rough=(1.-puddle)*.027+.004;
 vec2 wet=grain+texture2D(nmap,q*.078+t*.006).gr-.5;
 uv+=wet*rough*vec2(.7,1.4);
 vec3 reflection=useRefl>.5?texture2D(rt,clamp(uv,.001,.999)).rgb:sky*.24;
 vec3 co=base*(1.03+.63*grain.r)+reflection*(.12+.26*puddle+.16*fres);
 co+=glow*.04*pow(abs(grain.x*2.),6.);
 gl_FragColor=vec4(co,1.);
 `+endShader)
 mat.fragmentShader='uniform mat4 projectionMatrix;\n'+mat.fragmentShader
 deck=plane(world,mat,45,45,0,0,0,0,-PI/2)
}
function architecture(){
 let b=new Build(),m=pal.neon,n=pal.hot
 
 for(let s of [-1,1]){
 b.b(steel,22.45*s,.1,0,.32,.23,45);b.b(steel,0,.1,22.45*s,45,.23,.32)
 for(let j=-21;j<=21;j+=3.5){
 b.b(mid,22.44*s,.44,j,.27,.84,.32);b.b(mid,j,.44,22.44*s,.32,.84,.27)
 b.e(m,22.44*s,.86,j,.3,.12,.36);b.e(m,j,.86,22.44*s,.36,.12,.3)
 }
 for(let h of [.28,.68]){b.e(m,22.44*s,h,0,.032,.033,45);b.e(m,0,h,22.44*s,45,.033,.032)}
 for(let x of [-1,1]){
 let u=20.6*s,v=20.6*x
 b.cyl(mid,u,.6,v,.84,1.2,8);b.cyl(steel,u,2.4,v,.23,4.8,8)
 b.cyl(m,u,2.5,v,.245,2.37,8,0,0,0,true)
 b.cyl(steel,u,4.9,v,.57,.58,8);b.cyl(n,u,5.25,v,.39,.22,8,0,0,0,true)
 light(world,m,u,2.5,v,2,6,.42)
 }
 }
 for(let x of [-1,1]){
 for(let j=0;j<2;j++){
 let z=(j?1:-1)*27.5,a=x*(j?9.7:12.5),d=j?4:5
 for(let s of [-1,1]){
 let u=a+s*d
 b.cyl(black,u,0,z,.74,18,10);b.cyl(steel,u,4,z,.79,1,10)
 b.cyl(n,u,3.4,z,.75,.18,10,0,0,0,true)
 b.e(n,u,4,z-.69,.093,7.8,.095)
 }
 b.b(black,a,8.5,z,2*d+4,.7,1.8);b.e(n,a,8.29,z,2*d+4.04,.086,1.83)
 b.b(mid,a,6.6,z,d*2+2,.5,.53)
 for(let s of [-1,1]){
 b.b(black,a+s*(d+2.3),8.74,z,2.05,.67,1.78,0,0,s*.28)
 b.e(n,a+s*(d+2.3),8.52,z,2.12,.09,1.81,0,0,s*.28)
 let u=a+s*(d-1.36)
 b.bar(mid,[u,6.5,z],[u,5.44,z],.043)
 b.cyl(n,u,4.9,z,.48,1.21,12,0,0,0,true);b.cyl(black,u,4.9,z,.36,1.53,10)
 for(let y of [4.33,4.55,5.26,5.48])b.cyl(black,u,y,z,.491,.038,12)
 light(world,n,u,4.9,z,4,4,.65)
 }
 }
 }
 b.done(world)
 cityTrain=[]
 for(let sign of [-1,1]){
 let line=new Build(),train=new Build(),z=sign*33,h=sign===1?8:2.6
 line.b(black,0,h-1,z,205,1.4,3.6);line.e(m,0,h-.6,z,205,.09,3.66)
 for(let i=-88;i<89;i+=16)line.b(mid,i,h-18,z,1.75,34,2.8)
 for(let i=-3;i<=3;i++){
 let x=i*8.65
 train.b(steel,x,.84,0,8.44,2.1,2.9)
 train.b(black,x,1.07,0,8.46,.97,2.92)
 train.e(n,x,.37,0,8.48,.125,2.93)
 for(let j=-3;j<=3;j++) train.e(0xffdb8a,x+j*1.06,1.08,0,.8,.55,2.94)
 }
 train.e(white,30,.66,0,.48,.37,2.75)
 line.done(world)
 let t=train.done(world,sign*79,h,z);t.rotation.y=sign===1?0:PI;cityTrain.push(t)
 }
}

function makeWeather(){
 const mat=shader({t:0,tint:C(pal.light),fall:level===2?-.28:1},`
 uniform float t,fall;
 attribute float tail;varying float a;
 void main(){
 vec3 p=position+vec3(3.9,-24.,.5)*t*fall;
 p=mod(p-cameraPosition,vec3(48.,22.,48.))-vec3(24.,8.,24.);
 p+=vec3(3.9,-24.,.5)*tail*.024*fall;
 a=(.06+.27*tail)*smoothstep(1.2,6.,length(p))*(1.-smoothstep(14.,25.,length(p)))*smoothstep(.0,.5,p.y+cameraPosition.y);
 gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);
 }`,`
 uniform vec3 tint;varying float a;
 void main(){gl_FragColor=vec4(tint,a);
 `+endShader,{transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 let pos=[],tail=[]
 for(let i=0;i<3000;i++){
 let x=random()*48,y=random()*22,z=random()*48
 pos.push(x,y,z,x,y,z);tail.push(0,.55+random()*.48)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('tail',new T.Float32BufferAttribute(tail,1))
 weather=new T.LineSegments(g,mat);weather.frustumCulled=false;world.add(weather)
}
function loadZone(i){
 level=i;pal=palettes[i]
 if(tiles)tiles.dispose()
 cleanup(world)
 scene.fog=new T.FogExp2(pal.fog,[.014,.019,.015][i])
 scene.background=C(pal.sky)
 makeSky();cityscape();makeDeck();architecture();makeWeather();zoneArt()
}
function renderScene(dt){
 cityTime+=dt;animZone()
 skyMat.uniforms.t.value=cityTime;deck.material.uniforms.t.value=cityTime
 weather.material.uniforms.t.value=cityTime
 cityTrain[0].position.x=125-(cityTime*25+74)%250
 cityTrain[1].position.x=(cityTime*19+17)%250-125
 deck.material.uniforms.useRefl.value=reflect?1:0
 dome.position.copy(camera.position)
 if(reflect){
 mirrorCam.position.copy(camera.position);mirrorCam.position.y*=-1
 mirrorCam.rotation.set(-camera.rotation.x,camera.rotation.y,-camera.rotation.z)
 mirrorCam.projectionMatrix.copy(camera.projectionMatrix)
 deck.visible=false;weather.visible=false
 renderer.setRenderTarget(mirror);renderer.clear();renderer.render(scene,mirrorCam)
 renderer.setRenderTarget(null)
 deck.visible=weather.visible=true
 }
 if(!low){
 postColor.setSize(gw,gh);down1.setSize(ceil(gw/4),ceil(gh/4));down2.setSize(ceil(gw/11),ceil(gh/11))
 renderer.setRenderTarget(postColor)
 }
 renderer.clear();renderer.render(scene,camera);renderer.clearDepth();renderer.render(armsScene,gearCam)
 if(!low)postprocess()
}

const postColor=new T.WebGLRenderTarget(16,16,{depthBuffer:true})
postColor.texture.colorSpace=T.SRGBColorSpace
const down1=new T.WebGLRenderTarget(16,16,{depthBuffer:false}),down2=new T.WebGLRenderTarget(16,16,{depthBuffer:false})
const postScene=new T.Scene(),postCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
const passVert=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
const blurPass=shader({screen:postColor.texture,pixel:new T.Vector2(),threshold:1},passVert,`
uniform sampler2D screen;uniform vec2 pixel;uniform float threshold;
varying vec2 vUv;
vec3 get(vec2 u){vec3 s=texture2D(screen,u).rgb;float m=max(s.g,max(s.r,s.b));return s*mix(1.,smoothstep(.37,.89,m),threshold);}
void main(){
 vec2 d=pixel;
 vec3 a=get(vUv)*.20;
 a+=get(vUv+vec2(d.x,d.y))*.1;
 a+=get(vUv+vec2(d.x,-d.y))*.1;
 a+=get(vUv-vec2(d.x,d.y))*.1;
 a+=get(vUv-vec2(d.x,-d.y))*.1;
 a+=get(vUv+vec2(d.x*1.8,0.))*.1;
 a+=get(vUv-vec2(d.x*1.8,0.))*.1;
 a+=get(vUv+vec2(0.,d.y*1.8))*.1;
 a+=get(vUv-vec2(0.,d.y*1.8))*.1;
 gl_FragColor=vec4(a,1.);
}`,{depthTest:false,depthWrite:false})
const compPass=shader({frameTex:postColor.texture,smallTex:down1.texture,bigTex:down2.texture,pixel:new T.Vector2(),spd:0,bloom:.4},passVert,`
uniform sampler2D frameTex,smallTex,bigTex;uniform vec2 pixel;uniform float spd,bloom;
varying vec2 vUv;
void main(){
 vec2 uv=vUv,d=uv-.5;
 vec3 a=texture2D(frameTex,uv).rgb;
 vec3 b=texture2D(frameTex,uv+vec2(.68,.68)*pixel).rgb;
 vec3 c=texture2D(frameTex,uv+vec2(.68,-.68)*pixel).rgb;
 vec3 e=texture2D(frameTex,uv+vec2(-.68,.68)*pixel).rgb;
 vec3 f=texture2D(frameTex,uv+vec2(-.68,-.68)*pixel).rgb;
 vec3 mid=(b+c+e+f)*.25;
 vec3 co=mix(a,mid,.28);
 if(spd>.01){
  vec2 k=d*dot(d,d)*spd*.016;
  co.r=mix(co.r,texture2D(frameTex,uv+k).r,.48);
  co.b=mix(co.b,texture2D(frameTex,uv-k).b,.48);
 }
 vec3 near=texture2D(smallTex,uv).rgb;
 vec3 far=texture2D(bigTex,uv).rgb;
 co=co*vec3(1.02,1.026,1.065)+bloom*(near*.52+far*.86);
 co=co*(1.075-.12*co);
 gl_FragColor=vec4(max(co-.004,vec3(.0)),1.);
`+endShader,{depthTest:false,depthWrite:false})
const postQuad=mesh(new T.PlaneGeometry(2,2),blurPass,postScene)
postQuad.frustumCulled=false
function postprocess(){
 let pw=down1.width,ph=down1.height,b=blurPass.uniforms
 b.pixel.value.set(1.66/gw,1.66/gh);b.threshold.value=1;b.screen.value=postColor.texture
 postQuad.material=blurPass
 renderer.setRenderTarget(down1);renderer.render(postScene,postCam)
 b.pixel.value.set(2.15/pw,2.15/ph);b.threshold.value=0;b.screen.value=down1.texture
 renderer.setRenderTarget(down2);renderer.render(postScene,postCam)
 let u=compPass.uniforms
 u.pixel.value.set(1/gw,1/gh);u.bloom.value=.39*opts.flash*.01;u.spd.value=max(speedFX*4,parryT,skillTime)
 postQuad.material=compPass;renderer.setRenderTarget(null);renderer.render(postScene,postCam)
}

let banners=[],pendants=[]
function zoneArt(){
 banners=[];pendants=[]
 let rnd=seeded(237+level),b=new Build()
 for(let i=0;i<17;i++){
 let car=new Build()
 let s=i%2===0?1:-1
 car.b(mid,0,0,0,3.17,.52,1.14);car.b(black,-.13,.389,0,1.9,.329,1.16)
 car.e(i%3?pal.neon:hell,0,.17,0,2.22,.122,1.185)
 for(let d of [-1,1]){
 car.e(0xff3a2d,-2.32,-.062,d*.4,1.92,.071,.064);car.e(0xffffee,1.61,.036,d*.38,.16,.16,.32)
 }
 let g=car.done(world,0,4+rnd()*24,(28+rnd()*34)*s)
 g.rotation.y=s===1?PI:0
 banners.push({g,s,v:18+12*rnd(),x:rnd()*177})
 }
 if(level===1){
 for(let i=0;i<8;i++){
 let a=(i+.06)*TAU/8,x=sin(a)*49,z=cos(a)*49,h=rnd()*8
 b.cyl(mid,x,-11,z,5.64,35,8)
 for(let j=0;j<6;j++){
 let y=j*4+h,r=7-j*.54
 b.cyl(black,x,y,z,r*.64,4.05,8)
 b.cyl(0xffb14a,x,y+.53,z,r*.68,1.82,8,0,0,0,true)
 for(let k=0;k<8;k++){
 let v=k*PI/4
 b.b(mid,x+sin(v)*r*.69,y+.51,z+cos(v)*r*.69,r*.122,2.63,r*.121)
 }
 b.cyl(0x123046,x,y+1.74,z,r,1.89,8,0,0,0,false,.49)
 b.cyl(pal.neon,x,y+.861,z,r*1.009,.127,8,0,0,0,true)
 }
 b.cyl(black,x,h+25.76,z,.19,8.71,8)
 b.ball(hell,x,h+30,z,.454,.68,.47,true)
 }
 for(let i=0;i<5;i++){
 let a=i*1.76,x=sin(a)*4,z=cos(a)*4
 b.ring(i%2?pal.neon:pal.hot,x,39+i*5,z,44-i*4,.093,PI/2+.13,.082*i,0,true,96)
 }
 let fan=new Build()
 for(let i=0;i<98;i++){
 let a=rnd()*TAU,r=24+rnd()*8,x=r*sin(a),z=r*cos(a),h=1.3+rnd()*22
 fan.cyl(0xff6b39,x,h,z,.318,.756,8,0,0,0,true)
 fan.cyl(black,x,h,z,.23,.968,8);fan.b(pal.hot,x,h-.76,z,.07,.678,.071)
 }
 pendants.push(fan.done(world))
 }
 if(level===2){
 for(let i=0;i<16;i++){
 let a=(i+.5)*TAU/16,x=sin(a)*31,z=cos(a)*31,h=rnd()*10+4
 if(z<0&&x<0&&x>-18)h*=.33
 let u=x*.86,v=z*.86
 b.bar(black,[x,-12,z],[u,h,v],1.35,false,.57,4)
 b.bar(0xfd4925,[x*.962,-10,z*.962],[u*.976,h,v*.976],.094,true,.46,4)
 b.bar(steel,[u,h,v],[x*.734,h+3,z*.734],.82,false,.01,4)
 b.ring(pal.hot,u,h,v,1.82,.074,.45,a,0,true,12)
 b.ball(hell,u,h,v,.47,.684,.476,true)
 }
 }
 b.done(world)
}
function animZone(){
 for(let a of banners)a.g.position.x=a.s*(87-((cityTime*a.v+a.x)%174))
 if(pendants.length){pendants[0].position.y=sin(cityTime)*.59;pendants[0].rotation.y=cityTime*.047}
}

