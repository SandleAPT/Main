/* CREL v0.9.9 */
function installSettingsFocus(root){
 const doc=root.document,dialog=doc.getElementById("settingsDialog"),opener=doc.getElementById("settingsOpen");
 if(!dialog||!opener)return null;
 const tabbables=()=>[...dialog.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')].filter(e=>!e.disabled&&e.tabIndex>=0&&!e.hidden&&!e.closest?.('[hidden],[inert]')&&(typeof e.getClientRects!=="function"||e.getClientRects().length>0));
 function focusFirst(){(tabbables()[0]||dialog).focus?.();}
 function onKey(e){if(!dialog.open||e.key!=="Tab")return;const items=tabbables(),i=items.indexOf(doc.activeElement);if(!items.length){e.preventDefault();dialog.focus?.();return;}if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===items.length-1){e.preventDefault();(e.shiftKey?items.at(-1):items[0]).focus();}}
 dialog.addEventListener("keydown",onKey);
 doc.addEventListener?.("focusin",e=>{if(dialog.open&&!dialog.contains(e.target))focusFirst();});
 dialog.addEventListener("close",()=>{if(!dialog.open&&!doc.querySelector?.("dialog[open]"))opener.focus?.();});
 return {open(){if(!dialog.open){dialog.showModal();focusFirst();}},close(){if(dialog.open)dialog.close();}};
}
function installShortcuts(root){
 const doc=root.document;
 if(!doc||typeof doc.addEventListener!=="function")return;
 const actions={"1":"clear","2":"reuse","0":"settingsOpen"};
 const held=new Set();let shiftCandidate=null;
 const code=e=>e.code||e.key;
 const editable=el=>!!el&&(el.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/i.test(el.tagName||"")||!!el.closest?.("input,textarea,select,[contenteditable]:not([contenteditable='false']),[role='textbox'],[role='combobox'],[role='spinbutton']"));
 const blocked=e=>e.defaultPrevented||e.isComposing||e.keyCode===229||editable(e.target)||editable(doc.activeElement)||!!doc.querySelector?.("dialog[open]")||doc.hidden===true;
 const modified=e=>e.ctrlKey||e.altKey||e.metaKey;
 function trigger(id,e){
  const b=doc.getElementById(id);if(!b||b.disabled||typeof b.click!=="function")return;
  e.preventDefault();b.click();
 }
 function reset(){held.clear();shiftCandidate=null;}
 function down(e){
  const k=code(e);
  if(e.key==="Shift"){
   if(e.repeat)return;
   if(shiftCandidate!==null||held.size||blocked(e)||modified(e))shiftCandidate=null;
   else shiftCandidate=k;
   held.add(k);return;
  }
  shiftCandidate=null;held.add(k);
  if(e.repeat||blocked(e)||modified(e)||e.shiftKey)return;
  const id=actions[e.key];if(id)trigger(id,e);
 }
 function up(e){
  const k=code(e);held.delete(k);
  if(e.key!=="Shift")return;
  const solo=shiftCandidate===k;shiftCandidate=null;
  if(solo&&!held.size&&!blocked(e)&&!modified(e)&&!e.shiftKey)trigger("hint",e);
 }
 doc.addEventListener("keydown",down);
 doc.addEventListener("keyup",up);
 doc.addEventListener("pointerdown",()=>{shiftCandidate=null;});
 doc.addEventListener("compositionstart",reset);
 doc.addEventListener("visibilitychange",reset);
 root.addEventListener?.("blur",reset);
}
function boot(root){
 "use strict";
 const {data,makeEngine}=root.ElementAtlas,engine=makeEngine(data),prefsApi=root.ElementAtlasPreferences.makePreferences(data),doc=root.document,$=id=>doc.getElementById(id),key="element-atlas:save:v1",total=Object.keys(data.elements).length;
 const syncFactory=root.CrelSaveSync?.saveSync||(typeof module==="object"&&module.exports?require("./save-sync.js").saveSync:null);
 const sync=syncFactory(root,key);let raw=null;
 try{raw=sync.read();}catch{}
 const synth=root.ElementAtlasSynthesis?.synthesis(data);if(synth)synth.restore(raw?.generatedRecipes);
 let settings={theme:raw?.theme==="light"?"light":"dark",purchased:raw?.purchased===true,infinite:raw?.purchased===true&&raw?.infinite===true};
 let state=engine.normalize(raw),prefs=prefsApi.normalize(raw,state),slots=[null,null],last=null,filter="전체",book=false;
 let saveEpoch=sync.epoch(raw),lastSnapshot=null,saveSerial=0,failedPatches=[];
 const capture=()=>({ ...state,...prefs,...settings,saveEpoch,generatedRecipes:synth?synth.records.map(r=>({...r})):[] });
 lastSnapshot=capture();
 const story=root.CrelStoryUI&&$("storyDialog")?root.CrelStoryUI(root,ids=>{const next=ids.filter(id=>Object.hasOwn(data.elements,id)&&!state.discovered.includes(id));if(next.length){state={...state,discovered:[...state.discovered,...next]};save();renderAll();}}):null;
 function adopt(saved){
   if(!saved)return;
   const old=capture(),changedEpoch=sync.epoch(saved)!==saveEpoch;
   if(changedEpoch&&synth)synth.clear();
   if(synth)synth.restore(saved.generatedRecipes);
   saveEpoch=sync.epoch(saved);state=engine.normalize(saved);prefs=prefsApi.normalize(saved,state);
   settings={theme:saved.theme==="light"?"light":"dark",purchased:saved.purchased===true,infinite:saved.purchased===true&&saved.infinite===true};
   if(changedEpoch){slots=[null,null];last=null;}
   else{slots=slots.map(id=>state.discovered.includes(id)?id:null);if(last&&!state.discovered.includes(last))last=null;}
   lastSnapshot=capture();
   if(JSON.stringify(old)!==JSON.stringify(lastSnapshot)){renderSettings();renderAll(false);}
 }
 function save(reset=false){
   const serial=++saveSerial;
   if(reset){saveEpoch=root.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);failedPatches=[];}
   const next=capture(),patch=sync.delta(lastSnapshot,next,reset);lastSnapshot=next;
   // Retries preserve unsaved deltas when local storage temporarily fails.
   const batch=[...failedPatches,patch];failedPatches=[];
   function run(i){const p=batch[i];sync.write(p,(stored,pending)=>{
     if(i+1<batch.length){run(i+1);return;}
     if(serial===saveSerial&&pending===0){adopt(stored);$("saveStatus").textContent="이 기기에 자동 저장 · 탭 간 동기화";}
   },()=>{failedPatches.push(...batch.slice(i));$("saveStatus").textContent="저장 공간을 사용할 수 없어. 이 탭을 닫으면 기록이 사라질 수 있어.";});}
   run(0);
 }
 function refreshShared(){if(sync.pending||failedPatches.length)return;try{adopt(sync.read());}catch{}}
 root.addEventListener?.("storage",ev=>{if(ev.key===key||ev.key===null)refreshShared();});
 root.addEventListener?.("focus",refreshShared);
 function renderSettings(){
   if(!$("theme"))return;
   doc.documentElement.dataset.theme=settings.theme;$("theme").value=settings.theme;
   doc.querySelector('meta[name="theme-color"]')?.setAttribute("content",settings.theme==="light"?"#f4f7fb":"#101d2d");
   $("mockBuy").disabled=settings.purchased;$("mockBuy").textContent=settings.purchased?"✓ 모의 구매 완료":"모의 구매 · 무료";
   $("infinite").disabled=!settings.purchased;$("infinite").checked=settings.infinite;
   $("modeStatus").textContent=settings.infinite?"무한 모드 ON · 실제 결제 없음":settings.purchased?"무한 모드 OFF · 생성한 원소는 유지돼.":"모의 구매 후 활성화할 수 있어.";
 }
 function node(tag,cls,txt){const el=doc.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el;}
 function label(id){const e=data.elements[id];return e.icon+" "+e.name;}
 function message(str,good=false){$("message").textContent=str;$("message").classList.toggle("good",good);}
 function renderSlots(){
   slots.forEach((id,i)=>{const el=$("slot"+i);el.replaceChildren(node("span","",id?data.elements[id].icon:"＋"),node("small","",id?data.elements[id].name:"원소 "+(i+1)));el.classList.toggle("selected",!!id);el.setAttribute("aria-label",id?label(id)+" 제거":"원소 "+(i+1)+" 빈 칸");});
   const el=$("result");el.replaceChildren(node("span","",last?data.elements[last].icon:"?"),node("small","",last?data.elements[last].name:"발견"));el.classList.toggle("found",!!last);
   $("combine").disabled=!slots.every(Boolean);$("reuse").disabled=!last;
   for(const b of doc.querySelectorAll("[data-element]"))b.classList.toggle("picked",slots.includes(b.dataset.element));
 }
 function choose(id,i){
   if(!state.discovered.includes(id))return;
   if(i===undefined){
     // A third tap starts a fresh pair; explicit drag-and-drop still targets its slot.
     if(slots.every(Boolean))slots=[null,null];
     i=slots[0]===null?0:1;
   }
   slots[i]=id;last=null;renderSlots();
   if(slots.every(Boolean))message("준비 완료! 조합하기를 눌러 봐.");else message(label(id)+" 선택 · 원소를 하나 더 골라 봐.");
 }
 function bindElement(b,id){b.type="button";b.dataset.element=id;b.setAttribute("aria-label",data.elements[id].name+" 선택");b.addEventListener("click",()=>choose(id));b.draggable=true;b.addEventListener("dragstart",ev=>{ev.dataTransfer.setData("text/plain",id);ev.dataTransfer.effectAllowed="copy";});}
 function renderFavorites(){
   const wrap=$("favorites"),left=wrap.scrollLeft;wrap.replaceChildren();
   for(const id of prefs.favorites){const e=data.elements[id],b=node("button","favorite-chip"+(slots.includes(id)?" picked":""));b.append(node("span","emoji",e.icon),node("span","favorite-name",e.name));bindElement(b,id);wrap.append(b);}
   if(!prefs.favorites.length)wrap.append(node("span","favorite-empty","도감의 ☆를 눌러 원소를 추가해."));
   wrap.scrollLeft=left;$("favoriteCount").textContent=String(prefs.favorites.length);
 }
 function updateFavorite(id){
   prefs=prefsApi.toggle(prefs,id,state);save();renderFavorites();
   if(prefs.sort==="favorites"){renderCollection();return;}
   for(const b of $("collection").querySelectorAll("[data-favorite]"))if(b.dataset.favorite===id)paintStar(b,id);
 }
 function paintStar(b,id){const on=prefs.favorites.includes(id);b.textContent=on?"★":"☆";b.setAttribute("aria-pressed",String(on));b.setAttribute("aria-label",data.elements[id].name+" 즐겨찾기 "+(on?"해제":"추가"));b.title=data.elements[id].name+" 즐겨찾기 "+(on?"해제":"추가");}
 function renderCollection(){
   const wrap=$("collection"),q=$("search").value.trim().toLowerCase(),knownSet=new Set(state.discovered);
   let ids=Object.keys(data.elements).filter(id=>(book||knownSet.has(id))&&(filter==="전체"||data.elements[id].group===filter)&&(!q||(knownSet.has(id)&&(data.elements[id].name+" "+id).toLowerCase().includes(q))));
   ids=prefsApi.order(ids,prefs,state);
   const previous=new Map([...wrap.children].filter(c=>c.dataset.card).map(c=>[c.dataset.card,c]));
   const cards=[];
   for(const id of ids){
     const e=data.elements[id],known=knownSet.has(id);let card=previous.get(id);
     if(!card||card.dataset.known!==String(known)){
       card=node("div","element-card");card.dataset.card=id;card.dataset.known=String(known);
       const b=node("button","tile");b.type="button";b.disabled=!known;
       b.append(node("span","emoji",known?e.icon:"❔"),node("span","",known?e.name:"미발견"),node("small","",e.group));card.append(b);
       if(known){bindElement(b,id);const star=node("button","favorite-toggle");star.type="button";star.dataset.favorite=id;paintStar(star,id);star.addEventListener("click",()=>updateFavorite(id));card.append(star);}
       else b.setAttribute("aria-label","미발견 "+e.group+" 원소");
     }
     if(known){card.children[0].classList.toggle("picked",slots.includes(id));paintStar(card.children[1],id);}
     cards.push(card);
   }
   if(!cards.length)cards.push(node("p","empty","해당하는 원소가 없어."));
   // Retain existing card nodes when selecting or updating; only reorder changed nodes.
   for(let i=0;i<cards.length;i++)if(wrap.children[i]!==cards[i])wrap.insertBefore(cards[i],wrap.children[i]||null);
   while(wrap.children.length>cards.length)wrap.lastElementChild.remove();
   for(const b of $("filters").children)b.setAttribute("aria-pressed",String(b.textContent===filter));
 }
 function renderAll(updateStory=true){
   const n=synth?state.discovered.filter(id=>synth.baseIds.has(id)).length:state.discovered.length;$("count").textContent=n+" / "+total;$("progress").value=n;$("progress").max=total;if($("aiCount"))$("aiCount").textContent="AI 원소 "+(state.discovered.length-n)+"종"+(settings.infinite?" · 무한 모드 ON":"");$("rank").textContent=n===total?"✦ 세계의 창조자":n>=300?"세계 설계자":n>=200?"우주 탐험가":n>=100?"문명 설계자":n>=30?"원소 연구자":n>=15?"견습 연구자":"초보 탐험가";$("attempts").textContent=state.attempts+"회 시도";$("book").setAttribute("aria-pressed",String(book));$("book").textContent=book?"발견 원소만":"전체 도감";
   $("sort").value=prefs.sort;renderFavorites();renderCollection();renderSlots();const history=$("history");history.replaceChildren();
   if(!state.history.length)history.append(node("p","muted","아직 발견 기록이 없어. 첫 원소를 만들어 봐!"));
   for(const h of state.history.slice(0,12)){const line=node("div","historyrow");line.append(node("span","",label(h.a)+" + "+label(h.b)),node("strong","","→ "+label(h.result)));history.append(line);}
   if(story&&updateStory)story.update(state.discovered);
 }
 function combine(){
   if(!slots.every(Boolean))return;
   const out=synth?synth.combine(engine,state,slots[0],slots[1],settings.infinite):engine.combine(state,slots[0],slots[1]);state=out.state;last=out.result;
   if(out.status==="new")message((data.elements[last].generated?"✨ AI 창작! ":"✦ 새로운 발견! ")+label(last)+(state.discovered.filter(id=>!synth||synth.baseIds.has(id)).length===total&&!data.elements[last].generated?" · 모든 원소를 발견했어! 축하해!":""),true);
   else if(out.status==="known")message(label(last)+"은 이미 발견한 원소야. 다른 조합을 시도해 봐.");
   else message(settings.infinite?"두 원소에서 자연스러운 새 결과를 찾지 못했어. 다른 조합을 시도해 봐.":"아직 이 두 원소의 조합법은 없어. 다른 조합을 시도해 봐.");
   save();renderAll();
 }
 for(const g of ["전체",...data.groups]){const b=node("button","",g);b.type="button";b.addEventListener("click",()=>{filter=g;renderCollection();});$("filters").append(b);}
 for(let i=0;i<2;i++){const el=$("slot"+i);el.addEventListener("click",()=>{slots[i]=null;last=null;renderSlots();});el.addEventListener("dragover",ev=>{ev.preventDefault();el.classList.add("dragover");});el.addEventListener("dragleave",()=>el.classList.remove("dragover"));el.addEventListener("drop",ev=>{ev.preventDefault();el.classList.remove("dragover");choose(ev.dataTransfer.getData("text/plain"),i);});}
 $("clear").addEventListener("click",()=>{slots=[null,null];last=null;message("원소를 선택해서 새 조합을 시작해!");renderSlots();});
 $("combine").addEventListener("click",combine);
 $("reuse").addEventListener("click",()=>{if(last){slots=[last,null];last=null;message("새로운 재료를 하나 더 선택해 봐.");renderSlots();}});
 const hintBank=root.CrelHintBank?.createHintBank(root);
 let hintBusy=false;
 function renderHints(){if(!hintBank)return;const n=hintBank.read().count;const badge=$("hintCount");if(badge)badge.textContent=n+"/5";$("hint").setAttribute("aria-label","힌트 "+n+"개 남음");$("hint").title="힌트 "+n+"/5 · 매일 자정 2개 충전 · Shift";$("hint").disabled=hintBusy;}
 $("hint").addEventListener("click",async()=>{
   if(hintBusy)return;
   const h=engine.hint(state);
   if(!h){message(settings.infinite?"기본 도감 완성! 새로운 조합으로 AI 원소를 만들어 봐.":"모든 기본 원소를 발견했어!",true);return;}
   if(!hintBank){message("💡 "+label(h.a)+" + "+label(h.b)+" 조합에서 아직 새로운 발견이 가능해!",true);return;}
   hintBusy=true;renderHints();
   try{const result=await hintBank.spend();if(result.ok)message("💡 "+label(h.a)+" + "+label(h.b)+" 조합에서 아직 새로운 발견이 가능해! · 남은 힌트 "+result.count+"개",true);else message("힌트를 모두 사용했어. 매일 자정에 2개씩 충전돼!");}
   catch{message("힌트를 저장하지 못했어. 다시 시도해 줘.");}
   finally{hintBusy=false;renderHints();}
 });
 if(hintBank){
   root.addEventListener?.("storage",ev=>{if(ev.key===hintBank.key||ev.key===null)renderHints();});
   root.addEventListener?.("focus",renderHints);
   doc.addEventListener?.("visibilitychange",()=>{if(!doc.hidden)renderHints();});
   root.setInterval?.(renderHints,30000);
   renderHints();
 }
 $("book").addEventListener("click",()=>{book=!book;renderAll();});
 $("search").addEventListener("input",renderCollection);
 $("sort").addEventListener("change",()=>{if(prefsApi.sorts.includes($("sort").value)){prefs={...prefs,sort:$("sort").value};save();renderCollection();}});
 $("reset").addEventListener("click",()=>{if(!root.confirm("이 게임의 발견 기록과 즐겨찾기를 초기화할까?"))return;if(synth)synth.clear();if(story)story.reset();state=engine.normalize(null);prefs=prefsApi.normalize(null,state);slots=[null,null];last=null;book=false;filter="전체";$("search").value="";save(true);message("새로운 세계가 열렸어!");renderAll();});
 if($("settingsOpen")){
   const focus=installSettingsFocus(root);
   $("settingsOpen").addEventListener("click",()=>focus?focus.open():$("settingsDialog").showModal());
   $("settingsClose").addEventListener("click",()=>focus?focus.close():$("settingsDialog").close());
   $("theme").addEventListener("change",()=>{settings.theme=$("theme").value==="light"?"light":"dark";renderSettings();save();});
   $("mockBuy").addEventListener("click",()=>{if(settings.purchased)return;if(!root.confirm("무료 모의 구매를 진행할까? 실제 결제는 발생하지 않아."))return;settings.purchased=true;settings.infinite=true;renderSettings();renderAll();save();});
   $("infinite").addEventListener("change",()=>{settings.infinite=settings.purchased&&$("infinite").checked;renderSettings();renderAll();save();});
 }
 installShortcuts(root);
 renderSettings();renderAll();save();
}
if(typeof module==='object'&&module.exports)module.exports={boot,installShortcuts,installSettingsFocus};else boot(globalThis);
