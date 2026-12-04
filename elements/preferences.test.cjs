function verify(makePreferences,boot){
 const assert=(v,m)=>{if(!v)throw Error(m)},eq=(a,b,m)=>assert(JSON.stringify(a)===JSON.stringify(b),m);
 const initial=["fire","water","earth","air"],elements={fire:{name:"불",icon:"🔥",group:"자연"},water:{name:"물",icon:"💧",group:"자연"},earth:{name:"흙",icon:"🟤",group:"자연"},air:{name:"공기",icon:"💨",group:"자연"},steam:{name:"수증기",icon:"♨️",group:"자연"},mud:{name:"진흙",icon:"🟫",group:"자연"},locked:{name:"미발견",icon:"?",group:"물질"}},data={initial,elements,groups:["자연","물질"]};
 function makeEngine(){return {normalize(r){return {discovered:[...new Set([...initial,...(r?.discovered||[])])],history:r?.history||[],attempts:r?.attempts||0}},combine(s,a,b){const result={"fire+water":"steam","earth+water":"mud"}[[a,b].sort().join("+")]||null;const status=!result?"miss":s.discovered.includes(result)?"known":"new";return {result,status,state:{...s,attempts:s.attempts+1,discovered:status==="new"?[...s.discovered,result]:s.discovered,history:status==="new"?[{a,b,result},...s.history]:s.history}}},hint(){return {a:"water",b:"fire"}}}}
 const api=makePreferences(data),old={discovered:[...initial,"mud"],history:[{a:"earth",b:"water",result:"mud"}],attempts:3};
 eq(api.normalize(null,old).favorites,initial,"default favorites");eq(api.normalize({favorites:[]},old).favorites,[],"empty preserved");
 eq(api.normalize({favorites:["mud","mud","locked","bad",null],sort:"bad"},old),{favorites:["mud"],sort:"catalog"},"sanitize");
 const p=api.toggle(api.normalize(null,old),"mud",old);eq(p.favorites,[...initial,"mud"],"toggle on");eq(api.toggle(p,"mud",old).favorites,initial,"toggle off");
 assert(api.toggle(p,"locked",old)===p,"locked toggle blocked");
 eq(api.order(["fire","mud","water"],{...p,sort:"recent"},old),["mud","water","fire"],"recent sort");
 eq(api.order(["fire","mud","water"],{favorites:["mud"],sort:"favorites"},old),["mud","fire","water"],"favorite sort");
 eq(api.order(["fire","mud","water"],{...p,sort:"name"},old),["water","fire","mud"],"name sort");
 class E{
   constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.attrs={};this.listeners={};this.value="";this.textContent="";this.scrollLeft=0;this.parent=null;this.disabled=false;const cs=new Set();this.classList={toggle:(k,on)=>{if(on)cs.add(k);else cs.delete(k)},add:k=>cs.add(k),remove:k=>cs.delete(k),contains:k=>cs.has(k)};}
   get lastElementChild(){return this.children.at(-1)}
   setAttribute(k,v){this.attrs[k]=String(v)} addEventListener(k,fn){this.listeners[k]=fn}
   fire(k){if(!this.disabled)this.listeners[k]?.({preventDefault(){}})}
   remove(){if(this.parent){const p=this.parent;p.children.splice(p.children.indexOf(this),1);this.parent=null}}
   append(...ns){for(const n of ns)this.insertBefore(n,null)}
   insertBefore(n,b){if(n===b)return;n.remove();const i=b?this.children.indexOf(b):this.children.length;if(i<0)throw Error("bad insert");this.children.splice(i,0,n);n.parent=this;}
   replaceChildren(...ns){for(const n of this.children)n.parent=null;this.children=[];this.append(...ns);}
   querySelectorAll(sel){let k=sel==="[data-element]"?"element":"favorite",out=[];for(const n of this.children){if(n.dataset[k])out.push(n);out.push(...n.querySelectorAll(sel));}return out}
 }
 const nodes={};for(const id of ["slot0","slot1","result","combine","reuse","message","saveStatus","favorites","favoriteCount","collection","filters","count","progress","rank","attempts","book","sort","history","clear","hint","search","reset"])nodes[id]=new E("div");
 const key="element-atlas:save:v1";let stored=JSON.stringify(old),confirm=false;
 const root={document:{createElement:t=>new E(t),getElementById:id=>nodes[id],querySelectorAll:s=>Object.values(nodes).flatMap(n=>n.querySelectorAll(s))},localStorage:{getItem:k=>stored,setItem:(k,v)=>{assert(k===key,"save key");stored=v}},confirm:()=>confirm,ElementAtlas:{data,makeEngine},ElementAtlasPreferences:{makePreferences}};
 boot(root);
 eq(nodes.favorites.children.map(n=>n.dataset.element),initial,"always visible favorites");
 const card=id=>nodes.collection.children.find(n=>n.dataset.card===id),fav=id=>nodes.favorites.children.find(n=>n.dataset.element===id);
 const mud=card("mud");mud.children[1].fire("click");assert(!!fav("mud"),"star adds");assert(nodes.slot0.children[1].textContent==="원소 1","star does not select");
 fav("fire").fire("click");fav("water").fire("click");assert(!nodes.combine.disabled,"select favorites");assert(card("mud")===mud,"no rebuild on selection");
 nodes.combine.fire("click");assert(JSON.parse(stored).discovered.includes("steam"),"combine through favorites");
 card("steam").children[1].fire("click");assert(!!fav("steam"),"new discovery pinnable");
 nodes.sort.value="favorites";nodes.sort.fire("change");eq(nodes.collection.children.slice(0,6).map(n=>n.dataset.card),[...initial,"mud","steam"],"sort UI");
 nodes.clear.fire("click");fav("mud").fire("click");card("water").children[0].fire("click");assert(!nodes.combine.disabled,"mix favorite and collection");
 card("mud").children[1].fire("click");assert(!fav("mud"),"unpin");assert(!nodes.combine.disabled,"unpin keeps selection");
 nodes.reset.fire("click");assert(JSON.parse(stored).discovered.includes("steam"),"cancel reset");
 // Regression: two filled slots must not trap the first ingredient.
 fav("air").fire("click");card("mud").children[0].fire("click");
 eq([nodes.slot0.children[1].textContent,nodes.slot1.children[1].textContent],["공기","진흙"],"new pair");
 fav("water").fire("click");
 eq([nodes.slot0.children[1].textContent,nodes.slot1.children[1].textContent],["물","원소 2"],"third tap resets pair");
 assert(nodes.combine.disabled,"incomplete fresh pair");
 card("earth").children[0].fire("click");
 eq([nodes.slot0.children[1].textContent,nodes.slot1.children[1].textContent],["물","흙"],"reported bug regression");
 // Explicit slot removal still fills the vacant slot.
 nodes.slot0.fire("click");fav("fire").fire("click");
 eq([nodes.slot0.children[1].textContent,nodes.slot1.children[1].textContent],["불","흙"],"fill vacant slot");
 nodes.clear.fire("click");fav("fire").fire("click");fav("fire").fire("click");
 assert(!nodes.combine.disabled,"same element twice");
 const saved=JSON.parse(stored);assert(saved.history.length===2&&saved.attempts===4&&saved.sort==="favorites"&&saved.favorites.includes("steam"),"old save and new prefs persisted");
 // Recreate DOM on reload.
 for(const id of Object.keys(nodes))nodes[id]=new E("div");
 boot(root);assert(!!fav("steam"),"reload favorite");assert(nodes.sort.value==="favorites","reload sort");
 nodes.book.fire("click");assert(card("locked").children.length===1&&card("locked").children[0].disabled,"locked can't be favorited");
 confirm=true;nodes.reset.fire("click");eq(JSON.parse(stored).favorites,initial,"reset favorites");eq(JSON.parse(stored).discovered,initial,"reset game");assert(nodes.sort.value==="catalog","reset sort");
 return "PASS: preference migration, validation, sorting, favorites add/remove/select, combination, save/reload and reset; mock DOM";
}
const {makePreferences}=require('./preferences.js');const {boot}=require('./game.js');console.log(verify(makePreferences,boot));
