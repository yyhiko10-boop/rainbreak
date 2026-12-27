const lists={
 core:['高压弹芯','所有枪械伤害提高 25%。',0,3],
 rapid:['过载扳机','全部枪械射速提高 21%。',0,3],
 crit:['鹰眼','弱点倍率增加 0.36，轨道炮也有效。',0,2],
 split:['跳弹协议','子弹弹向附近另一目标。霰弹枪增加 3 发弹丸。',0,2],
 arc:['连锁闪电','冲锋枪每 4 发、其他枪每次开火，命中后电击额外目标。',2,2],
 pierce:['穿甲','冲锋枪与霰弹枪的子弹可额外贯穿 1 个敌人。',0,2],
 blade:['拔刀术','闪斩伤害增加 38，出刀速度提高 14.5%。',1,3],
 long:['缩地','闪斩锁敌距离延长 3.6 米。',1,2],
 drain:['饮血','闪斩击杀额外恢复 3 点生命。',1,2],
 mirror:['镜返','弹反伤害提高 62%，判定延长 0.08 秒，并触发连锁电击。',1,2],
 cell:['蓄电池','千刃充能效率提高 32%。',2,2],
 dash:['瞬步','冲刺次数上限增加 1，充能更快。',2,2],
 trail:['残影','冲刺路径变成刀锋，对沿途敌人造成 79 点基础伤害。',2,1],
 shell:['复合装甲','生命上限增加 32，同时恢复 32 点。',3,3],
 shield:['空蝉','每个战区开始时，获得一次免伤护盾。',3,1],
 orb:['僚机','召唤支援火力，自动攻击附近目标。再次获得使射速翻倍。',2,2],
 rush:['追猎','每次击杀后，射速提高 34%，移速提高，持续 2.8 秒。',0,1],
 nova:['连爆','击杀敌人时引爆其核心，伤害周围敌人。',0,2],
 rage:['绝境','生命低于 41 时，所有伤害增加 55%。',3,1],
 leech:['精密修复','弱点命中恢复 2 点生命，冷却 0.44 秒。',3,1],
 frost:['冷凝','枪与刀命中时使普通敌人减速 39%，持续 1.36 秒。',2,1],
 bolt:['雷公','每开火 5 次，召唤一道 72 点伤害的雷击。',4,1,['rapid','arc']],
 storm:['雷切','闪斩命中时，连锁电击最多 3 个额外目标。',4,1,['blade','long']],
 tempest:['万刃','千刃伤害增加 39%，额外治疗 10 点。',4,1,['cell','mirror']],
 revive:['涅槃','本局首次致命伤害改为恢复 60 生命，并将千刃充满。',4,1,['shell','shield']]
}
const tagsBy=['枪械','刀术','机动','生存','觉醒'],perkColors=['#ff8058','#68fff1','#b28bff','#68ffa9','#ffce64']
const iconsSVG=[
 'M9 41L39 11L53 10L52 23L21 54ZM31 19L45 32M15 36L27 48M6 24L21 9M39 57L55 41',
 'M13 48L49 10L56 8L54 21L24 54M8 35L33 59M13 44L5 56L10 60L22 49M34 9L23 20M47 40L36 51',
 'M38 4L10 36H28L23 60L56 25H37ZM7 21H18M45 44H57',
 'M32 5L54 14V30Q52 48 32 59Q11 49 10 30V14ZM32 20V41M22 30H42',
 'M32 3L39 23L60 32L39 40L32 61L24 40L4 32L24 23ZM9 6L19 17M46 48L57 58M52 8V17M47 12H57'
]
function perkIcon(id,i){
 let k=Object.keys(lists).indexOf(id)
 return '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="bevel"><path d="'+iconsSVG[i]+'"/><g fill="currentColor" stroke="none">'+Array.from({length:1+k%4},(_,j)=>'<rect width="3" height="4" x="'+(48+j*4)+'" y="58"/>').join('')+'</g></svg>'
}
let offer=[],lastOptions=[],menuDifficulty=1,menuGun=0,menuParent='',resuming=false,lockedEver=false,dragAim=false,lastXY=null,firstFrame=true,lockTry=0,wasAction=false
const modeNames={story:'突入东港',boss:'首领连战',dragon:'猎龙行动',infinite:'无尽作战'},levelNames=['休闲','标准','极限']
const btn=(id,label,cls='secondary')=>'<button class="'+cls+'" data-do="'+id+'">'+label+'</button>'
const divider='<div class="rule"></div>'
function buildTags(){
 return Object.entries(perks).filter(([k,n])=>n>0).map(([k,n])=>'<span class="chip" style="color:'+perkColors[lists[k][2]]+'" title="'+lists[k][1]+'">'+lists[k][0]+(n>1?' ×'+n:'')+'</span>').join('')||'<span class="muted small">尚未获得强化</span>'
}
function resetInput(){
 for(let k in keys)keys[k]=false
 mouseHeld=cutHeld=false;fireBuf=cutBuf=jumpIntent=dashIntent=0;lastXY=null
}
function screen(s,html='',bg=''){
 mode=s;resetInput();mix()
 ui.innerHTML=html?'<main class="screen '+bg+'">'+html+'</main>':''
 document.body.classList.toggle('live',s==='play'&&!dragAim)
 if(s!=='play'&&document.pointerLockElement)document.exitPointerLock()
 if(s==='menu'){
 normHud();view.style.visibility='hidden'
 }else view.style.visibility='visible'
}
function title(){
 let rain='',r=seeded(174)
 for(let i=0;i<103;i++)rain+='<i style="left:'+(r()*119)+'%;animation-duration:'+(r()*.64+.51)+'s;animation-delay:-'+(r()*3)+'s;opacity:'+(r()*.62+.14)+'"></i>'
 let art='<div class="rainFX">'+rain+'</div>'
 let main='<div class="topline"><span><em class="tinyicon">RB</em>　东港　/　特别行动组</span><div>'+btn('mute',opts.mute?'声音关':'声音开','util')+btn('full','全屏','util')+btn('settings','设置','util')+'</div></div>'
 main+='<div class="menuMain"><div class="logo" data-mark="斩雨">斩雨<i></i></div><div class="sub">RAINBREAK</div>'
 main+='<div class="options"><span>难度</span>'+levelNames.map((q,i)=>btn('diff'+i,q,i===menuDifficulty?'on':'')).join('')+'</div>'
 main+=btn('story','<span>突入东港　↗</span><i>START　 /　 01</i>','play')
 main+='<div class="modes">'+btn('dragon','猎龙行动','')+btn('boss','首领连战','')+btn('infinite','无尽作战','')+btn('guide','武器与操作','')+'</div><div class="hintline" id="hintMode">三个城区，九场战斗。每次过关，选一项强化。</div></div>'
 main+='<div class="dock"><span><b>WASD</b>移动　　 <b>左键</b>射击　　 <b>右键</b>闪斩 / 弹反　　 <b>按住 Q</b>追敌</span><span>最高分　'+String(stats.best).padStart(7,'0')+'　　 斩龙　'+stats.dragon+'</span></div>'
 screen('menu',art+main,'cover')
 for(let b of ui.querySelectorAll('.play,.modes button')){
 let hints={story:'三个城区，九场战斗。每次过关，选一项强化。',dragon:'直面最终首领烛龙，开局自带四项强化和满能量。',boss:'跳过小怪波次，连续挑战三位首领。',infinite:'九战一轮，不断提高敌人生命，挑战连破纪录。',guide:'了解切枪、闪斩、弹反和强化觉醒。'}
 b.onmouseenter=b.onfocus=()=>{$('hintMode').textContent=hints[b.dataset.do]}
 }
}
function pausePanel(){
 let el='<div class="panel"><span class="kicker">RAINBREAK　 /　 PAUSED</span><div class="spread"><h2>战斗暂停</h2><span>'+modeNames[run.type]+'　·　'+levelNames[difficulty]+'</span></div>'+divider+
 '<div class="split"><div>'+controls()+'</div><div><h3>当前强化</h3><br><div class="chips">'+buildTags()+'</div><br><p class="small">当前战区　'+pal.name+'　/　'+encounter[0]+'<br>击破 '+run.kills+'　 ·　得分 '+run.score+'　 ·　'+clockStr(run.time)+'</p></div></div>'+divider+
 '<div class="row">'+btn('resume','继续战斗','primary')+btn('settings','设置')+btn('guide','武器与操作')+btn('confirmRestart','重开')+btn('confirmQuit','主菜单')+'</div></div>'
 screen('paused',el,'veil')
}
function controls(){
 const items=[['W A S D','移动'],['左键 / J','按住连续开火'],['Q / R','按住追敌 / 快速转身'],['右键 / F','闪斩、弹反'],['Shift','向移动方向冲刺'],['空格','跳跃、二段跳'],['E','千刃全场斩击'],['1 / 2 / 3 / 滚轮','立即切换武器'],['Esc / P','暂停与设置']]
 return items.map(([k,a])=>'<div class="keyrow"><span>'+a+'</span><kbd>'+k+'</kbd></div>').join('')
}
function manualPage(){
 let el='<div class="panel"><div class="spread"><h2>武器与操作</h2>'+btn('back','返回　↵','util')+'</div>'+divider+
 '<div class="split"><div>'+controls()+'</div><div>'+weapons.map((w,i)=>'<h3 style="font-size:1.1em;color:'+w.tint+'">'+(i+1)+'　'+w.name+'　/　'+w.kind+'</h3><p class="small" style="margin:.32em 0 .93em">'+w.desc+'</p>').join('')+'</div></div>'+divider+
 '<p class="small"><b class="mint">闪斩</b>　准星靠近敌人时按右键突进。刀杀回血、缩短冷却，还会返还冲刺。炮弹接近时挥刀可反弹，弹反成功会减速并回血。完美弹反或每五次连破可召唤影分身助战。<br><b class="yellow">生存</b>　红罐可引爆，蓝色弹板可跳高。跳过地面冲击环，离开落雷红圈。屏幕边缘的箭头指向敌人。<br><b class="mint">觉醒</b>　凑齐一对强化后，在下次选择时可获得觉醒。过载扳机＋连锁闪电、拔刀术＋缩地、蓄电池＋镜返、复合装甲＋空蝉。</p></div>'
 screen('guide',el,'veil')
}
function settings(){
 let range=(k,title,l=0,h=100,step=1)=>'<label class="cfg"><span>'+title+'</span><input type="range" min="'+l+'" max="'+h+'" step="'+step+'" value="'+opts[k]+'" data-k="'+k+'"><output>'+opts[k]+'</output></label>'
 let sel=(k,title,options)=>'<label class="cfg"><span>'+title+'</span><select data-k="'+k+'">'+options.map(([v,s])=>'<option value="'+v+'" '+(opts[k]===v?'selected':'')+'>'+s+'</option>').join('')+'</select></label>'
 let toggle=(k,title)=>sel(k,title,[[true,'开'],[false,'关']])
 let el='<div class="panel"><div class="spread"><h2>游戏设置</h2>'+btn('back','完成','primary')+'</div>'+divider+
 '<div class="split"><div>'+range('sens','鼠标灵敏度',.2,3,.05)+range('vol','战斗音效')+range('bgm','背景音乐')+toggle('mute','全部静音')+range('fov','视野角度',62,96)+sel('assist','瞄准宽容度',[[0,'精确'],[1,'默认'],[2,'宽松']])+'</div><div>'+sel('quality','画面质量',[['auto','自动'],['high','精细'],['mid','均衡'],['low','流畅 · 关闭倒影']])+range('shake','镜头震动')+range('flash','强光闪烁')+toggle('dmg','伤害数字')+toggle('fps','显示帧率')+btn('full','切换全屏','util')+'</div></div>'+divider+
 '<p class="small">设置自动保存在当前浏览器。按 M 切换静音。本作适合电脑键盘和鼠标，按 Esc 或 P 暂停并释放鼠标。</p></div>'
 screen('settings',el,'veil')
 for(let o of ui.querySelectorAll('[data-k]'))o.oninput=()=>{
 let k=o.dataset.k,v=o.value
 opts[k]=typeof opts[k]==='boolean'?v==='true':typeof opts[k]==='number'?Number(v):v
 if(o.nextElementSibling)o.nextElementSibling.textContent=v
 saveLocal('opts',opts);if(k==='quality'){autoScale=1;setScale()}
 startAudio()
 }
}

function rollCards(reroll=false){
 const valid=Object.keys(lists).filter(k=>rank(k)<lists[k][3]&&(!lists[k][4]||lists[k][4].every(q=>rank(q)>0)))
 let pool=valid.filter(k=>!(reroll?offer:lastOptions).includes(k))
 if(pool.length<3)pool=[...valid]
 offer=[]
 let evo=valid.find(k=>lists[k][4])
 if(evo){offer.push(evo);pool=pool.filter(k=>k!==evo)}
 while(offer.length<3&&pool.length){
 let id=choice(pool)
 if(offer.length===0&&run.step===0)id=choice(pool.filter(k=>['arc','nova','rush','blade','split','orb','long','trail'].includes(k)))||id
 if(offer.length===2&&offer.every(k=>lists[k][2]===lists[id][2]))id=choice(pool.filter(k=>lists[k][2]!==lists[id][2]))||id
 offer.push(id);pool.splice(pool.indexOf(id),1)
 }
 for(let id of ['aid','supply','cash'])if(offer.length<3)offer.push(id)
 const extra={aid:['应急药','恢复 45 点生命。',3],supply:['能量注射','千刃立即充满。',2],cash:['赏金','获得 2,000 基础分。',4]}
 let buttons=offer.map((k,i)=>{
 let [name,desc,tag,limit,combo]=(lists[k]||extra[k])
 let pair=Object.values(lists).find(a=>a[4]?.includes(k)),note=''
 if(pair&&!rank(k)){
 let partner=pair[4].find(a=>a!==k)
 note='<span>'+(rank(partner)?'下轮可觉醒　'+pair[0]:'搭配「'+lists[partner][0]+'」可觉醒')+'</span>'
 }
 return '<button class="card" style="--c:'+perkColors[tag]+'" data-do="card'+i+'"><div class="spread"><span>'+tagsBy[tag]+(limit>1?'　Lv. '+(rank(k)+1):'')+'</span><kbd>'+(i+1)+'</kbd></div>'+perkIcon(k,tag)+'<h3>'+name+'</h3><p>'+desc+'</p>'+note+'</button>'
 }).join('')
 let s='<div class="choices"><div class="spread"><div><span class="kicker">AREA CLEAR　 /　 '+fmt(wave+1)+'</span><h2>选择一项强化</h2></div><div class="bonus">生命 '+ceil(p.hp)+' / '+maxHP()+'　 ·　 千刃 '+floor(p.energy)+'%</div></div>'+
 '<div class="cards">'+buttons+'</div><div class="spread"><div class="chips">'+buildTags()+'</div>'+(run.reroll>0?btn('reroll','重新抽取　× '+run.reroll):'')+'</div></div>'
 screen('cards',s,'veil')
}
function reward(){
 if(run.type==='dragon'||run.type==='story'&&run.step===8||run.type==='boss'&&run.step===2){ending(true);return}
 heal(difficulty===0?36:difficulty===1?23:13)
 if(wave%3===2){run.reroll++;heal(20)}
 rollCards()
}
function selectCard(i){
 let k=offer[i]
 if(k==='aid')heal(45)
 else if(k==='cash')addScore(2000)
 else if(k==='supply')p.energy=100
 else{
 perks[k]=rank(k)+1
 if(k==='shell')heal(32)
 }
 run.history.push(k);lastOptions=offer.slice()
 run.step++;goLive(true)
}
function commitScore(win){
 if(!run||run.saved)return
 run.saved=true
 let val=run.score;stats.best=max(stats.best,val)
 stats.runs++;stats.dragon+=run.dragons;stats.parry+=run.parries;stats.kills+=run.kills
 if(win)stats.clear++
 let key=run.type+difficulty
 stats.records[key]=max(stats.records[key]||0,val)
 saveLocal('stats',stats)
}
function endStats(){
 return '<div class="statgrid">'+[
 ['战斗得分',run.score],['作战时间',clockStr(run.time)],['击破',run.kills],['最高连破',run.combo],
 ['刀斩击杀',run.slices],['成功弹反',run.parries],['命中率',round(100*run.landed/max(1,run.fired))+'%'],['千刃释放',run.ults]
 ].map(([s,v])=>'<div><b>'+v+'</b><span>'+s+'</span></div>').join('')+'</div>'
}
function ending(win){
 let allow=!win&&run.continues>0&&difficulty!==2
 let best=stats.records[run.type+difficulty]||0
 if(!allow)commitScore(win)
 let s='<div class="panel" style="border-color:'+(win?mint:pink)+'"><div class="spread"><div><span class="kicker">'+(win?'MISSION COMPLETE':'SIGNAL LOST')+'　 /　'+modeNames[run.type]+'　 ·　'+levelNames[difficulty]+'</span><h1>'+(win?'长夜已尽':'信号中断')+'</h1></div><p>'+(win?'烛龙已陨，雨停了。':'第 '+(run.step+1)+' 战　·　败于 '+lastHurt)+'<br>'+(run.score>best?'<span class="yellow">本模式新纪录</span>':'历史最高　'+best)+'</p></div>'+
 endStats()+'<div class="chips">'+buildTags()+'</div>'+divider+
 '<div class="row">'+(allow?btn('revive','原地重启　× 1','primary'):'')+btn('again','再来一局',allow?'secondary':'primary')+btn('menu','主菜单')+'</div></div>'
 screen(win?'won':'dead',s,'veil')
 if(win)sound('ready');else sound('over')
}
function defeat(){ending(false)}
function confirmPage(isNew){
 screen('confirm','<div class="panel" style="max-width:31em"><h3>'+(isNew?'重新开始这次行动？':'返回主菜单？')+'</h3><br><p>本局结束，当前强化将清空，得分会保留。</p>'+divider+'<div class="row">'+btn('back','取消')+btn(isNew?'again':'menu','确定','primary')+'</div></div>','veil')
}
function action(id){
 startAudio();sound('ok')
 if(id in modeNames){
 menuParent='menu';difficulty=menuDifficulty;createRun(id,menuGun);goLive(false)
 }else if(id.startsWith('diff')){
 menuDifficulty=Number(id.at(-1));title()
 }else if(id==='mute'){opts.mute=!opts.mute;saveLocal('opts',opts);mix();title()}
 else if(id==='full'){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else document.documentElement.requestFullscreen?.().catch(()=>{})
 }else if(id==='settings'||id==='guide'){menuParent=mode;id==='settings'?settings():manualPage()}
 else if(id==='back'){if(mode==='confirm'||menuParent==='paused')pausePanel();else title()}
 else if(id==='resume')goLive(false)
 else if(id==='confirmQuit'||id==='confirmRestart')confirmPage(id==='confirmRestart')
 else if(id==='menu'){commitScore(false);clearActors();run=null;title()}
 else if(id==='again'){commitScore(false);createRun(run.type,menuGun);goLive(false)}
 else if(id==='reroll'&&run.reroll>0){run.reroll--;rollCards(true)}
 else if(id.startsWith('card')&&mode==='cards')selectCard(Number(id.at(-1)))
 else if(id==='revive'&&run.continues>0){
 run.continues--;p.hp=maxHP();p.ifr=3;p.dash=maxDash();p.energy=100;shots.length=0;hurtTime=0
 goLive(false);status('回路已修复　·　按 E 释放千刃',2.56)
 }
}
ui.addEventListener('click',e=>{
 let el=e.target.closest('button[data-do]')
 if(el&&!el.disabled)action(el.dataset.do)
})

