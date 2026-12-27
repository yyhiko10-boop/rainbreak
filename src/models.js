const weapons=[
 {name:'惊蛰',id:'VX–09',kind:'脉冲冲锋枪',color:ice,tint:'#56f4ff',delay:.09,dmg:16,pellets:1,spread:.009,desc:'持续扫射。连续命中同一目标，伤害逐步提高。'},
 {name:'烈雀',id:'SG–12',kind:'爆裂霰弹枪',color:0xff813e,tint:'#ff944f',delay:.52,dmg:16,pellets:9,spread:.13,desc:'贴身九发齐射，近距离击退目标，空中开火可借力后跳。'},
 {name:'白虹',id:'RX–17',kind:'贯穿轨道炮',color:0xd389ff,tint:'#dda1ff',delay:.77,dmg:126,pellets:1,spread:0,desc:'贯穿直线上的所有目标。命中弱点造成额外暴击。'}
]
let gun,sword,bolt,muzzle,flashGun,hand,gunTip=V(),models={},gunSlot=-1
function glove(parent,x,y,z,rx,ry,side){
 let g=group(parent);g.position.set(x,y,z);g.rotation.set(rx,ry,.02)
 let b=new Build()
 b.b(black,.0,-.008,0,.096,.143,.1,0,0,.08)
 for(let i=0;i<4;i++){
 let h=.041-i*.031
 b.b(mid,-side*.026,h,-.036,.074,.029,.072,0,.12,0)
 b.b(black,-side*.051,h,-.012,.028,.029,.073,0,.07,0)
 b.b(i===0?red:steel,side*.029,h,.037,.051,.023,.031,0,-.12,0)
 }
 b.b(mid,side*.007,.011,.034,.088,.046,.045,0,0,side*.59)
 if(side<0){
 b.bar(black,[0,-.059,.01],[side*.18,-.24,.31],.059,false,1.55,9)
 b.bar(steel,[side*.039,-.088,.071],[side*.117,-.185,.21],.074,false,1.24,9)
 b.bar(orange,[side*.05,-.098,.092],[side*.062,-.114,.115],.079,false,1.04,9)
 }
 b.done(g);return g
}
function makeSword(){
 let g=group(armsScene),b=new Build()
 b.cyl(black,0,-.157,0,.032,.41,12)
 for(let j=0;j<13;j++)b.cyl(j%2?steel:mid,0,-.335+.025*j,0,.034,.018,10,0,.1,.18)
 b.cyl(orange,0,-.368,0,.04,.03,10)
 b.cyl(steel,0,-.016,0,.062,.038,8)
 b.b(black,0,.005,0,.245,.026,.087,0,0,.07)
 for(let s of [-1,1]){
 b.b(edge,s*.095,.017,0,.062,.03,.097,0,0,s*.21)
 b.b(orange,s*.112,.023,0,.023,.034,.099,0,0,s*.21)
 b.e(ice,s*.056,.007,.044,.053,.006,.004)
 }
 b.cyl(steel,0,.055,0,.052,.066,6);b.cyl(0xeda44d,0,.089,0,.049,.016,6)
 b.blade(black,[[-.04,.08],[.04,.08],[.046,.52],[.069,.94],[.092,1.15],[.013,1.05],[-.021,.64]],.028)
 b.blade(steel,[[-.032,.09],[.018,.09],[.036,.56],[.057,.97],[.087,1.135],[.022,1.034],[-.014,.66]],.029)
 b.blade(0x01d7ff,[[-.046,.093],[-.029,.093],[-.009,.66],[.025,1.042],[.09,1.146],[.004,1.072],[-.03,.65]],.031,true)
 b.blade(0xe7ffff,[[-.046,.093],[-.041,.093],[-.025,.65],[.013,1.07],[.09,1.146],[.004,1.072],[-.03,.65]],.032,true)
 b.blade(ice,[[.017,.12],[.022,.12],[.037,.61],[.059,.96],[.032,.62]],.032,true)
 for(let j=0;j<6;j++)b.e(j<2?orange:ice,-.003+j*.0006,.14+j*.017,.016,.012,.004,.002,0,0,-.32)
 b.done(g);hand=glove(g,0,-.128,.008,0,.16,1)
 light(g,ice,-.034,.295,.025,.16,.52,.45)
 return g
}
function makeGun(slot){
 let b=new Build(),g=group(armsScene),color=weapons[slot].color
 let len=[.6,.68,.86][slot],panel=[white,0xd04b20,0x526079][slot]
 b.b(mid,0,-.026,-.188,.137,.122,.47)
 b.b(black,0,-.11,-.037,.082,.193,.107,.24)
 b.b(steel,0,-.118,-.24,.104,.23,.13,-.12)
 b.b(black,0,-.233,-.225,.119,.044,.14,-.12)
 b.b(panel,0,-.148,-.233,.112,.078,.136,-.12)
 b.b(black,0,.02,-.23,.162,.099,.43)
 b.b(steel,0,.038,-.072,.166,.098,.215)
 b.b(panel,0,.02,.028,.157,.086,.052)
 b.b(black,0,.015,.049,.127,.067,.033)
 b.e(color,0,.013,.066,.071,.01,.003)
 for(let i=0;i<4;i++)b.e(color,.044-i*.03,-.013,.067,.016,.005,.002)
 b.b(black,0,.081,-.208,.085,.029,.37)
 for(let j=0;j<10;j++)b.b(steel,0,.098,-.145-j*.026,.084,.012,.017)
 for(let s of [-1,1]){
 b.b(panel,s*.079,.028,-.16,.025,.102,.333,.0,0,.04*s)
 b.b(black,s*.089,.018,-.13,.009,.066,.19)
 b.e(color,s*.095,.028,-.122,.004,.012,.13)
 for(let j=0;j<3;j++)b.b(black,s*.092,.028,-.257-j*.024,.009,.059,.011,-.32)
 b.b(orange,s*.082,.044,.005,.023,.052,.039,.12)
 b.b(black,s*.039,.107,-.059,.017,.055,.034,0,0,-s*.23)
 b.e(color,s*.043,.124,-.039,.009,.01,.008)
 b.cyl(edge,s*.093,-.015,-.054,.012,.012,8,0,0,PI/2)
 }
 if(slot===2){
 b.cyl(black,0,.139,-.23,.067,.31,10,PI/2)
 b.cyl(panel,0,.139,-.23,.068,.168,10,PI/2)
 b.cyl(steel,0,.139,-.083,.072,.043,10,PI/2)
 b.cyl(0x210d38,0,.139,-.058,.057,.01,16,PI/2)
 b.ring(color,0,.139,-.05,.05,.004,0,0,0,true)
 b.e(color,0,.139,-.049,.004,.019,.003);b.e(color,0,.139,-.049,.019,.004,.003)
 for(let s of [-1,1]){
 b.b(black,s*.043,0,-.627,.051,.12,.47)
 b.e(color,s*.068,.013,-.63,.008,.016,.424)
 b.b(panel,s*.041,.048,-.62,.066,.056,.45)
 for(let k=0;k<5;k++)b.b(steel,s*.054,.051,-.427-k*.062,.071,.079,.028)
 }
 }else{
 let count=slot===1?2:1
 for(let i=0;i<count;i++){
 let x=count===1?0:(i-.5)*.103
 b.cyl(black,x,.019,-len+.122,.053,.261,12,PI/2)
 b.cyl(steel,x,.019,-len+.055,.058,.09,12,PI/2)
 b.cyl(color,x,.019,-len+.092,.06,.018,12,PI/2,0,0,true)
 b.cyl(black,x,.019,-len+.017,.061,.037,12,PI/2)
 }
 b.b(panel,0,.037,-.397,.178,.089,.157)
 for(let j=0;j<4;j++)b.b(black,0,.052,-.354-j*.035,.187,.082,.012)
 b.b(mid,0,.099,-.44,.026,.043,.026);b.e(color,0,.118,-.427,.008,.009,.009)
 if(slot===1)b.b(black,0,-.064,-.458,.21,.101,.252)
 }
 b.done(g)
 bolt=new Build().b(black,0,0,0,.129,.031,.135).e(color,0,.016,0,.039,.003,.093).done(g,0,.082,-.027)
 muzzle=group(g);muzzle.position.set(0,.023,-len-.038)
 flashGun=light(muzzle,color,0,0,-.038,.42,.42,1)
 new Build().ball(0xffface,0,0,-.038,.048,.048,.17,true).done(muzzle)
 glove(g,0,-.114,-.007,.18,-.14,-1);return g
}
function equip(slot){
 if(gun){cleanup(gun);armsScene.remove(gun)}
 gun=makeGun(slot);gun.scale.setScalar(slot===2?.769:.836);gunSlot=slot
 if(!sword)sword=makeSword()
}
let forearm=null
function connectArm(){
 if(!forearm){
 let b=new Build()
 b.cyl(black,0,.5,0,.064,1,9,0,0,0,false,1.62)
 b.cyl(steel,0,.52,0,.082,.51,9,0,0,0,false,1.226)
 b.cyl(orange,0,.234,0,.081,.068,9)
 b.cyl(black,0,.684,0,.101,.033,9)
 b.cyl(ice,0,.721,0,.104,.03,9,0,0,0,true)
 forearm=b.done(armsScene)
 }
 let wrist=hand.localToWorld(V(0,-.032,.023)),elbow=V(.48,-.394,-.043).sub(wrist)
 forearm.position.copy(wrist);forearm.scale.y=elbow.length()
 forearm.quaternion.setFromUnitVectors(UP,elbow.normalize())
}
let walk=0,slide=0,slashAnim=0,slashDir=1,cast=0,gunTime=0,landing=0
function pose(dt){
 walk+=dt*(p?.speed||0)*1.4
 let motion=clamp((p?.speed||0)/9),bob=sin(walk)*.011*motion+sin(wall*2.3)*.0027,side=cos(walk*.5)*.009*motion
 let s=slashAnim,f=sin(s*PI),d=slashDir,
 a=s<.5?clamp(s*2):clamp((1-s)*2),sweep=sin(a*PI*.5),power=weapons[gunSlot].delay>.3?1.8:1
 let sx=clamp(swayX,-1,1),sy=clamp(swayY,-1,1)
 gun.position.set(-.241+side-.06*f-.023*sx,-.207+bob-.12*f-.04*slide-.021*sy-.03*landing,-.427+kick*.066*power+slide*.05)
 gun.rotation.set(.061+kick*.132*power+slide*.18+sy*.046,-.154+.12*slide-sx*.052,-.086+side*1.8-.36*slide-.22*f,'YXZ')
 bolt.position.z=-.027+kick*.043
 muzzle.visible=gunTime>0;flashGun.scale.setScalar(.45+random()*.24)
 sword.position.set(.311-side-.43*sweep-.022*sx,-.241-bob+.121*f-.047*slide-.02*sy-.03*landing,-.464-.138*f)
 sword.rotation.set(-.72+.056*sin(wall*1.9)+.07*sy+.135*f,-.19+.24*f+.1*slide,-.863+side+.034*cos(wall*1.7)-.12*slide+2.71*sweep+.25*d*f,'ZXY')
 connectArm()
 gun.updateMatrixWorld();muzzle.getWorldPosition(gunTip)
 gunTip.x*=tan(camera.fov*PI/360)/tan(gearCam.fov*PI/360)
 gunTip.y*=tan(camera.fov*PI/360)/tan(gearCam.fov*PI/360)
 gunTip.applyQuaternion(camera.quaternion).add(camera.position)
}
const ill=0xff1833,lava=0xff491f,hell=0xffbf27,violet=0xe156ff,jade=0x38ffb7
function face(b,col,shell=white){
 b.ball(black,0,.02,0,.64,.55,.59,false,1)
 b.cyl(steel,0,.02,.49,.433,.29,8,PI/2)
 b.cyl(black,0,.02,.617,.372,.19,8,PI/2)
 b.ring(col,0,.02,.732,.273,.03,0,0,0,true,16)
 b.ball(col,0,.023,.71,.195,.19,.105,true,1)
 b.ball(0xfff6bc,0,.031,.804,.073,.105,.023,true,1)
 for(let s of [-1,1]){
 b.b(shell,s*.358,.31,.466,.49,.255,.447,.28,s*.25,s*.4)
 b.b(black,s*.505,-.117,.393,.188,.432,.486,-.21,s*.22,s*.128)
 b.b(shell,s*.482,-.238,.55,.173,.338,.34,-.17,s*.24,-s*.38)
 b.e(col,s*.493,-.21,.723,.054,.21,.026,-.17,s*.24,-s*.38)
 b.bar(col,[s*.36,.427,.36],[s*.825,1.014,.22],.125,true,0,5)
 b.bar(mid,[s*.36,.427,.36],[s*.648,.765,.283],.17,false,.55,5)
 }
 b.b(shell,0,.46,.2,.367,.177,.653,.22)
 b.b(steel,0,-.473,.371,.49,.191,.32,-.16)
}
function botModel(kind){
 let b=new Build(),g=group(),col=kind==='snipe'?violet:kind==='wasp'?hell:ill
 face(b,col,kind==='snipe'?0x9969fc:kind==='wasp'?0xff9322:white)
 for(let s of [-1,1]){
 b.bar(black,[.34*s,0,0],[1.12*s,.04,0],.12)
 b.b(steel,s*.804,0,0,.343,.51,.409,0,0,.18*s)
 if(kind==='snipe'){
 b.b(black,s*.945,.176,-.15,.31,1.304,.54,-.3,.15*s,-.4*s)
 b.e(col,s*.946,.178,.14,.142,1.092,.042,-.3,.15*s,-.4*s)
 b.bar(white,[s*.961,-.328,0],[s*1.383,-1.35,-.32],.156,false,.14)
 }else{
 b.b(kind==='wasp'?orange:white,s*.93,.282,-.044,.35,.348,.758,-.065,.22*s,-.32*s)
 b.cyl(black,s*.959,-.021,-.167,.235,.447,8)
 b.cyl(col,s*.959,-.214,-.167,.21,.171,8,0,0,0,true,.72)
 b.bar(col,[s*.959,-.254,-.167],[s*.959,-.655,-.211],.148,true,.015)
 b.bar(black,[s*1.05,.29,-.26],[s*1.59,.76,-.78],.196,false,.055,4)
 b.bar(col,[s*1.068,.322,-.115],[s*1.59,.76,-.758],.045,true,.01,4)
 }
 }
 if(kind==='snipe'){
 b.cyl(black,0,-.62,.275,.213,1.41,8,PI/2)
 b.cyl(col,0,-.62,.991,.172,.091,10,PI/2,0,0,true)
 b.ring(col,0,0,-.45,1.06,.028,0,0,0,true)
 }
 b.done(g);light(g,col,0,.025,.883,1.6,1,.9)
 if(kind==='wasp')g.scale.setScalar(.69)
 return g
}
function warrior(kind){
 let g=group(),heavy=kind==='brute',lord=kind==='lord',col=lord?0xff3035:heavy?0xff9a12:0xff144c,shell=lord?0xd41c1d:heavy?0xeca226:0xdddfea
 let b=new Build(),head=new Build()
 face(head,col,shell)
 if(lord){
 head.ring(hell,0,.3,-.55,1.28,.066,0,0,0,true)
 head.cyl(black,0,.68,0,1.03,.28,10,0,0,0,false,.42)
 for(let s of [-1,1]){
 head.bar(gold,[s*.252,.48,.68],[s*.989,.969,.8],.168,false,.38)
 head.bar(gold,[s*.96,.936,.788],[s*1.163,1.503,.656],.067,false,.003)
 }
 }
 head.done(g,0,.727,0).scale.setScalar(heavy?.62:.589)
 b.b(black,0,.07,0,.977,.829,.667)
 b.b(mid,0,-.264,0,.676,.42,.55)
 b.b(steel,0,-.385,.239,.79,.18,.232)
 b.cyl(black,0,.38,0,.384,.315)
 b.b(col,0,.429,.315,1.018,.16,.19)
 b.cyl(col,0,.142,.391,.182,.104,6,PI/2,0,0,true)
 b.cyl(white,0,.142,.46,.075,.05,6,PI/2,0,0,true)
 for(let s of [-1,1]){
 b.b(shell,s*.37,.22,.299,.463,.32,.25,.24,0,s*.42)
 b.e(col,s*.364,.135,.457,.29,.047,.04,0,0,s*.392)
 b.b(shell,s*.46,-.488,0,.311,.497,.62,0,0,s*.36)
 b.b(black,s*.645,.126,-.409,.302,.798,.38,.25,0,s*.082)
 b.e(col,s*.645,.226,-.61,.154,.496,.08,.25)
 b.b(black,s*.685,.218,0,.421,.61,.66,0,0,s*.218)
 for(let i=0;i<(heavy||lord?3:2);i++){
 b.b(i===1?steel:shell,s*(.715+.074*i),.395-i*.154,.012,.504,.178,.829,0,0,-s*.17)
 }
 if(lord) b.bar(hell,[s*.73,.465,.0],[s*1.392,.857,-.2],.111,false,.003)
 let leg=new Build()
 leg.b(mid,0,-.206,0,.313,.447,.378,.126)
 leg.b(shell,0,-.566,-.031,.356,.387,.446,-.116)
 leg.b(black,0,-.795,.044,.41,.199,.658)
 leg.b(steel,0,-.448,.223,.324,.232,.167,.25)
 leg.e(col,0,-.756,.366,.236,.025,.022)
 let l=leg.done(g,s*.308,-.382,0);l.name='leg'+s
 let arm=new Build()
 arm.bar(black,[0,0,0],[.11*s,-.473,.081],.15)
 arm.b(steel,s*.09,-.549,.214,.314,.474,.365,-.58,0,.08*s)
 arm.b(black,s*.08,-.656,.408,.302,.237,.304)
 if(heavy){
 arm.cyl(black,s*.129,-.356,.401,.354,1.22,8,PI/2)
 arm.cyl(shell,s*.129,-.356,.435,.388,.479,8,PI/2)
 arm.cyl(col,s*.129,-.356,1.041,.255,.086,8,PI/2,0,0,true)
 arm.cyl(black,s*.129,-.356,1.08,.156,.08,8,PI/2)
 }else{
 arm.bar(steel,[s*.029,-.76,.059],[s*.184,-.493,.78],.066)
 arm.bar(gold,[-s*.117,-.439,.757],[s*.454,-.49,.624],.06)
 arm.bar(col,[s*.167,-.522,.698],[s*.785,.305,2.33],.111,true,.003,5)
 arm.bar(0xfff9c2,[s*.116,-.492,.734],[s*.785,.305,2.33],.051,true,.003,5)
 }
 let a=arm.done(g,s*.723,.23,0);a.name='arm'+s
 }
 b.done(g);light(g,col,0,.724,.54,1.3,.42,.83)
 let size=lord?2.21:heavy?1.39:.943
 g.scale.setScalar(size)
 return g
}
function haloBot(){
 let g=group(),b=new Build()
 face(b,violet,0xede3ff)
 b.done(g).scale.setScalar(2.11)
 b.ring(black,0,0,-.3,2.07,.235)
 b.ring(0xfd6dff,0,0,-.042,2.04,.05,0,0,0,true,40)
 b.ring(white,0,0,-.36,2.795,.133)
 for(let i=0;i<10;i++){
 let a=i/10*TAU,x=sin(a),y=cos(a)
 b.b(steel,x*2.51,y*2.51,-.31,.42,.785,.497,.25,0,-a)
 b.b(white,x*3,y*3,-.289,.68,1.16,.514,.33,0,-a-.21)
 b.e(violet,x*3,y*3,.04,.221,.926,.055,.33,0,-a-.21)
 b.bar(violet,[x*3.01,y*3.01,-.26],[x*4.38,y*4.38,-.87],.19,true,0,5)
 }
 b.done(g).name='halo'
 light(g,violet,0,0,1.86,4,2,1)
 return g
}
function dragonHead(){
 let g=group(),b=new Build(),col=0xff330e,plate=0x30394d,brass=0xffad47
 b.ball(black,0,.11,0,1.48,1.13,1.73,false,1)
 b.ball(plate,0,.577,.246,1.35,1.014,1.529,false,1)
 b.b(plate,0,-.133,1.32,1.718,.748,1.933,-.095)
 b.b(mid,0,-.029,2.13,1.921,.607,.917,-.09)
 b.b(black,0,-.37,2.014,1.911,.287,1.197,.053)
 b.b(col,0,-.484,1.791,1.577,.348,1.304,0,0,0,true)
 b.ball(0xffba38,0,-.549,1.05,1.029,.643,1.179,true)
 b.bar(brass,[0,1.48,-.087],[0,.504,2.25],.242,false,.24,5)
 b.bar(hell,[0,1.46,.33],[0,2.37,-1.21],.272,true,.03,5)
 b.cyl(brass,0,1.16,1.056,.435,.36,6,PI/3)
 b.ball(0xff5814,0,1.232,1.267,.322,.36,.327,true)
 b.ball(0xffec98,0,1.251,1.49,.161,.203,.159,true)
 let jaw=new Build()
 jaw.b(plate,0,-.111,.88,1.54,.38,2.27,.078)
 jaw.b(brass,0,-.253,1.93,1.68,.26,.584,.092)
 jaw.b(col,0,.056,1.24,1.389,.082,1.51,0,0,0,true)
 for(let s of [-1,1]){
 b.ball(col,s*.812,.438,1.223,.556,.246,.501,true)
 b.b(0xffeea1,s*.797,.44,1.619,.703,.129,.16,.16,.43*s,.313*s,true)
 b.b(black,s*.829,.785,1.303,1.063,.373,.649,.023,s*.43,s*.4)
 b.b(brass,s*.879,.673,1.55,1.153,.112,.35,.06,s*.48,s*.36)
 b.b(brass,s*.481,.227,2.379,.533,.205,.508,.055,0,.139*s)
 b.b(black,s*.463,.237,2.558,.291,.106,.27,0,0,.15*s)
 b.bar(brass,[s*.704,1.007,.06],[s*1.473,2.188,-1.866],.289,false,.52)
 b.bar(brass,[s*1.448,2.153,-1.806],[s*1.554,3.01,-2.61],.161,false,.004)
 b.bar(brass,[s*1.164,1.772,-1.15],[s*1.994,1.826,-2.19],.158,false,.004)
 b.bar(brass,[s*1.058,1.516,-.826],[s*.991,2.565,-1.181],.123,false,.01)
 for(let j=0;j<5;j++){
 let y=.87-.399*j
 b.bar(j%2?plate:mid,[s*1.014,y,.53],[s*(2.024+.142*j),y+y*.827,-1.851],.486,false,.022,5)
 b.bar(j===2?hell:col,[s*1.273,y+.055,.41],[s*(2.394+.132*j),y+y*.91,-2.051],.142,true,.022,5)
 b.bar(0xffecc2,[s*.789,-.479,2.389-j*.293],[s*.748,j===0?-1.16:-.754,2.354-j*.293],j===0?.173:.11,false,.005)
 jaw.bar(white,[s*.671,.01,1.77-j*.275],[s*.674,.312,1.816-j*.275],.088,false,.01)
 }
 let points=[[s*.756,-.182,2.413],[s*1.78,-.171,2.656],[s*2.939,.61,2.295],[s*3.519,.736,1.275],[s*4.291,-.11,-.51],[s*5.442,-.176,-1.989]]
 let curve=new T.CatmullRomCurve3(points.map(q=>V(...q)))
 b.add(new T.TubeGeometry(curve,24,.055,5,false),0xff561c,true)
 b.bar(brass,[s*.73,-.2,2.45],[s*1.478,-.18,2.623],.12,false,.61)
 light(g,0xff4109,s*.776,.444,1.868,2.38,1.241,.91)
 }
 b.done(g);jaw.done(g,0,-.862,.32).name='jaw'
 light(g,col,0,-.676,2.505,3.22,1.963,.96)
 g.scale.setScalar(1.36)
 return g
}
function dragonLink(){
 let b=new Build()
 b.cyl(black,0,0,0,1.091,2.27,10,PI/2)
 b.cyl(0x424858,0,0,-.061,1.197,1.32,10,PI/2,0,0,false,.83)
 b.cyl(0xff3b12,0,0,.713,1.086,.141,10,PI/2,0,0,true)
 for(let s of [-1,1]){
 b.b(steel,s*.919,.451,-.149,.419,.96,1.739,0,.217*s,-.466*s)
 b.b(0xff8441,s*1.074,.45,-.074,.175,.071,1.632,0,.217*s,-.466*s,true)
 b.bar(mid,[s*.781,.444,.355],[s*1.83,1.255,-1.624],.353,false,.015,5)
 }
 b.bar(red,[0,.92,.374],[0,2.09,-1.26],.501,false,.016,5)
 b.bar(0xff6d1c,[0,1.02,.446],[0,2.18,-1.297],.231,true,.002,5)
 return b.done()
}
function model(kind){
 if(!models[kind]){
 let o=kind==='anchor'||kind==='satellite'?sealModel(kind):kind==='dragon'?dragonHead():kind==='link'?dragonLink():kind==='halo'?haloBot():['lord','brute','blade'].includes(kind)?warrior(kind):botModel(kind)
 o.traverse(a=>a.userData.shared=true);models[kind]=o
 }
 return models[kind].clone()
}
function actor(kind){
 let root=model(kind);foes.add(root)
 let item={root,kind,scale:root.scale.x,parts:{},meshes:[]}
 root.traverse(o=>{if(o.name)item.parts[o.name]=o;if(o.isMesh)item.meshes.push(o)})
 return item
}
const hitM=bodyMat.clone();hitM.emissive=C(0xf55438);hitM.emissiveIntensity=.18
function tintActor(e,flag){
 if(e.lit===flag)return
 e.lit=flag
 hitM.emissiveIntensity=opts.flash*.0028;for(let o of e.meshes)o.material=o.userData.em?glowMat:flag?hitM:bodyMat
}
function animateActor(e,t){
 let part=e.parts
 if(part.halo)part.halo.rotation.z=t*1.89
 if(part.jaw)part.jaw.rotation.x=.064+.058*sin(t*3.8)+(e.wind>0?.355:0)
 if(part.arm1){
 let speed=clamp(e.pace||0),a=e.swing||0,b=e.wind>0?1:0
 for(let s of [-1,1]){
 part['leg'+s].rotation.x=sin(t*10+e.id)*speed*.61*s
 part['arm'+s].rotation.x=e.kind==='brute'?speed*.097*sin(t*10)*s:-.18+.157*sin(t*10)*speed*s-b*.73+a*1.19
 part['arm'+s].rotation.y=s*(b*.76-a*.58)
 }
 }
}

function sealModel(id){
 let b=new Build(),g=group(),a=id==='anchor',col=a?hell:violet
 if(a){
 b.cyl(black,0,0,0,.727,2.47,6)
 b.cyl(gold,0,-1.13,0,.94,.42,6)
 b.cyl(mid,0,1.13,0,.94,.42,6)
 b.ring(hell,0,0,0,1.36,.07,0,0,0,true,6)
 for(let i=0;i<4;i++){
 let x=sin(i*PI/2+.79),y=cos(i*PI/2+.79)
 b.b(black,x*1.39,y*1.39,0,.42,.88,.54,0,0,-i*PI/2-.79)
 b.e(hell,x*1.39,y*1.39,.28,.11,.78,.025,0,0,-i*PI/2-.79)
 }
 }else{
 b.ring(steel,0,0,0,.97,.126,0,0,0,false,12)
 for(let i=0;i<6;i++){
 let x=sin(i*PI/3),y=cos(i*PI/3)
 b.b(white,x*.943,y*.943,.01,.369,.77,.42,0,0,-i*PI/3)
 b.e(violet,x*1.085,y*1.085,.231,.24,.418,.03,0,0,-i*PI/3)
 }
 }
 b.ball(mid,0,0,.29,.854,.85,.76,false,1)
 b.ball(col,0,0,.626,.649,.651,.544,true,1)
 b.ball(0xfffbde,0,0,.98,.31,.451,.213,true,0)
 b.done(g);light(g,col,0,0,1.27,3,3,.88)
 return g
}
let echoGirl=null,echoCape=null,echoParts={},echoPos=V(),echoClock=0,echoCd=0,echoSlash=0,echoTarget=null,echoMark=V()
function makeEcho(){
 let g=group(scene),b=new Build(),rim=0x35dff8,dark=0x093458,mid=0x097c9e,accent=0x8affff
 b.ball(dark,0,1.66,.08,.184,.219,.21,false,1)
 b.ball(mid,0,1.76,.028,.223,.189,.24)
 for(let j=0;j<8;j++){
 let a=j*TAU/8,x=sin(a),z=cos(a)
 b.bar(accent,[x*.123,1.852,z*.123],[x*.243,1.565+.17*z,z*.21-.084],.096,false,.014,4)
 }
 b.e(accent,0,1.67,.262,.277,.052,.018)
 b.cyl(rim,0,1.447,0,.235,.132,8)
 b.cyl(dark,0,1.175,0,.164,.493,6,0,0,0,false,1.353)
 b.cyl(mid,0,.955,0,.252,.226,8,0,0,0,false,.836)
 b.e(accent,0,1.26,-.221,.08,.234,.032)
 for(let s of [-1,1]){
 b.b(mid,s*.238,1.375,0,.231,.226,.331,0,0,-s*.19)
 b.e(accent,s*.238,1.372,-.172,.156,.036,.031)
 b.bar(dark,[s*.256,1.329,.035],[s*.414,1.218,.32],.114,false,.78)
 b.bar(mid,[s*.414,1.218,.318],[s*.224,1.358,.683],.087,false,1.12)
 b.bar(dark,[s*.125,.931,0],[s*.213,.542,.118],.139,false,.76)
 b.bar(mid,[s*.212,.591,.118],[s*.26,.17,-.188],.124,false,.63)
 b.e(accent,s*.235,.384,-.144,.035,.29,.035,.627)
 b.b(dark,s*.26,.116,-.073,.174,.16,.347)
 }
 b.b(dark,.24,1.43,.788,.178,.208,.592)
 b.e(accent,.24,1.452,.912,.188,.077,.523)
 let m=new T.MeshBasicMaterial({transparent:true,vertexColors:true,opacity:.86,side:T.DoubleSide})
 let lit=basic(0x8affff,{transparent:true,opacity:.94,blending:T.AdditiveBlending,depthWrite:false})
 b.done(g,0,0,0,[m,lit])
 let blade=new Build().bar(accent,[-.184,0,.42],[-1.43,-.54,.961],.042,true,.23)
 echoParts.katana=blade.done(g,0,1.39,.231,[m,lit])
 let ribbon=new Build()
 ribbon.b(0x00d9ff,0,0,-.493,.11,.189,1,-.096,0,.27)
 ribbon.b(rim,.189,.058,-1.24,.071,.154,.693,.317,-.58,.41)
 echoCape=ribbon.done(g,0,1.47,-.175,[m,lit])
 light(g,ice,0,1.1,0,1.4,2.6,.72)
 g.visible=false
 return g
}
function createEcho(){
 if(echoClock<=0){
 echoGirl??=makeEcho()
 echoPos.copy(p.pos).addScaledVector(dirs(p.yaw),4.3).addScaledVector(dirs(p.yaw-PI/2),-3.3)
 echoGirl.position.copy(echoPos);echoGirl.visible=true;echoCd=.21;echoSlash=0;echoTarget=null
 burst(echoPos.clone().addScaledVector(UP,1),ice,2.51);ring(echoPos,ice,1.36)
 sound('pick')
 }
 echoClock=4.1
}
function echoFight(dt){
 if(echoClock<=0)return
 echoClock-=dt;echoCd-=dt;echoSlash=max(0,echoSlash-dt*3.21)
 if(echoClock<=0){
 echoGirl.visible=false;sparks(echoPos,ice,14);return
 }
 let target=isLive(echoTarget)&&!shielded(echoTarget)?echoTarget:nearest(eye,68)
 echoTarget=target
 let side=dirs(p.yaw-PI/2)
 let want=p.pos.clone().addScaledVector(dirs(p.yaw),4.96).addScaledVector(side,-3.7)
 if(target&&echoSlash>0)want.copy(target.pos).addScaledVector(side,-1.65)
 want.x=clamp(want.x,-21.6,21.6);want.z=clamp(want.z,-21.6,21.6);want.y=.16+sin(now*4)*.125+clamp(want.y*.6,0,4.7)
 let prev=echoPos.clone()
 echoPos.lerp(want,1-exp(-(echoSlash>0?15:5.63)*dt))
 echoGirl.position.copy(echoPos)
 echoGirl.scale.setScalar(min(1,echoClock*4.28))
 echoGirl.visible=eye.distanceTo(echoPos)>2.5
 echoCape.rotation.x=.26*sin(now*5)+.13;echoCape.rotation.y=1+.21*cos(now*7)
 echoParts.katana.rotation.z=sin(echoSlash*PI)*2.8
 if(prev.distanceTo(echoPos)>.14)beam(prev.addScaledVector(UP,1),echoPos.clone().addScaledVector(UP,1),ice,.063,.2)
 if(!target)return
 let v=target.pos.clone().sub(echoPos);echoGirl.rotation.y=atan2(v.x,v.z)
 if(echoCd<0){
 let from=echoPos.clone().addScaledVector(UP,1.4).addScaledVector(v.normalize(),.87)
 if(echoPos.distanceTo(target.pos)<7.55){
 echoCd=.64;echoSlash=1
 lightning(from,target.pos,ice,.084,.168);damage(target,37,'clone')
 }else{
 echoCd=.193
 beam(from,target.pos.clone(),ice,.058,.113);damage(target,9,'clone')
 }
 burst(from,ice,1.09);sparks(target.pos,ice,4)
 }
}
