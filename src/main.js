function createRun(type='story',weapon=0){
 run={type,step:0,kills:0,hits:0,combo:0,parries:0,slices:0,score:0,heal:0,damage:0,crits:0,ults:0,bosses:0,dragons:0,fired:0,landed:0,time:0,revived:false,reroll:2,continues:1,history:[]}
 perks={};lastOptions=[];p=player();equip(weapon)
 if(type==='dragon'){perks={dash:1,core:1,mirror:1,rapid:1};p.energy=100}
 nextFight(true)
}
function advance(dt){
 wall+=dt
 if(mode!=='play')return
 decay(dt)
 if(freeze>0){freeze=max(0,freeze-dt);return}
 let x=dt*(slowT>0?.24:1);slowT=max(0,slowT-dt);now+=x;run.time+=dt
 control(x);director(x);particles(x)
 syncCamera(dt);pose(dt)
 if(p.hp<=0)defeat()
}
function drawGame(dt=0){
 fxFrame();renderScene(dt);if(typeof drawHud==='function')drawHud()
}
let lastStamp=0,fps=60,perfCount=0,perfTime=0,adaptTime=0,manual=false
function frame(ms){
 requestAnimationFrame(frame)
 let d=(ms-lastStamp)*.001;lastStamp=ms
 if(manual)return
 if(mode==='play'&&lockState==='wait'&&performance.now()>startLock+750)fallback()
 let dt=clamp(d,0,.084)
 if(mode==='play'){
 for(let t=dt;t>.000001&&mode==='play';t-=1/90)advance(min(t,1/90))
 drawGame(dt)
 perfTime+=d;perfCount++
 if(perfTime>=.85){
 fps=round(perfCount/perfTime);perfCount=perfTime=0
 if(opts.quality==='auto'&&roomTime>1.5&&wall>adaptTime){
 let v=fps<44?max(.58,autoScale-.124):fps>57&&autoScale<1?min(1,autoScale+.061):autoScale
 if(v!==autoScale){autoScale=v;adaptTime=wall+(fps<44?4:12);setScale()}
 }
 }
 if(mode!=='play')return
 }
}

let lockState='none',startLock=0
function goLive(next){
 if(next)nextFight(false)
 screen('play')
 startAudio();lastStamp=performance.now();lockState='wait';dragAim=false;startLock=performance.now()
 if(document.pointerLockElement===view)lockState='ok'
 else{
 try{
 let req=view.requestPointerLock()
 if(req?.catch)req.catch(fallback)
 }catch{fallback()}
 }
 drawGame(0)
}
function fallback(){
 if(mode!=='play'||document.pointerLockElement===view||dragAim)return
 dragAim=true;lockState='fallback';status('按住 Q 追敌，J 射击，F 闪斩。点画面可重试鼠标锁定。',4)
 document.body.classList.remove('live')
}
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===view){
 if(mode!=='play'){document.exitPointerLock();return}
 lockState='ok';document.body.classList.add('live')
 dragAim=false;lockedEver=true;lastXY=null
 }else if(mode==='play'&&lockState==='ok')pausePanel()
})
document.addEventListener('pointerlockerror',fallback)
function look(dx,dy){
 if(!p||!Number.isFinite(dx+dy))return
 p.yaw-=dx*.00219*opts.sens;p.pitch=clamp(p.pitch-dy*.00219*opts.sens,-1.398,1.398)
 if(abs(p.yaw)>TAU*10)p.yaw%=TAU
 swayX+=dx*.007;swayY+=dy*.007
}
addEventListener('mousemove',e=>{
 if(mode!=='play')return
 if(document.pointerLockElement===view)look(e.movementX,e.movementY)
 else if(dragAim){
 if(lastXY)look(e.clientX-lastXY[0],e.clientY-lastXY[1])
 lastXY=[e.clientX,e.clientY]
 }
})
addEventListener('mousedown',e=>{
 if(mode!=='play')return
 e.preventDefault()
 if(dragAim&&performance.now()>startLock+1000){
 try{view.requestPointerLock()?.catch(fallback)}catch{}
 startLock=performance.now()
 }
 if(e.button===0){mouseHeld=true;fireBuf=.113}
 if(e.button===2){cutHeld=true;cutBuf=.14}
})
addEventListener('mouseup',e=>{if(e.button===0)mouseHeld=false;if(e.button===2)cutHeld=false})
addEventListener('contextmenu',e=>e.preventDefault())
function changeGun(i){
 if(i===gunSlot||mode!=='play')return
 equip(i);pose(0);kick=.63;sound('ok');p.chain=0;status(weapons[i].name+'　/　'+weapons[i].kind,1)
}
addEventListener('wheel',e=>{
 if(mode==='play'&&abs(e.deltaY)>1&&wall>swap){changeGun((gunSlot+(e.deltaY>0?1:2))%3);swap=wall+.169}
},{passive:true})
addEventListener('keydown',e=>{
 let k=e.code
 if(mode!=='play'){
 if(e.repeat)return
 if(k==='Escape'){
 if(['guide','settings','confirm'].includes(mode))action('back')
 }else if(mode==='cards'&&['Digit1','Digit2','Digit3'].includes(k))action('card'+(Number(k.at(-1))-1))
 else if(mode==='paused'&&k==='KeyP')action('resume')
 else if(mode==='menu'&&k==='Enter'&&document.activeElement.tagName!=='BUTTON')action('story')
 return
 }
 if(!e.ctrlKey&&!e.altKey&&!e.metaKey)e.preventDefault()
 if(e.repeat)return
 keys[k]=true
 if(k==='Escape'||k==='KeyP'){pausePanel();return}
 if(k==='Space')jumpIntent=.17
 if(k==='ShiftLeft'||k==='ShiftRight'){dashIntent=.14;dirSign=keys.KeyA?-1:1}
 if(k==='KeyE')ultimate()
 if(k==='KeyF'){cutHeld=true;cutBuf=.134}
 if(k==='KeyR'){p.yaw+=PI;swayX=.9}
 if(k==='KeyQ')p.focus=null
 if(k==='KeyJ'){mouseHeld=true;fireBuf=.14}
 if(k==='KeyM'){opts.mute=!opts.mute;saveLocal('opts',opts);startAudio();status(opts.mute?'已静音':'声音已开启')}
 if(['Digit1','Digit2','Digit3'].includes(k))changeGun(Number(k.at(-1))-1)
})
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyF')cutHeld=false;if(e.code==='KeyJ')mouseHeld=false})
function blurPause(){if(mode==='play'){pausePanel()}}
addEventListener('blur',blurPause)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){blurPause();if(ac)ac.suspend().catch(()=>{})}
 else if(ac)ac.resume().catch(()=>{})
})
addEventListener('resize',()=>{if(p&&mode!=='play'&&mode!=='menu'&&deck){syncCamera(1);drawGame(0)}})
ui.style.setProperty('--cover','url('+ $('illustration').src +')')
title()
requestAnimationFrame(frame)
/*DEV*/
