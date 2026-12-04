/* CREL illustrated autoplay and procedural sound effects */
function sceneCue(scene,index){
 const cues={"intro:1":"raid","intro:3":"greyders","human:1":"greyders","wizard:0":"barrier","idea:2":"greyders","module:1":"plasma","c4intro:0":"greyders","c4activate:0":"barrier","c4ending:0":"raid","c6reveal:1":"greyders","c6reveal:2":"barrier"};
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
function storyUI(root,onReward=()=>{}){
 const {scenes,goals,storyCore,challengeSpec,challengeCore}=root.CrelStoryData,api=storyCore(scenes,goals),ch=challengeCore?.(),doc=root.document,$=id=>doc.getElementById(id);
 const store="crel:story:v1",soundStore="crel:story:sound:v1";let s=api.normalize(null),discovered=[],replay=null;
 try{s=api.normalize(JSON.parse(root.localStorage.getItem(store)||"null"));}catch{}
 let muted=false;try{muted=root.localStorage.getItem(soundStore)==="off";}catch{}
 let auto=true,timer=null,ticket=0,activeKey="",pausedByVisibility=false;
 const sound=comicSound(root);sound.setEnabled(!muted);
 const dialog=$("storyDialog"),targetDialog=$("counterDialog"),pic=$("storyPicture"),progress=$("storyProgress"),challengeDialog=$("challengeDialog"),activationDialog=$("activationDialog"),finalDialog=$("finalDialog"),networkDialog=$("networkDialog");
 let challengeTimer=null,selection=[],challengeMessage="";
 function save(){try{root.localStorage.setItem(store,JSON.stringify(s));}catch{}}
 function show(d){if(!d.open)d.showModal();}
 function close(d){if(d?.open)d.close();}
 function stopTimer(){ticket++;if(timer!==null){root.clearTimeout(timer);timer=null;}progress.style.transition="none";progress.style.width="0%";}
 function cutDelay(caption){return Math.max(4200,Math.min(6500,Math.round(caption.length*90+1600)));}
 function schedule(caption){stopTimer();if(!auto||doc.hidden)return;const ms=cutDelay(caption),token=ticket;progress.style.transition="none";progress.style.width="0%";void progress.offsetWidth;progress.style.transition="width "+ms+"ms linear";progress.style.width="100%";timer=root.setTimeout(()=>{if(token===ticket&&auto&&!doc.hidden){timer=null;step(false);}},ms);}
 function renderSound(){const b=$("storySound");b.textContent=muted?"🔇 소리 끔":"🔊 소리 켬";b.setAttribute("aria-pressed",String(!muted));}
 function renderAuto(){$("storyAuto").textContent=auto?"⏸ 일시정지":"▶ 자동재생";$("storyAuto").setAttribute("aria-pressed",String(auto));}
 function stopChallengeTimer(){if(challengeTimer!==null){root.clearTimeout(challengeTimer);challengeTimer=null;}}
 function currentTime(){return Date.now();}
 function renderChallenge(){
  if(!challengeDialog||!ch)return;
  const spec=challengeSpec(s.stage);if(!spec)return;
  show(challengeDialog);stopChallengeTimer();
  if(s.challenge){const next=ch.tick(s.challenge,currentTime());if(next!==s.challenge){s={...s,challenge:next};selection=[];save();}}
  const c=s.challenge,remaining=c?Math.max(0,Math.ceil((c.deadline-currentTime())/1000)):null;
  $("challengeTitle").textContent=spec.title;
  $("challengeClock").textContent=c?Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0"):s.stage==="challengePower"?"5:00~6:00":"0:30";
  $("challengeClock").dataset.urgent=String(remaining!==null&&remaining<=30);
  $("challengeTarget").textContent="목표: "+spec.elements[spec.target].join(" ");
  $("challengeStart").hidden=!!c&&c.status==="running";
  $("challengeStart").textContent=c?.status==="failed"?"다시 도전":"도전 시작";
  $("challengeStatus").textContent=c?.status==="failed"?"시간 초과! 다시 도전할 수 있어.":challengeMessage||(c?"두 원소를 골라 조합해 봐.":"도전을 시작하면 시간이 흐르기 시작해.");
  $("challengeSlots").textContent=selection.map(x=>spec.elements[x].join(" ")).join(" + ")||"원소 두 개를 선택해";
  $("challengeCombine").disabled=!c||c.status!=="running"||selection.length!==2;
  $("challengeTiles").replaceChildren(...(c?.known||spec.initial).map(id=>{const b=doc.createElement("button");b.type="button";b.className="secondary";b.textContent=spec.elements[id].join(" ");b.disabled=!c||c.status!=="running";b.addEventListener("click",()=>{if(selection.length===2)selection=[];selection.push(id);renderChallenge();});return b;}));
  if(c?.status==="running"){challengeTimer=root.setTimeout(()=>renderChallenge(),250);}
 }
 function handleChallengeStart(){if(!ch||s.scene)return;const c=ch.start(s.stage,currentTime(),Math.random());if(!c)return;s={...s,challenge:c};selection=[];challengeMessage="";save();renderChallenge();}
 function handleChallengeCombine(){
  if(!ch||selection.length!==2||!s.challenge)return;
  const spec=challengeSpec(s.stage),out=ch.combine(s.challenge,selection[0],selection[1],currentTime());
  s={...s,challenge:out.state};selection=[];challengeMessage=out.result?"발견! "+spec.elements[out.result].join(" "):"다른 조합을 시도해 봐.";save();
  if(s.challenge?.status==="won"){const power=s.stage==="challengePower";s=api.completeChallenge(s);save();stopChallengeTimer();close(challengeDialog);challengeMessage="";if(power)onReward(["science","nuclearPower"]);evaluate();}
  else renderChallenge();
 }
 function renderNetwork(){
  if(!networkDialog)return;
  const order=["moon","leaf","star","water","sun"],icons={moon:"🌙",leaf:"🍃",star:"⭐",water:"💧",sun:"☀️"};
  $("networkProgress").textContent=order.map((id,i)=>(i<(s.networkProgress||0)?"✓ ":"")+icons[id]).join(" → ");
  $("networkCount").textContent=(s.networkProgress||0)+" / 5";
  for(const button of $("networkTiles").children)button.setAttribute("aria-pressed",String(order.indexOf(button.dataset.node)<(s.networkProgress||0)));
 }
 function networkTap(id){
  if(!api.connectNode||s.stage!=="networkPuzzle"||s.scene)return;
  const before=s.networkProgress||0;s=api.connectNode(s,id);save();
  $("networkStatus").textContent=(s.networkProgress||0)>before?"연결 성공!":"순서가 달라. 처음부터 다시 연결하자.";
  if(s.scene){close(networkDialog);evaluate();}else renderNetwork();
 }
 function render(){
  const active=replay||s;
  $("storyGoal").textContent=s.stage==="credits"?"프롤로그 시작":s.stage==="both"?"목표: "+goals.both.map((v,i)=>(discovered.includes(["revolution","civilization"][i])?"✓ ":"○ ")+v).join(" & "):s.stage==="defenseBoth"?"목표: "+["magicGuard","titanium"].map((id,i)=>(discovered.includes(id)?"✓ ":"○ ")+goals.defenseBoth[i]).join(" & "):s.stage==="chapter6Done"?"6장 완료 · 다음 장에서 계속":s.stage==="chapter4Done"?"4장 완료 · 5장: 그레이더스의 그림자":"목표: "+(goals[s.stage]||[]).join(" & ");
  renderAuto();renderSound();
  if(active.scene){
   close(targetDialog);close(challengeDialog);close(activationDialog);close(finalDialog);close(networkDialog);stopChallengeTimer();const scene=scenes[active.scene],i=Math.min(active.index,scene.panels.length-1),[visual,caption,art]=scene.panels[i];const k=(replay?"replay:":"story:")+active.scene+":"+i;
   $("storyTitle").textContent=scene.title;$("storyNumber").textContent=(i+1)+" / "+scene.panels.length;$("storyCaption").textContent=caption;$("storyNext").textContent=i+1===scene.panels.length?"계속":"다음 ▶";$("storyCredits").hidden=true;$("storyComic").hidden=false;show(dialog);
   if(k!==activeKey){sound.stop();activeKey=k;const img=doc.createElement("img");img.alt=caption;img.src="story-art/"+art+(/^c[456]-/.test(art)?".svg?v=080":".webp?v=061");img.decoding="async";pic.dataset.scene=visual;pic.replaceChildren(img);if(!muted&&!doc.hidden&&auto)sound.play(sceneCue(active.scene,i));schedule(caption);}
  }else if(s.stage==="credits"&&!replay){stopTimer();sound.stop();activeKey="";$("storyTitle").textContent="CREL · 크렐";$("storyNumber").textContent="";$("storyCredits").hidden=false;$("storyComic").hidden=true;show(dialog);}
  else {stopTimer();if(activeKey)sound.stop();activeKey="";close(dialog);if(s.stage==="counter"){show(targetDialog);renderTarget();}else close(targetDialog);if(challengeSpec?.(s.stage)&&challengeDialog){close(activationDialog);close(finalDialog);renderChallenge();}else{stopChallengeTimer();close(challengeDialog);if(s.stage==="activate"&&activationDialog)show(activationDialog);else close(activationDialog);if(s.stage==="chapter4Done"&&finalDialog&&!s.finalDismissed)show(finalDialog);else close(finalDialog);if(s.stage==="networkPuzzle"&&networkDialog){show(networkDialog);renderNetwork();}else close(networkDialog);}}
 }
 function evaluate(){if(replay){render();return;}if(s.challenge?.status==="won"&&api.completeChallenge){const power=s.stage==="challengePower";s=api.completeChallenge(s);save();if(power)onReward(["science","nuclearPower"]);}s=api.advance(s,discovered);save();render();}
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
 if(challengeDialog){$("challengeStart").addEventListener("click",handleChallengeStart);$("challengeCombine").addEventListener("click",handleChallengeCombine);$("challengeClear").addEventListener("click",()=>{selection=[];renderChallenge();});}
 if(activationDialog)$("activationButton").addEventListener("click",()=>{sound.unlock();s=api.activate(s);save();close(activationDialog);evaluate();});
 if(finalDialog){$("finalContinue").addEventListener("click",()=>{s=api.continueChapter?api.continueChapter(s):{...s,finalDismissed:true};save();close(finalDialog);evaluate();});$("finalShare").addEventListener("click",async()=>{const url="https://sandleapt.github.io/elements/";try{if(root.navigator?.share)await root.navigator.share({title:"CREL · 크렐",text:"여러분의 공유로 뒷이야기가 나옵니다!",url});else if(root.navigator?.clipboard)await root.navigator.clipboard.writeText(url);else throw Error("unavailable");$("finalShareStatus").textContent="공유 고마워!";}catch(e){if(e.name!=="AbortError")$("finalShareStatus").textContent=url;}});}
 if(networkDialog)for(const b of $("networkTiles").children)b.addEventListener("click",()=>networkTap(b.dataset.node));
 for(const d of [dialog,targetDialog,challengeDialog,activationDialog,finalDialog,networkDialog].filter(Boolean))d.addEventListener("cancel",ev=>ev.preventDefault());
 return {update(ids){discovered=[...ids];evaluate();},reset(){stopTimer();stopChallengeTimer();close(challengeDialog);close(activationDialog);close(finalDialog);close(networkDialog);selection=[];challengeMessage="";sound.stop();replay=null;s=api.normalize(null);activeKey="";auto=true;save();render();}};
}
if(typeof module==='object'&&module.exports)module.exports={storyUI,comicSound,sceneCue};else window.CrelStoryUI=storyUI;
