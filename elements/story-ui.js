/* CREL illustrated autoplay and procedural sound effects */
function sceneCue(scene,index){
 const cues={
  intro:["kingdom","raid","barrier","greyders","book","alchemy"],
  human:["crowd","greyders","armor"],
  wizard:["barrier","alchemy","thinking"],
  idea:["insight","march","greyders","workshop"],
  electricity:["electric","tools"],
  module:["tools","plasma"],
  laser:["charge","march"],
  counter:["echo","workshop","insight"],
  ending:["bells","shadow"],
  c4intro:["greyders","book","alarm"],
  c4seal:["electric","runes"],
  c4activate:["barrier","charge"],
  c4ending:["storm","ruins",null],
  c5intro:["kingdom","wind","shadow","throne","healing"],
  c6intro:["footsteps","gate","network"],
  c6connect:["network"],
  c6reveal:["wind","greyders","shadow","armor"],
  c6end:["march",null]
 };
 return cues[scene]?.[index]??null;
}
function comicSound(root){
 let audio=null,enabled=true,epoch=0,voices=new Set(),noise=null,brightNoise=null,master=null;
 function unlock(){
  if(!enabled)return;
  try{const C=root.AudioContext||root.webkitAudioContext;if(!C)return;if(!audio){audio=new C();master=audio.createGain();master.gain.value=.65;master.connect(audio.destination);}if(audio.state==="suspended")Promise.resolve(audio.resume()).catch(()=>{});}catch{}
 }
 function stop(){epoch++;for(const n of voices){try{n.stop();}catch{}}voices.clear();}
 function track(n,...nodes){voices.add(n);n.onended=()=>{voices.delete(n);for(const a of [n,...nodes])try{a.disconnect();}catch{}};}
 function oscillator(at,length,from,to,volume,type="sine",attack=.018){
  const o=audio.createOscillator(),g=audio.createGain();
  o.type=type;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+Math.min(attack,length*.4));g.gain.exponentialRampToValueAtTime(.0001,at+length);
  o.connect(g);g.connect(master);track(o,g);o.start(at);o.stop(at+length+.01);
 }
 function texture(at,length,cutoff,volume,kind="lowpass",attack=.018){
  const bright=kind!=="lowpass";
  let buffer=bright?brightNoise:noise;
  if(!buffer){buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*3),audio.sampleRate);const a=buffer.getChannelData(0);let v=0;for(let i=0;i<a.length;i++){const r=Math.random()*2-1;v=.82*v+.18*r;a[i]=bright?r:v;}if(bright)brightNoise=buffer;else noise=buffer;}
  const n=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();
  n.buffer=buffer;f.type=kind;f.frequency.value=cutoff;if(f.Q)f.Q.value=.7;
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+Math.min(attack,length*.4));g.gain.exponentialRampToValueAtTime(.0001,at+length);
  n.connect(f);f.connect(g);g.connect(master);track(n,f,g);n.start(at);n.stop(at+length);
 }
 function impact(at,volume){oscillator(at,.44,112,38,volume);oscillator(at,.24,230,70,volume*.22,"triangle");texture(at,.52,320,volume*.65);}
 function step(at,vol=.08){texture(at,.19,620,vol,"bandpass");oscillator(at,.15,115,64,vol*.55);}
 function metal(at,vol=.055){oscillator(at,.38,580,510,vol,"triangle");oscillator(at,.23,1390,1350,vol*.36);texture(at,.08,2800,vol*.4,"highpass");}
 function bird(at,f=1500){oscillator(at,.13,f,f*1.34,.019,"sine",.035);oscillator(at+.17,.1,f*1.2,f*.87,.017,"sine",.025);}
 function air(at,len=1.8,vol=.055){texture(at,len,900,vol,"bandpass",.34);texture(at+.18,Math.max(.3,len-.24),420,vol*.6,"lowpass",.32);}
 function paper(at){texture(at,.19,2100,.065,"bandpass",.035);texture(at+.13,.28,1250,.04,"highpass",.065);}
 function sparks(at){for(let i=0;i<5;i++){texture(at+i*.115,.07,2700+i*140,.028,"highpass");oscillator(at+i*.115,.11,690+i*140,410+i*70,.023,"triangle");}}
 function shimmer(at){for(const [i,f] of [740,988,1319,1760].entries())oscillator(at+i*.13,.64,f,f*.98,.031/(1+i*.18),"sine",.045);}
 function bell(at,f=440){oscillator(at,1.3,f,f*.999,.048,"sine",.025);oscillator(at,.85,f*2.73,f*2.72,.018,"sine");}
 function play(cue){
  if(!cue||!enabled||!audio||audio.state==="closed")return;
  const token=epoch;
  const start=()=>{
   if(token!==epoch||!enabled||audio.state!=="running")return;
   try{
    const t=audio.currentTime+.025;
    switch(cue){
     case "greyders":impact(t+.25,.22);impact(t+.8,.25);impact(t+1.42,.29);texture(t+1.4,.72,115,.11);break;
     case "raid":impact(t+.2,.18);impact(t+.62,.22);metal(t+1.05);break;
     case "barrier":texture(t+.28,.32,570,.13);oscillator(t+.29,.35,380,120,.055,"triangle");break;
     case "plasma":oscillator(t+.35,.42,95,240,.055,"triangle");texture(t+.38,.4,650,.055);sparks(t+.78);break;
     case "laser":oscillator(t,.24,1050,145,.11,"triangle");texture(t,.18,1250,.06);break;
     case "kingdom":air(t,2.4,.036);bird(t+.48);bird(t+1.23,1830);break;
     case "book":paper(t+.25);paper(t+1.15);texture(t+1.8,.14,800,.025,"bandpass");break;
     case "alchemy":texture(t+.23,.7,850,.035,"bandpass",.15);shimmer(t+.42);sparks(t+1.05);break;
     case "crowd":texture(t+.2,2,450,.037,"bandpass",.3);bell(t+.62,330);bell(t+1.35,440);break;
     case "armor":metal(t+.22);step(t+.57);metal(t+.83);step(t+1.16);break;
     case "thinking":paper(t+.45);texture(t+1,.15,1100,.032,"bandpass");break;
     case "insight":shimmer(t+.48);break;
     case "march":for(let i=0;i<4;i++){step(t+.2+i*.39,.075);if(i%2===0)metal(t+.3+i*.39,.027);}break;
     case "workshop":paper(t+.18);metal(t+.65,.036);metal(t+1.13,.03);texture(t+1.6,.3,1200,.026,"bandpass");break;
     case "electric":sparks(t+.24);oscillator(t+.55,.9,110,118,.036,"triangle",.12);sparks(t+1.3);break;
     case "tools":metal(t+.22,.044);metal(t+.58,.058);metal(t+1.03,.039);break;
     case "charge":oscillator(t+.25,1.55,140,580,.048,"triangle",.2);sparks(t+1.1);break;
     case "echo":texture(t+.15,1.4,360,.042,"lowpass",.15);air(t+.45,1.2,.026);break;
     case "bells":bell(t+.3,440);bell(t+1,554);bird(t+1.6);break;
     case "shadow":air(t+.2,2,.046);oscillator(t+.45,1.6,75,55,.06,"sine",.27);break;
     case "alarm":for(let i=0;i<3;i++)oscillator(t+.25+i*.54,.31,470,420,.05,"triangle",.05);break;
     case "runes":oscillator(t+.3,1.25,165,220,.041,"sine",.14);shimmer(t+.65);break;
     case "storm":air(t,2.4,.12);impact(t+.3,.2);texture(t+.75,1.6,190,.09,"lowpass",.15);break;
     case "ruins":air(t+.2,2.3,.04);texture(t+.8,.45,400,.026,"bandpass");break;
     case "wind":air(t+.12,2.5,.045);break;
     case "throne":step(t+.28,.095);impact(t+.72,.115);texture(t+1.05,.32,580,.045);break;
     case "healing":shimmer(t+.38);texture(t+.2,1.6,920,.024,"bandpass",.3);break;
     case "footsteps":for(let i=0;i<3;i++)step(t+.24+i*.45,.063);break;
     case "gate":texture(t+.25,1.45,270,.075,"bandpass",.16);oscillator(t+.45,1.1,92,65,.055,"triangle",.12);impact(t+1.62,.075);break;
     case "network":oscillator(t+.2,.18,520,720,.035,"sine");oscillator(t+.6,.18,660,880,.035,"sine");oscillator(t+1,.27,880,1150,.04,"sine");break;
     case "connect":oscillator(t,.16,630,950,.035);break;
     case "retry":oscillator(t,.24,260,145,.025,"triangle");break;
    }
   }catch{}
  };
  if(audio.state==="running")start();else if(audio.state==="suspended")Promise.resolve(audio.resume()).then(start).catch(()=>{});
 }
 return {unlock,play,stop,setEnabled(v){enabled=!!v;if(!enabled)stop();}};
}
function storyArtPath(art){return "story-art/"+art+(/^c[456]-/.test(art)?".webp?v=095":".webp?v=061");}
function shareChapter6(root,status){
 const url="https://sandleapt.github.io/elements/";
 return (async()=>{try{
 if(root.navigator?.share){await root.navigator.share({title:"CREL · 크렐",text:"여러분의 공유가 필요합니다!",url});status.textContent="공유 고마워!";}
 else if(root.navigator?.clipboard){await root.navigator.clipboard.writeText(url);status.textContent="링크를 복사했어!";}
 else status.textContent=url;
 }catch(e){if(e?.name!=="AbortError")status.textContent=url;}})();
}
function storyUI(root,onReward=()=>{}){
 const {scenes,goals,storyCore,challengeSpec,challengeCore}=root.CrelStoryData,api=storyCore(scenes,goals),ch=challengeCore?.(),doc=root.document,$=id=>doc.getElementById(id);
 const store="crel:story:v1",soundStore="crel:story:sound:v1";let s=api.normalize(null),discovered=[],replay=null;
 try{s=api.normalize(JSON.parse(root.localStorage.getItem(store)||"null"));}catch{}
 let muted=false;try{muted=root.localStorage.getItem(soundStore)==="off";}catch{}
 let auto=true,timer=null,ticket=0,activeKey="",pausedByVisibility=false;
 const sound=comicSound(root);sound.setEnabled(!muted);
 const dialog=$("storyDialog"),targetDialog=$("counterDialog"),pic=$("storyPicture"),progress=$("storyProgress"),challengeDialog=$("challengeDialog"),activationDialog=$("activationDialog"),finalDialog=$("finalDialog"),networkDialog=$("networkDialog"),chapter6ShareDialog=$("chapter6ShareDialog");
 let challengeTimer=null,selection=[],challengeMessage="";
 function save(){try{root.localStorage.setItem(store,JSON.stringify(s));}catch{}}
 function show(d){if(!d.open)d.showModal();}
 function close(d){if(d?.open)d.close();}
 function stopTimer(){ticket++;if(timer!==null){root.clearTimeout(timer);timer=null;}progress.style.transition="none";progress.style.width="0%";}
 function cutDelay(caption){return Math.max(4200,Math.min(6500,Math.round(caption.length*90+1600)));}
 function schedule(caption){stopTimer();if(!auto||doc.hidden)return;const ms=cutDelay(caption),token=ticket;progress.style.transition="none";progress.style.width="0%";void progress.offsetWidth;progress.style.transition="width "+ms+"ms linear";progress.style.width="100%";timer=root.setTimeout(()=>{if(token===ticket&&auto&&!doc.hidden){timer=null;step(false);}},ms);}
 function renderSound(){const b=$("storySound");b.textContent=muted?"🔇 소리 끔":"🔊 소리 켬";b.setAttribute("aria-pressed",String(!muted));}
 function renderAuto(){$("storyAuto").textContent=auto?"⏸ 일시정지":"▶ 자동재생";$("storyAuto").setAttribute("aria-pressed",String(auto));}
 // Only the countdown is refreshed periodically; keep live button nodes stable.
 let challengeTimerEpoch=0;
 function stopChallengeTimer(){
  challengeTimerEpoch++;
  if(challengeTimer!==null){root.clearTimeout(challengeTimer);challengeTimer=null;}
 }
 function currentTime(){return Date.now();}
 function activeChallengeSpec(){
  return challengeDialog?.open&&!replay&&!s.scene&&ch?challengeSpec(s.stage):null;
 }
 function renderChallengeClock(now){
  const c=s.challenge,remaining=c?Math.max(0,Math.ceil((c.deadline-now)/1000)):null;
  const clock=$("challengeClock"),text=c?Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0"):s.stage==="challengePower"?"5:00~6:00":"0:30";
  if(clock.textContent!==text)clock.textContent=text;
  const urgent=String(remaining!==null&&remaining<=30);
  if(clock.dataset.urgent!==urgent)clock.dataset.urgent=urgent;
 }
 function renderChallengeTiles(spec){
  const wrap=$("challengeTiles"),c=s.challenge,running=c?.status==="running";
  const ids=c?.known||spec.initial,wanted=new Set(ids);
  const existing=new Map();
  for(const b of [...wrap.children]){
   const id=b.dataset.challengeId;
   if(b.dataset.challengeStage!==s.stage||!wanted.has(id)||existing.has(id))b.remove();
   else existing.set(id,b);
  }
  for(const [i,id] of ids.entries()){
   let b=existing.get(id);
   if(!b){
    b=doc.createElement("button");b.type="button";b.className="secondary";
    b.dataset.challengeId=id;b.dataset.challengeStage=s.stage;
    b.textContent=spec.elements[id].join(" ");
    b.addEventListener("click",()=>selectChallengeElement(id,b.dataset.challengeStage));
   }
   if(b.disabled===running)b.disabled=!running;
   if(wrap.children[i]!==b)wrap.insertBefore(b,wrap.children[i]||null);
  }
 }
 function renderChallengeControls(spec){
  const c=s.challenge,running=c?.status==="running";
  $("challengeTitle").textContent=spec.title;
  $("challengeTarget").textContent="목표: "+spec.elements[spec.target].join(" ");
  $("challengeStart").hidden=running;
  $("challengeStart").textContent=c?.status==="failed"?"다시 도전":"도전 시작";
  $("challengeStatus").textContent=c?.status==="failed"?"시간 초과! 다시 도전할 수 있어.":challengeMessage||(c?"두 원소를 골라 조합해 봐.":"도전을 시작하면 시간이 흐르기 시작해.");
  $("challengeSlots").textContent=selection.map(x=>spec.elements[x].join(" ")).join(" + ")||"원소 두 개를 선택해";
  $("challengeCombine").disabled=!running||selection.length!==2;
  renderChallengeTiles(spec);
 }
 // Expiry is a state transition, not an ordinary clock repaint.
 function expireChallenge(now){
  if(s.challenge?.status!=="running")return false;
  const next=ch.tick(s.challenge,now);
  if(next===s.challenge)return false;
  s={...s,challenge:next};selection=[];save();return true;
 }
 function scheduleChallengeTick(){
  if(challengeTimer!==null||!activeChallengeSpec()||s.challenge?.status!=="running")return;
  const token=challengeTimerEpoch;
  challengeTimer=root.setTimeout(()=>{
   if(token!==challengeTimerEpoch)return;
   challengeTimer=null;
   const spec=activeChallengeSpec();if(!spec)return;
   const now=currentTime(),expired=expireChallenge(now);
   renderChallengeClock(now);
   if(expired){renderChallengeControls(spec);return;}
   scheduleChallengeTick();
  },250);
 }
 function renderChallenge(){
  if(!challengeDialog||!ch||replay||s.scene)return;
  const spec=challengeSpec(s.stage);if(!spec)return;
  show(challengeDialog);
  const now=currentTime();expireChallenge(now);renderChallengeClock(now);renderChallengeControls(spec);
  if(s.challenge?.status==="running")scheduleChallengeTick();else stopChallengeTimer();
 }
 function selectChallengeElement(id,stage){
  if(!activeChallengeSpec()||stage!==s.stage)return;
  if(expireChallenge(currentTime())){renderChallenge();return;}
  if(s.challenge?.status!=="running"||!s.challenge.known.includes(id))return;
  if(selection.length===2)selection=[];selection.push(id);renderChallenge();
 }
 function handleChallengeStart(){
  if(!activeChallengeSpec()||s.challenge?.status==="running"||s.challenge?.status==="won")return;
  const c=ch.start(s.stage,currentTime(),Math.random());if(!c)return;
  stopChallengeTimer();s={...s,challenge:c};selection=[];challengeMessage="";save();renderChallenge();
 }
 function handleChallengeCombine(){
  const spec=activeChallengeSpec();if(!spec||selection.length!==2||s.challenge?.status!=="running")return;
  const out=ch.combine(s.challenge,selection[0],selection[1],currentTime());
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
  sound.unlock();const before=s.networkProgress||0;s=api.connectNode(s,id);save();
  $("networkStatus").textContent=(s.networkProgress||0)>before?"연결 성공!":"순서가 달라. 처음부터 다시 연결하자.";
  if(s.scene){close(networkDialog);evaluate();}else{sound.play((s.networkProgress||0)>before?"connect":"retry");renderNetwork();}
 }
 function render(){
  const active=replay||s;
  $("storyGoal").textContent=s.stage==="credits"?"프롤로그 시작":s.stage==="both"?"목표: "+goals.both.map((v,i)=>(discovered.includes(["revolution","civilization"][i])?"✓ ":"○ ")+v).join(" & "):s.stage==="defenseBoth"?"목표: "+["magicGuard","titanium"].map((id,i)=>(discovered.includes(id)?"✓ ":"○ ")+goals.defenseBoth[i]).join(" & "):s.stage==="chapter6Done"?"6장 완료 · 여러분의 공유가 필요합니다!":s.stage==="chapter4Done"?"4장 완료 · 5장: 그레이더스의 그림자":"목표: "+(goals[s.stage]||[]).join(" & ");
  renderAuto();renderSound();
  if(active.scene){
   close(targetDialog);close(challengeDialog);close(activationDialog);close(finalDialog);close(networkDialog);close(chapter6ShareDialog);stopChallengeTimer();const scene=scenes[active.scene],i=Math.min(active.index,scene.panels.length-1),[visual,caption,art]=scene.panels[i];const k=(replay?"replay:":"story:")+active.scene+":"+i;
   $("storyTitle").textContent=scene.title;$("storyNumber").textContent=(i+1)+" / "+scene.panels.length;$("storyCaption").textContent=caption;$("storyNext").textContent=i+1===scene.panels.length?"계속":"다음 ▶";$("storyCredits").hidden=true;$("storyComic").hidden=false;show(dialog);
   if(k!==activeKey){sound.stop();activeKey=k;const img=doc.createElement("img");img.alt=caption;img.src=storyArtPath(art);img.decoding="async";pic.dataset.scene=visual;pic.replaceChildren(img);if(!muted&&!doc.hidden)sound.play(sceneCue(active.scene,i));schedule(caption);}
  }else if(s.stage==="credits"&&!replay){stopTimer();sound.stop();activeKey="";$("storyTitle").textContent="CREL · 크렐";$("storyNumber").textContent="";$("storyCredits").hidden=false;$("storyComic").hidden=true;show(dialog);}
  else {stopTimer();if(activeKey)sound.stop();activeKey="";close(dialog);if(s.stage==="counter"){show(targetDialog);renderTarget();}else close(targetDialog);if(challengeSpec?.(s.stage)&&challengeDialog){close(activationDialog);close(finalDialog);renderChallenge();}else{stopChallengeTimer();close(challengeDialog);if(s.stage==="activate"&&activationDialog)show(activationDialog);else close(activationDialog);if(s.stage==="chapter4Done"&&finalDialog&&!s.finalDismissed)show(finalDialog);else close(finalDialog);if(s.stage==="networkPuzzle"&&networkDialog){show(networkDialog);renderNetwork();}else close(networkDialog);if(s.stage==="chapter6Done"&&chapter6ShareDialog&&!s.chapter6ShareDismissed)show(chapter6ShareDialog);else close(chapter6ShareDialog);}}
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
 if(chapter6ShareDialog){$("chapter6Share").addEventListener("click",()=>shareChapter6(root,$("chapter6ShareStatus")));$("chapter6Continue").addEventListener("click",()=>{s={...s,chapter6ShareDismissed:true};save();close(chapter6ShareDialog);});}
 if(networkDialog)for(const b of $("networkTiles").children)b.addEventListener("click",()=>networkTap(b.dataset.node));
 for(const d of [dialog,targetDialog,challengeDialog,activationDialog,finalDialog,networkDialog,chapter6ShareDialog].filter(Boolean))d.addEventListener("cancel",ev=>ev.preventDefault());
 return {update(ids){discovered=[...ids];evaluate();},reset(){stopTimer();stopChallengeTimer();close(challengeDialog);close(activationDialog);close(finalDialog);close(networkDialog);close(chapter6ShareDialog);selection=[];challengeMessage="";sound.stop();replay=null;s=api.normalize(null);activeKey="";auto=true;save();render();}};
}
if(typeof module==='object'&&module.exports)module.exports={storyUI,comicSound,sceneCue,storyArtPath,shareChapter6};else window.CrelStoryUI=storyUI;
