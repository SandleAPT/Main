/* ELEMENT ATLAS v0.3.0 */
function boot(root){
 "use strict";
 const {data,makeEngine}=root.ElementAtlas,engine=makeEngine(data),prefsApi=root.ElementAtlasPreferences.makePreferences(data),doc=root.document,$=id=>doc.getElementById(id),key="element-atlas:save:v1",total=Object.keys(data.elements).length;
 let raw=null;
 try{raw=JSON.parse(root.localStorage.getItem(key)||"null");}catch{}
 let state=engine.normalize(raw),prefs=prefsApi.normalize(raw,state),slots=[null,null],last=null,filter="전체",book=false;
 function save(){
   try{root.localStorage.setItem(key,JSON.stringify({...state,...prefs}));$("saveStatus").textContent="이 기기에 자동 저장 · 계정 불필요";}
   catch{$("saveStatus").textContent="저장 공간을 사용할 수 없어. 이 탭을 닫으면 기록이 사라질 수 있어.";}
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
   if(i===undefined)i=slots[0]===null?0:1;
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
 function renderAll(){
   const n=state.discovered.length;$("count").textContent=n+" / "+total;$("progress").value=n;$("progress").max=total;$("rank").textContent=n===total?"✦ 세계의 창조자":n>=300?"세계 설계자":n>=200?"우주 탐험가":n>=100?"문명 설계자":n>=30?"원소 연구자":n>=15?"견습 연구자":"초보 탐험가";$("attempts").textContent=state.attempts+"회 시도";$("book").setAttribute("aria-pressed",String(book));$("book").textContent=book?"발견 원소만":"전체 도감";
   $("sort").value=prefs.sort;renderFavorites();renderCollection();renderSlots();const history=$("history");history.replaceChildren();
   if(!state.history.length)history.append(node("p","muted","아직 발견 기록이 없어. 첫 원소를 만들어 봐!"));
   for(const h of state.history.slice(0,12)){const line=node("div","historyrow");line.append(node("span","",label(h.a)+" + "+label(h.b)),node("strong","","→ "+label(h.result)));history.append(line);}
 }
 function combine(){
   if(!slots.every(Boolean))return;
   const out=engine.combine(state,slots[0],slots[1]);state=out.state;last=out.result;
   if(out.status==="new")message("✦ 새로운 발견! "+label(last)+(state.discovered.length===total?" · 모든 원소를 발견했어! 축하해!":""),true);
   else if(out.status==="known")message(label(last)+"은 이미 발견한 원소야. 다른 조합을 시도해 봐.");
   else message("아직 이 두 원소의 조합법은 없어. 다른 조합을 시도해 봐.");
   save();renderAll();
 }
 for(const g of ["전체",...data.groups]){const b=node("button","",g);b.type="button";b.addEventListener("click",()=>{filter=g;renderCollection();});$("filters").append(b);}
 for(let i=0;i<2;i++){const el=$("slot"+i);el.addEventListener("click",()=>{slots[i]=null;last=null;renderSlots();});el.addEventListener("dragover",ev=>{ev.preventDefault();el.classList.add("dragover");});el.addEventListener("dragleave",()=>el.classList.remove("dragover"));el.addEventListener("drop",ev=>{ev.preventDefault();el.classList.remove("dragover");choose(ev.dataTransfer.getData("text/plain"),i);});}
 $("clear").addEventListener("click",()=>{slots=[null,null];last=null;message("원소를 선택해서 새 조합을 시작해!");renderSlots();});
 $("combine").addEventListener("click",combine);
 $("reuse").addEventListener("click",()=>{if(last){slots=[last,null];last=null;message("새로운 재료를 하나 더 선택해 봐.");renderSlots();}});
 $("hint").addEventListener("click",()=>{const h=engine.hint(state);message(h?"💡 "+label(h.a)+" + "+label(h.b)+" 조합에서 아직 새로운 발견이 가능해!":"모든 원소를 발견했어!",true);});
 $("book").addEventListener("click",()=>{book=!book;renderAll();});
 $("search").addEventListener("input",renderCollection);
 $("sort").addEventListener("change",()=>{if(prefsApi.sorts.includes($("sort").value)){prefs={...prefs,sort:$("sort").value};save();renderCollection();}});
 $("reset").addEventListener("click",()=>{if(!root.confirm("이 게임의 발견 기록과 즐겨찾기를 초기화할까?"))return;state=engine.normalize(null);prefs=prefsApi.normalize(null,state);slots=[null,null];last=null;book=false;filter="전체";$("search").value="";save();message("새로운 세계가 열렸어!");renderAll();});
 renderAll();save();
}
if(typeof module==='object'&&module.exports)module.exports={boot};else boot(globalThis);
