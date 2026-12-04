/* CREL comic and counter UI */
function storyUI(root){
 const {scenes,goals,storyCore}=root.CrelStoryData,api=storyCore(scenes,goals),doc=root.document,$=id=>doc.getElementById(id);
 const store="crel:story:v1";let s=api.normalize(null),discovered=[],replay=null;
 try{s=api.normalize(JSON.parse(root.localStorage.getItem(store)||"null"));}catch{}
 const dialog=$("storyDialog"),targetDialog=$("counterDialog");
 function save(){try{root.localStorage.setItem(store,JSON.stringify(s));}catch{}}
 function show(d){if(!d.open)d.showModal();}
 function close(d){if(d.open)d.close();}
 const visuals={castle:["🏰","🌳","☀️"],raid:["🏰","☁️","🌀"],shield:["🛡️","✨","🏰"],dark:["🌑","🧙","☁️"],desk:["📚","🧙","🔮"],life:["🧬","✨","👥"],idea:["💭","💡","✨"],electric:["⚡","🔌","✨"],circuit:["🔌","🧩","⚙️"],laser:["🌌","🔆","🛡️"]};
 function render(){
  const active=replay||s;
  $("storyGoal").textContent=s.stage==="credits"?"프롤로그 시작":s.stage==="both"?"목표: "+goals.both.map((v,i)=>(discovered.includes(["revolution","civilization"][i])?"✓ ":"○ ")+v).join(" & "):s.stage==="done"?"3장 완료 · 다음 장에서 계속":"목표: "+(goals[s.stage]||[]).join(" & ");
  if(active.scene){
   close(targetDialog);
   const scene=scenes[active.scene],i=Math.min(active.index,scene.panels.length-1),[visual,caption]=scene.panels[i];$("storyTitle").textContent=scene.title;$("storyNumber").textContent=(i+1)+" / "+scene.panels.length;$("storyCaption").textContent=caption;$("storyPicture").dataset.scene=visual;$("storyPicture").replaceChildren(...visuals[visual].map(icon=>{const e=doc.createElement("span");e.textContent=icon;return e;}));$("storyNext").textContent=i+1===scene.panels.length?"계속":"다음 ▶";$("storyCredits").hidden=true;$("storyComic").hidden=false;show(dialog);
  }else if(s.stage==="credits"&&!replay){$("storyTitle").textContent="CREL · 크렐";$("storyNumber").textContent="";$("storyCredits").hidden=false;$("storyComic").hidden=true;show(dialog);}
  else {close(dialog);if(s.stage==="counter"){show(targetDialog);renderTarget();}else close(targetDialog);}
 }
 function evaluate(){if(replay){render();return;}s=api.advance(s,discovered);save();render();}
 function renderTarget(){
  $("counterScore").textContent=s.hits+" / 3";const positions=[[20,32],[72,58],[46,20]],p=positions[s.hits%3];$("counterTarget").style.left=p[0]+"%";$("counterTarget").style.top=p[1]+"%";
 }
 $("storyStart").addEventListener("click",()=>{s=api.start(s);save();render();});
 $("storyNext").addEventListener("click",()=>{if(replay){replay=api.next(replay);if(!replay.scene)replay=null;}else{s=api.next(s);save();}evaluate();});
 $("storySkip").addEventListener("click",()=>{if(replay){replay=null;}else{while(s.scene)s=api.next(s);save();}evaluate();});
 $("storyReplay").addEventListener("click",()=>{close($("settingsDialog"));replay=api.start(api.normalize(null));render();});
 $("counterTarget").addEventListener("click",()=>{s=api.hit(s);save();if(s.scene)close(targetDialog);evaluate();});
 for(const d of [dialog,targetDialog])d.addEventListener("cancel",ev=>ev.preventDefault());
 return {update(ids){discovered=[...ids];evaluate();},reset(){replay=null;s=api.normalize(null);save();render();}};
}
window.CrelStoryUI=storyUI;
