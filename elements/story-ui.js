/* CREL illustrated autoplay and procedural sound effects */
function sceneCue(scene,index){
 const cues={"intro:1":"raid","intro:3":"greyders","human:1":"greyders","wizard:0":"barrier","idea:2":"greyders","module:1":"plasma"};
 return cues[scene+":"+index]||null;
}
function comicSound(root){
 let audio=null,enabled=true,epoch=0,voices=new Set(),noise=null;
 function unlock(){
  if(!enabled)return;
  try{const C=root.AudioContext||root.webkitAudioContext;if(!C)return;if(!audio)audio=new C();if(audio.state==="suspended")Promise.resolve(audio.resume()).catch(()=>{});}catch{}
 }
 function stop(){
  epoch++;
  for(const n of voices){try{n.stop();}catch{}}
  voices.clear();
 }
 function track(n){voices.add(n);n.onended=()=>voices.delete(n);}
 function oscillator(at,length,from,to,volume,type="sine"){
  const o=audio.createOscillator(),g=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+length);
  o.connect(g);g.connect(audio.destination);track(o);o.start(at);o.stop(at+length+.01);
 }
 function rumble(at,length,cutoff,volume){
  if(!noise){noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.8),audio.sampleRate);const a=noise.getChannelData(0);let v=0;for(let i=0;i<a.length;i++){v=.82*v+.18*(Math.random()*2-1);a[i]=v;}}
  const n=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
  n.buffer=noise;f.type="lowpass";f.frequency.value=cutoff;
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.018);g.gain.exponentialRampToValueAtTime(.0001,at+length);
  n.connect(f);f.connect(g);g.connect(audio.destination);track(n);n.start(at);n.stop(at+length);
 }
 function impact(at,volume){
  oscillator(at,.44,112,38,volume);oscillator(at,.24,230,70,volume*.22,"triangle");rumble(at,.52,320,volume*.65);
 }
 function play(cue){
  if(!cue||!enabled||!audio||audio.state==="closed")return;
  const token=epoch;
  const start=()=>{
   if(token!==epoch||!enabled||audio.state!=="running")return;
   try{
    const t=audio.currentTime+.025;
    // These are diegetic event effects, never page-turn chimes.
    switch(cue){
     case "greyders":impact(t+.25,.22);impact(t+.8,.25);impact(t+1.42,.29);rumble(t+1.4,.72,115,.11);break;
     case "raid":impact(t+.2,.18);impact(t+.62,.22);break;
     case "barrier":rumble(t+.28,.32,570,.13);oscillator(t+.29,.35,380,120,.055,"triangle");break;
     case "plasma":oscillator(t+.35,.42,95,240,.055,"triangle");rumble(t+.38,.4,650,.055);break;
     case "laser":oscillator(t,.24,1050,145,.11,"triangle");rumble(t,.18,1250,.06);break;
    }
   }catch{}
  };
  if(audio.state==="running")start();else if(audio.state==="suspended")Promise.resolve(audio.resume()).then(start).catch(()=>{});
 }
 return {unlock,play,stop,setEnabled(v){enabled=!!v;if(!enabled)stop();}};
}
function storyUI(root){
 const {scenes,goals,storyCore}=root.CrelStoryData,api=storyCore(scenes,goals),doc=root.document,$=id=>doc.getElementById(id);
 const store="crel:story:v1",soundStore="crel:story:sound:v1";let s=api.normalize(null),discovered=[],replay=null;
 try{s=api.normalize(JSON.parse(root.localStorage.getItem(store)||"null"));}catch{}
 let muted=false;try{muted=root.localStorage.getItem(soundStore)==="off";}catch{}
 let auto=true,timer=null,ticket=0,activeKey="",pausedByVisibility=false;
 const sound=comicSound(root);sound.setEnabled(!muted);
 const dialog=$("storyDialog"),targetDialog=$("counterDialog"),pic=$("storyPicture"),progress=$("storyProgress");
 function save(){try{root.localStorage.setItem(store,JSON.stringify(s));}catch{}}
 function show(d){if(!d.open)d.showModal();}
 function close(d){if(d.open)d.close();}
 function stopTimer(){ticket++;if(timer!==null){root.clearTimeout(timer);timer=null;}progress.style.transition="none";progress.style.width="0%";}
 function cutDelay(caption){return Math.max(4200,Math.min(6500,Math.round(caption.length*90+1600)));}
 function schedule(caption){stopTimer();if(!auto||doc.hidden)return;const ms=cutDelay(caption),token=ticket;progress.style.transition="none";progress.style.width="0%";void progress.offsetWidth;progress.style.transition="width "+ms+"ms linear";progress.style.width="100%";timer=root.setTimeout(()=>{if(token===ticket&&auto&&!doc.hidden){timer=null;step(false);}},ms);}
 function renderSound(){const b=$("storySound");b.textContent=muted?"🔇 소리 끔":"🔊 소리 켬";b.setAttribute("aria-pressed",String(!muted));}
 function renderAuto(){$("storyAuto").textContent=auto?"⏸ 일시정지":"▶ 자동재생";$("storyAuto").setAttribute("aria-pressed",String(auto));}
 function render(){
  const active=replay||s;
  $("storyGoal").textContent=s.stage==="credits"?"프롤로그 시작":s.stage==="both"?"목표: "+goals.both.map((v,i)=>(discovered.includes(["revolution","civilization"][i])?"✓ ":"○ ")+v).join(" & "):s.stage==="done"?"3장 완료 · 다음 장에서 계속":"목표: "+(goals[s.stage]||[]).join(" & ");
  renderAuto();renderSound();
  if(active.scene){
   close(targetDialog);const scene=scenes[active.scene],i=Math.min(active.index,scene.panels.length-1),[visual,caption,art]=scene.panels[i];const k=(replay?"replay:":"story:")+active.scene+":"+i;
   $("storyTitle").textContent=scene.title;$("storyNumber").textContent=(i+1)+" / "+scene.panels.length;$("storyCaption").textContent=caption;$("storyNext").textContent=i+1===scene.panels.length?"계속":"다음 ▶";$("storyCredits").hidden=true;$("storyComic").hidden=false;show(dialog);
   if(k!==activeKey){sound.stop();activeKey=k;const img=doc.createElement("img");img.alt=caption;img.src="story-art/"+art+".webp?v=061";img.decoding="async";pic.dataset.scene=visual;pic.replaceChildren(img);if(!muted&&!doc.hidden&&auto)sound.play(sceneCue(active.scene,i));schedule(caption);}
  }else if(s.stage==="credits"&&!replay){stopTimer();sound.stop();activeKey="";$("storyTitle").textContent="CREL · 크렐";$("storyNumber").textContent="";$("storyCredits").hidden=false;$("storyComic").hidden=true;show(dialog);}
  else {stopTimer();if(activeKey)sound.stop();activeKey="";close(dialog);if(s.stage==="counter"){show(targetDialog);renderTarget();}else close(targetDialog);}
 }
 function evaluate(){if(replay){render();return;}s=api.advance(s,discovered);save();render();}
 function step(gesture){if(gesture)sound.unlock();sound.stop();stopTimer();if(replay){replay=api.next(replay);if(!replay.scene)replay=null;}else{s=api.next(s);save();}activeKey="";evaluate();}
 function renderTarget(){$("counterScore").textContent=s.hits+" / 3";const positions=[[20,32],[72,58],[46,20]],p=positions[s.hits%3];$("counterTarget").style.left=p[0]+"%";$("counterTarget").style.top=p[1]+"%";}
 function currentCaption(){const a=replay||s;if(!a.scene)return null;const p=scenes[a.scene].panels;return p[Math.min(a.index,p.length-1)][1];}
 $("storyStart").addEventListener("click",()=>{sound.unlock();auto=true;s=api.start(s);save();render();});
 $("storyNext").addEventListener("click",()=>step(true));
 $("storySkip").addEventListener("click",()=>{sound.unlock();sound.stop();stopTimer();if(replay)replay=null;else{while(s.scene)s=api.next(s);save();}activeKey="";evaluate();});
 $("storyAuto").addEventListener("click",()=>{sound.unlock();auto=!auto;renderAuto();const cap=currentCaption();if(auto&&cap)schedule(cap);else{stopTimer();sound.stop();}});
 $("storySound").addEventListener("click",()=>{muted=!muted;sound.setEnabled(!muted);if(!muted)sound.unlock();try{root.localStorage.setItem(soundStore,muted?"off":"on");}catch{}renderSound();});
 $("storyReplay").addEventListener("click",()=>{sound.unlock();close($("settingsDialog"));auto=true;replay=api.start(api.normalize(null));activeKey="";render();});
 $("counterTarget").addEventListener("click",()=>{sound.unlock();s=api.hit(s);save();if(s.scene)close(targetDialog);evaluate();sound.play("laser");});
 doc.addEventListener("visibilitychange",()=>{if(doc.hidden){pausedByVisibility=true;stopTimer();sound.stop();}else if(pausedByVisibility){pausedByVisibility=false;const cap=currentCaption();if(auto&&cap)schedule(cap);}});
 doc.addEventListener("pointerdown",()=>sound.unlock(),{capture:true,passive:true});
 doc.addEventListener("keydown",()=>sound.unlock(),{capture:true});
 for(const d of [dialog,targetDialog])d.addEventListener("cancel",ev=>ev.preventDefault());
 return {update(ids){discovered=[...ids];evaluate();},reset(){stopTimer();sound.stop();replay=null;s=api.normalize(null);activeKey="";auto=true;save();render();}};
}
if(typeof module==='object'&&module.exports)module.exports={storyUI,comicSound,sceneCue};else window.CrelStoryUI=storyUI;
