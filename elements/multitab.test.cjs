function verify(saveSync,installSettingsFocus){
 const check=(v,m)=>{if(!v)throw Error(m)},key="element-atlas:save:v1",initial=["fire","water","earth","air"];
 let stored=JSON.stringify({discovered:initial,history:[],attempts:0,favorites:initial,sort:"catalog",theme:"dark",purchased:false,infinite:false,generatedRecipes:[]});
 const root={localStorage:{getItem:()=>stored,setItem:(k,v)=>{stored=v;}}},a=saveSync(root,key),b=saveSync(root,key),base=a.read();
 const one={...base,discovered:[...initial,"energy"],history:[{a:"fire",b:"fire",result:"energy"}],attempts:1};
 const two={...base,discovered:[...initial,"sky"],history:[{a:"air",b:"air",result:"sky"}],attempts:1};
 const fail=e=>{throw e};a.write(a.delta(base,one),()=>{},fail);b.write(b.delta(base,two),()=>{},fail);
 let both=a.read();check(both.discovered.includes("energy")&&both.discovered.includes("sky")&&both.attempts===2&&both.history.length===2,"two stale tabs union");
 a.write(a.delta(both,{...both,theme:"light",favorites:["fire","energy"]}),()=>{},fail);
 b.write(b.delta(both,{...both,attempts:3,discovered:[...both.discovered,"steam"]}),()=>{},fail);
 let next=a.read();check(next.theme==="light"&&next.favorites.join(",")==="fire,energy"&&next.attempts===3&&next.discovered.includes("steam"),"settings preserved");
 const generated={a:"moon",b:"music",result:"ai_test",name:"달빛 소나타",icon:"🎶"};
 a.write(a.delta(next,{...next,generatedRecipes:[generated],discovered:[...next.discovered,"ai_test"]}),()=>{},fail);
 check(a.read().generatedRecipes[0].name==="달빛 소나타","AI metadata");
 const old=a.read(),reset={...old,saveEpoch:"new-epoch",discovered:initial,history:[],attempts:0,generatedRecipes:[],favorites:initial};
 a.write(a.delta(old,reset,true),()=>{},fail);
 b.write(b.delta(old,{...old,discovered:[...old.discovered,"mud"],attempts:old.attempts+1}),()=>{},fail);
 check(a.read().discovered.length===4&&a.read().attempts===0,"stale write after reset");
 const doc={activeElement:null,events:{},addEventListener(k,f){this.events[k]=f;},querySelector(){return dlg.open?dlg:null;},getElementById(id){return id==="settingsDialog"?dlg:opener;}};
 const mk=()=>({tabIndex:0,focus(){doc.activeElement=this;},getClientRects(){return [1];}});
 const first=mk(),last=mk(),disabled=Object.assign(mk(),{disabled:true}),opener=mk();
 const dlg={open:false,events:{},addEventListener(k,f){this.events[k]=f;},querySelectorAll(){return [first,disabled,last]},contains(e){return [first,last,disabled].includes(e)},showModal(){this.open=true;},close(){this.open=false;this.events.close();}};
 const f=installSettingsFocus({document:doc});f.open();check(doc.activeElement===first,"initial focus");
 function tab(shift){const e={key:"Tab",shiftKey:shift,preventDefault(){this.prevented=true;}};dlg.events.keydown(e);return e.prevented;}
 check(tab(true)&&doc.activeElement===last,"shift tab wraps");check(tab(false)&&doc.activeElement===first,"tab wraps");doc.activeElement=opener;doc.events.focusin({target:opener});check(doc.activeElement===first,"outside focus guard");f.close();check(doc.activeElement===opener,"restore focus");
 return "PASS stale-tab discoveries/history/attempts, preferences, AI metadata, reset generation, settings focus loop";
}
const {saveSync}=require('./save-sync.js');const {installSettingsFocus}=require('./game.js');console.log(verify(saveSync,installSettingsFocus));
