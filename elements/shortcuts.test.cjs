function verify(installShortcuts){
 const assert=(x,m)=>{if(!x)throw Error(m)};
 const events={},windowEvents={},calls=[],nodes={};
 for(const id of ["clear","reuse","settingsOpen","hint"])nodes[id]={disabled:false,click(){calls.push(id)}};
 let modal=false;const doc={activeElement:null,hidden:false,getElementById:id=>nodes[id],querySelector:s=>modal?{}:null,addEventListener:(k,fn)=>events[k]=fn};
 const root={document:doc,addEventListener:(k,fn)=>windowEvents[k]=fn};installShortcuts(root);
 function key(type,k,opts={}){const e={key:k,code:k==="Shift"?"ShiftLeft":k,target:null,preventDefault(){this.defaultPrevented=true},...opts};events[type](e);return e;}
 function tap(k,opts={}){const d=key("keydown",k,opts);key("keyup",k,opts);return d;}
 function shift(){key("keydown","Shift",{shiftKey:true});return key("keyup","Shift",{shiftKey:false});}
 assert(tap("1").defaultPrevented&&calls.at(-1)==="clear","1 clear");
 tap("2");assert(calls.at(-1)==="reuse","2 reuse");tap("0");assert(calls.at(-1)==="settingsOpen","0 settings");
 assert(shift().defaultPrevented&&calls.at(-1)==="hint","shift hint");
 let n=calls.length;
 key("keydown","Shift",{shiftKey:true});tap("A",{shiftKey:true});key("keyup","Shift");assert(calls.length===n,"Shift chord");
 tap("1",{ctrlKey:true});tap("0",{metaKey:true});tap("2",{altKey:true});tap("1",{repeat:true});assert(calls.length===n,"modifier/repeat");
 doc.activeElement={tagName:"INPUT"};tap("1");shift();doc.activeElement=null;assert(calls.length===n,"search typing");
 tap("2",{target:{isContentEditable:true}});tap("1",{isComposing:true});assert(calls.length===n,"editable/IME");
 modal=true;tap("1");tap("0");shift();modal=false;assert(calls.length===n,"modal");
 nodes.reuse.disabled=true;assert(!tap("2").defaultPrevented&&calls.length===n,"disabled");nodes.reuse.disabled=false;
 key("keydown","Shift",{shiftKey:true});windowEvents.blur();key("keyup","Shift");assert(calls.length===n,"blur");
 key("keydown","Shift",{shiftKey:true});events.pointerdown();key("keyup","Shift");assert(calls.length===n,"pointer chord");
 key("keydown","Shift",{shiftKey:true});key("keydown","Shift",{shiftKey:true,repeat:true});key("keyup","Shift");assert(calls.length===n+1,"single hint repeat");n=calls.length;
 key("keydown","Shift",{shiftKey:true});key("keydown","Shift",{code:"ShiftRight",shiftKey:true});key("keyup","Shift",{code:"ShiftRight",shiftKey:true});key("keyup","Shift");assert(calls.length===n,"both shifts");
 key("keydown","a");key("keydown","Shift",{shiftKey:true});key("keyup","Shift");key("keyup","a");assert(calls.length===n,"held key");
 return "PASS: four shortcuts, standalone shift, modifiers, typing, IME, modal, repeat, disabled, blur and pointer guards";
}
const {installShortcuts}=require('./game.js');console.log(verify(installShortcuts));
