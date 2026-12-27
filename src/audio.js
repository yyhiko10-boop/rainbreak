let ac,master,sounds,musicBus,musicFilter,noiseBuf,music=$('theme'),captureOut,volumeLast={},musicTrack
function startAudio(){
 if(!window.AudioContext)return
 try{
 if(!ac){
 ac=new AudioContext({latencyHint:'interactive'})
 master=ac.createGain();sounds=ac.createGain();musicBus=ac.createGain()
 let lim=ac.createDynamicsCompressor();lim.threshold.value=-12;lim.ratio.value=5;lim.knee.value=9;lim.attack.value=.003;lim.release.value=.13
 sounds.connect(lim);musicBus.connect(lim);lim.connect(master);master.connect(ac.destination)
 musicFilter=ac.createBiquadFilter();musicFilter.type='lowpass';musicFilter.frequency.value=18500
 musicTrack=ac.createMediaElementSource(music);musicTrack.connect(musicFilter).connect(musicBus)
 noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 let data=noiseBuf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=random()*2-1
 }
 if(ac.state!=='running')ac.resume().catch(()=>{})
 mix();if(music.paused&&opts.bgm>0&&!opts.mute)music.play().catch(()=>{})
 }catch(err){}
}
function mix(){
 if(!ac)return
 let playing=mode==='play'
 master.gain.setTargetAtTime(opts.mute?0:.81,ac.currentTime,.02)
 sounds.gain.setTargetAtTime(opts.vol*.012,ac.currentTime,.02)
 musicBus.gain.setTargetAtTime(opts.bgm*.01*(playing?.92:.49),ac.currentTime,.18)
 musicFilter.frequency.setTargetAtTime(playing?19000:1850,ac.currentTime,.15)
}
function chirp(a,b,len,amp,type='sine',delay=0,pan=0,atk=.002){
 let t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain(),s=ac.createStereoPanner()
 o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len)
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(amp,t+atk);g.gain.exponentialRampToValueAtTime(.00001,t+len)
 s.pan.value=pan;o.connect(g).connect(s).connect(sounds);o.start(t);o.stop(t+len+.006)
}
function hiss(f,end,len,amp,delay=0,pan=0,atk=.001,type='bandpass'){
 let t=ac.currentTime+delay,o=ac.createBufferSource(),bi=ac.createBiquadFilter(),g=ac.createGain(),s=ac.createStereoPanner()
 o.buffer=noiseBuf;bi.type=type;bi.Q.value=.85;bi.frequency.setValueAtTime(f,t);bi.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(amp,t+atk);g.gain.exponentialRampToValueAtTime(.00001,t+len)
 s.pan.value=pan;o.connect(bi).connect(g).connect(s).connect(sounds);o.start(t,random()*.25);o.stop(t+len+.002)
}
function sound(id,pan=0){
 if(!ac||opts.mute||opts.vol<=0||ac.state==='suspended')return
 let t=ac.currentTime
 if((volumeLast[id]??-2)>t-(id==='hit'?.049:id==='explode'?.075:.027))return
 volumeLast[id]=t
 let a=rr(.91,1.08)
 switch(id){
 case 'gun0':hiss(5100*a,700,.135,.36,0,-.21);chirp(222*a,51,.176,.41,'triangle');hiss(7800,6100,.075,.19,.042,-.31);chirp(1712*a,227,.058,.064,'sawtooth');break
 case 'gun1':hiss(6600,370,.45,.76,0,-.18);chirp(216,32,.49,.78);hiss(555,121,.44,.65,.037);hiss(1100,6200,.19,.43,.243,-.4,.026);hiss(6900,710,.16,.41,.38,-.28);break
 case 'gun2':chirp(2840,112,.41,.23,'sawtooth');chirp(278,42,.53,.68);hiss(5203,1290,.57,.71);chirp(277,1981,.37,.18,'triangle',.11,.25,.05);break
 case 'hit':hiss(6513,1655,.102,.186);chirp(904*a,218,.084,.18,'triangle');break
 case 'crit':chirp(1870*a,1332,.135,.139);hiss(7902,3100,.12,.295);break
 case 'explode':hiss(1140,97,.61,.79,0,pan);chirp(193*a,33,.47,.53,'sine',0,pan);hiss(4258,733,.31,.35,.041,pan);break
 case 'charge':chirp(422,1359,.44,.076,'sawtooth',0,pan,.18);break
 case 'enemy':chirp(567,71,.269,.164,'triangle',0,pan);hiss(904,5822,.162,.195,0,pan);break
 case 'danger':chirp(1082,791,.264,.097,'square',0,pan);chirp(1094,901,.232,.09,'square',.151,pan);break
 case 'blade':hiss(420,7390,.242,.72,0,-.3,.052);hiss(5703,499,.241,.41,.068,.39,.025);chirp(391,49,.193,.53,'triangle');chirp(5357,4081,.326,.064);break
 case 'cleave':hiss(2518,181,.26,.48);chirp(182,25,.25,.49);chirp(1703,1308,.41,.114,'triangle');break
 case 'parry':hiss(10800,3260,.243,.71);chirp(1860,1688,.926,.294);chirp(3108,2880,.69,.143);chirp(196,28,.504,.67);break
 case 'dash':hiss(157,2385,.361,.66,0,0,.027);chirp(173,35,.276,.34);break
 case 'jump':hiss(205,1392,.243,.39);break
 case 'land':hiss(432,112,.21,.42);chirp(94,50,.142,.268);break
 case 'hurt':hiss(420,114,.381,.764);chirp(119,38,.285,.399,'sawtooth');break
 case 'pick':chirp(713,1822,.219,.141);chirp(1192,2114,.27,.13,'sine',.056);break
 case 'ready':chirp(318,1030,.46,.181,'triangle');chirp(1491,1487,.47,.14,'sine',.098);break
 case 'ult':hiss(220,9914,.529,.91,0,0,.22);chirp(93,1176,.61,.268,'triangle');hiss(5118,182,1.34,.886,.26);chirp(213,24,1.24,.818,'sine',.219);for(let i=0;i<6;i++)hiss(10000,2913,.225,.48,.23+i*.068,rr(-1,1));break
 case 'boss':hiss(113,930,1.27,.72,0,0,.17);chirp(68,25,1.25,.63,'sawtooth',0,0,.115);chirp(144,43,1.14,.382,'triangle',.087,0,.131);break
 case 'ok':hiss(7201,2000,.091,.29);chirp(958,1485,.106,.101);break
 case 'over':chirp(320,27,1.071,.423,'triangle');hiss(1710,85,.976,.46);break
 }
}
