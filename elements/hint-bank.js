/* CREL daily hint allowance */
(function(root){
function hintDay(now){const d=new Date(now);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);}
function normalizeHints(raw,now){
 const day=hintDay(now),valid=raw&&Number.isSafeInteger(raw.day)&&Number.isSafeInteger(raw.count);
 if(!valid)return {count:5,day};
 const last=raw.day,count=Math.max(0,Math.min(5,raw.count));
 return {count:Math.min(5,count+Math.max(0,day-last)*2),day:Math.max(day,last)};
}
function createHintBank(root,clock=()=>Date.now()){
 const key="crel:hints:v1";
 function read(){let raw=null;try{raw=JSON.parse(root.localStorage.getItem(key)||"null");}catch{}return normalizeHints(raw,clock());}
 async function spend(){
  const run=()=>{const current=read();if(current.count===0)return {ok:false,...current};const next={...current,count:current.count-1};root.localStorage.setItem(key,JSON.stringify(next));return {ok:true,...next};};
  const locks=root.navigator?.locks;return locks?.request?locks.request(key,run):run();
 }
 return {key,read,spend};
}
const api={hintDay,normalizeHints,createHintBank};if(typeof module==='object'&&module.exports)module.exports=api;else root.CrelHintBank=api;
})(globalThis);
