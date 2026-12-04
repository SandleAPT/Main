/* CREL illustrated autoplay and procedural sound effects */
function comicSound(root){
 let audio=null,enabled=true;
 function unlock(){
  if(!enabled)return;
  try{const C=root.AudioContext||root.webkitAudioContext;if(!C)return;if(!audio)audio=new C();if(audio.state==="suspended")Promise.resolve(audio.resume()).catch(()=>{});}catch{}
 }
 function play(visual){
  if(!enabled||!audio||audio.state==="closed")return;
  const notes={castle:[523,659,784],raid:[330,277,220],shield:[392,523,659],dark:[196,233,196],desk:[440,587,659],life:[523,784,1047],idea:[659,880,1175],electric:[440,740,990],circuit:[523,698,880],laser:[784,988,1319]};
  const start=()=>{
   if(!enabled||audio.state!=="running")return;
   try{const t=audio.currentTime;for(const [i,f] of (notes[visual]||notes.desk).entries()){const o=audio.createOscillator(),g=audio.createGain();o.type="sine";o.frequency.value=f;const at=t+i*.115;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.085,at+.022);g.gain.exponentialRampToValueAtTime(.0001,at+.22);o.connect(g);g.connect(audio.destination);o.start(at);o.stop(at+.23);}}catch{}
  };
  if(audio.state==="running")start();else if(audio.state==="suspended")Promise.resolve(audio.resume()).then(start).catch(()=>{});
 }
 return {unlock,play,setEnabled(v){enabled=!!v;}};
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
   if(k!==activeKey){activeKey=k;const img=doc.createElement("img");img.alt=caption;img.src="story-art/"+art+".webp?v=061";img.decoding="async";pic.dataset.scene=visual;pic.replaceChildren(img);if(!muted&&!doc.hidden)sound.play(visual);schedule(caption);}
  }else if(s.stage==="credits"&&!replay){stopTimer();activeKey="";$("storyTitle").textContent="CREL · 크렐";$("storyNumber").textContent="";$("storyCredits").hidden=false;$("storyComic").hidden=true;show(dialog);}
  else {stopTimer();activeKey="";close(dialog);if(s.stage==="counter"){show(targetDialog);renderTarget();}else close(targetDialog);}
 }
 function evaluate(){if(replay){render();return;}s=api.advance(s,discovered);save();render();}
 function step(gesture){if(gesture)sound.unlock();stopTimer();if(replay){replay=api.next(replay);if(!replay.scene)replay=null;}else{s=api.next(s);save();}activeKey="";evaluate();}
 function renderTarget(){$("counterScore").textContent=s.hits+" / 3";const positions=[[20,32],[72,58],[46,20]],p=positions[s.hits%3];$("counterTarget").style.left=p[0]+"%";$("counterTarget").style.top=p[1]+"%";}
 function currentCaption(){const a=replay||s;if(!a.scene)return null;const p=scenes[a.scene].panels;return p[Math.min(a.index,p.length-1)][1];}
 $("storyStart").addEventListener("click",()=>{sound.unlock();auto=true;s=api.start(s);save();render();});
 $("storyNext").addEventListener("click",()=>step(true));
 $("storySkip").addEventListener("click",()=>{sound.unlock();stopTimer();if(replay)replay=null;else{while(s.scene)s=api.next(s);save();}activeKey="";evaluate();});
 $("storyAuto").addEventListener("click",()=>{sound.unlock();auto=!auto;renderAuto();const cap=currentCaption();if(auto&&cap)schedule(cap);else stopTimer();});
 $("storySound").addEventListener("click",()=>{muted=!muted;sound.setEnabled(!muted);if(!muted)sound.unlock();try{root.localStorage.setItem(soundStore,muted?"off":"on");}catch{}renderSound();});
 $("storyReplay").addEventListener("click",()=>{sound.unlock();close($("settingsDialog"));auto=true;replay=api.start(api.normalize(null));activeKey="";render();});
 $("counterTarget").addEventListener("click",()=>{sound.unlock();sound.play("laser");s=api.hit(s);save();if(s.scene)close(targetDialog);evaluate();});
 doc.addEventListener("visibilitychange",()=>{if(doc.hidden){pausedByVisibility=true;stopTimer();}else if(pausedByVisibility){pausedByVisibility=false;const cap=currentCaption();if(auto&&cap)schedule(cap);}});
 doc.addEventListener("pointerdown",()=>sound.unlock(),{capture:true,passive:true});
 doc.addEventListener("keydown",()=>sound.unlock(),{capture:true});
 for(const d of [dialog,targetDialog])d.addEventListener("cancel",ev=>ev.preventDefault());
 return {update(ids){discovered=[...ids];evaluate();},reset(){stopTimer();replay=null;s=api.normalize(null);activeKey="";auto=true;save();render();}};
}
if(typeof module==='object'&&module.exports)module.exports={storyUI,comicSound};else window.CrelStoryUI=storyUI;
