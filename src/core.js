import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=x=>document.getElementById(x),view=$('view'),hud=$('hud'),ui=$('ui'),cx=hud.getContext('2d')
let gl=view.getContext('webgl2',{alpha:false,antialias:false,depth:true,stencil:false,powerPreference:'high-performance'})
if(!gl){ui.innerHTML='<div style="padding:8vw"><h1>3D 画面启动失败</h1>请使用电脑上的 Edge 或 Chrome 浏览器打开游戏，并启用浏览器的图形加速。若在预览窗口中打开，请改用浏览器。</div>';throw new Error('No WebGL2')}
const renderer=new T.WebGLRenderer({canvas:view,context:gl,alpha:false,antialias:false})
renderer.autoClear=false
const scene=new T.Scene(),armsScene=new T.Scene(),camera=new T.PerspectiveCamera(76,1,.055,360),gearCam=new T.PerspectiveCamera(62,1,.015,8),mirrorCam=camera.clone()
camera.rotation.order=mirrorCam.rotation.order='YXZ'
const PI=Math.PI,TAU=PI*2,{sin,cos,tan,atan2,acos,hypot,sqrt,abs,max,min,floor,ceil,round,exp,pow,random}=Math
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x)
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),lerp=(a,b,k)=>a+(b-a)*k,damp=(a,b,k,dt)=>lerp(a,b,1-exp(-k*dt))
const group=parent=>{let g=new T.Group();if(parent)parent.add(g);return g}
const choice=a=>a[floor(random()*a.length)],rr=(a,b)=>a+(b-a)*random()
function seeded(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const dirs=(yaw,pitch=0)=>V(-sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch))
const EYE=1.68,BOUND=22,UP=V(0,1,0),KEY='rainbreak-01'
function readLocal(key,def){try{return JSON.parse(localStorage.getItem(KEY+key))??def}catch{return def}}
function saveLocal(key,value){try{localStorage.setItem(KEY+key,JSON.stringify(value))}catch{}}
let opts=Object.assign({vol:65,bgm:46,sens:1,shake:65,fov:76,quality:'auto',assist:1,dmg:true,fps:false,mute:false,flash:70},readLocal('opts',{}))
let stats=Object.assign({best:0,kills:0,dragon:0,parry:0,runs:0,clear:0,records:{}},readLocal('stats',{}))
let W=0,H=0,ds=1,ratio=1,gw=0,gh=0,aspect=1,autoScale=1,low=false,reflect=true
const mirror=new T.WebGLRenderTarget(512,288,{depthBuffer:true})
mirror.texture.colorSpace=T.SRGBColorSpace
function resize(){
 W=innerWidth;H=innerHeight;aspect=W/H
 ds=min(devicePixelRatio,1.5,1920/W);hud.width=round(W*ds);hud.height=round(H*ds)
 cx.setTransform(ds,0,0,ds,0,0)
 camera.aspect=aspect;gearCam.aspect=aspect;gearCam.fov=aspect<1.42?min(98,62*1.42/aspect):62
 gearCam.updateProjectionMatrix();camera.updateProjectionMatrix()
 setScale()
}
function setScale(){
 const q=opts.quality,target=q==='low'?940:q==='high'?2112:q==='mid'?1440:1600*autoScale
 low=q==='low'||(q==='auto'&&autoScale<.69)
 reflect=!low
 ratio=min(devicePixelRatio,target/W,target*.68/H)
 gw=max(1,round(W*ratio));gh=max(1,round(H*ratio))
 renderer.setSize(gw,gh,false);mirror.setSize(ceil(gw*.42),ceil(gh*.42))
}
addEventListener('resize',resize);resize()
let p,level=0,now=0,wall=0,gameTime=0,mode='boot',wave=0,run=null,difficulty=1,slowT=0,freeze=0,shake=0,flash=0,kick=0,swayX=0,swayY=0,ang=0
const mob=[],shots=[],fx=[],crates=[],pads=[],loot=[],keys={},foes=new T.Group(),world=new T.Group()
scene.add(foes,world)
let tX=0,tY=0
const texCanvas=(w,h,draw)=>{
 let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
const palettes=[
 {fog:0x225078,sky:0x071132,cloud:0x3471a2,sun:0xff4650,neon:0x24eaff,hot:0xff3355,light:0x94ccff,ground:0x18273c,sign:'东 港',name:'东港夜航'},
 {fog:0x22586b,sky:0x080f28,cloud:0x329eac,sun:0xbaffff,neon:0x56ffdd,hot:0xff548c,light:0xa0fffe,ground:0x132835,sign:'天 宫',name:'天宫回廊'},
 {fog:0x834563,sky:0x241332,cloud:0xff6947,sun:0xffdf97,neon:0x67f4ff,hot:0xff531f,light:0xffc891,ground:0x2b1724,sign:'龙 门',name:'龙门日蚀'}
]
let pal=palettes[0]
const worldLight=new T.HemisphereLight(0xbfe7ff,0x667296,2.12),sunLight=new T.DirectionalLight(0xffddc4,2.65),rim=new T.DirectionalLight(0x54deff,2.25)
sunLight.position.set(6,10,4);rim.position.set(-5,3,-7)
scene.add(worldLight,sunLight,rim)
armsScene.add(worldLight.clone(),sunLight.clone(),rim.clone())
let eye=V(0,1.68,11),aim=V(0,0,-1)
camera.position.copy(eye)

