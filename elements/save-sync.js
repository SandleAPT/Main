/* CREL multi-tab save transactions */
(function(root){
function saveSync(root,key){
 const arr=v=>Array.isArray(v)?v:[], epoch=v=>typeof v?.saveEpoch==="string"?v.saveEpoch:"legacy";
 const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const clone=v=>JSON.parse(JSON.stringify(v));
 const union=(a,b)=>[...new Set([...a,...b])];
 const historyKey=h=>JSON.stringify([...[h?.a,h?.b].sort(),h?.result]);
 const generatedKey=h=>historyKey(h);
 function appendUnique(a,b,key){const seen=new Set();return [...a,...b].filter(v=>{if(!v||typeof v!=="object")return false;const k=key(v);if(seen.has(k))return false;seen.add(k);return true;});}
 function delta(prev,next,reset=false){
  const before=new Set(arr(prev.discovered)),oldHistory=new Set(arr(prev.history).map(historyKey)),oldGenerated=new Set(arr(prev.generatedRecipes).map(generatedKey)),oldFav=new Set(arr(prev.favorites)),newFav=new Set(arr(next.favorites));
  const changes={};for(const k of ["sort","theme","purchased","infinite"])if(prev[k]!==next[k])changes[k]=next[k];
  return {epoch:epoch(prev),reset,seed:clone(prev),snapshot:clone(next),discoveries:arr(next.discovered).filter(id=>!before.has(id)),history:arr(next.history).filter(h=>!oldHistory.has(historyKey(h))),generated:arr(next.generatedRecipes).filter(h=>!oldGenerated.has(generatedKey(h))),attempts:Math.max(0,count(next.attempts)-count(prev.attempts)),favoritesAdd:[...newFav].filter(id=>!oldFav.has(id)),favoritesRemove:[...oldFav].filter(id=>!newFav.has(id)),changes};
 }
 function merge(latest,patch){
  if(patch.reset)return clone(patch.snapshot);
  const base=latest&&typeof latest==="object"?latest:patch.seed;
  if(epoch(base)!==patch.epoch)return clone(base);
  const fav=arr(base.favorites??patch.seed.favorites).filter(id=>!patch.favoritesRemove.includes(id));
  return {...base,...patch.changes,saveEpoch:epoch(base),discovered:union(arr(base.discovered),patch.discoveries),history:appendUnique(patch.history,arr(base.history),historyKey).slice(0,500),attempts:Math.min(Number.MAX_SAFE_INTEGER,count(base.attempts)+patch.attempts),generatedRecipes:appendUnique(arr(base.generatedRecipes),patch.generated,generatedKey),favorites:union(fav,patch.favoritesAdd)};
 }
 function read(){const raw=root.localStorage.getItem(key);if(!raw)return null;const value=JSON.parse(raw);return value&&typeof value==="object"&&!Array.isArray(value)?value:null;}
 let queue=Promise.resolve(),pending=0;
 function write(patch,onDone,onError){
  const run=()=>{const current=read(),next=merge(current,patch);if(JSON.stringify(current)!==JSON.stringify(next))root.localStorage.setItem(key,JSON.stringify(next));return next;};
  const locks=root.navigator?.locks;
  if(locks&&typeof locks.request==="function"){
   pending++;
   queue=queue.catch(()=>{}).then(()=>locks.request("crel-save:"+key,run)).then(result=>{pending--;onDone(result,pending);},error=>{pending--;onError(error);});
   return queue;
  }
  try{onDone(run(),0);}catch(e){onError(e);}
 }
 return {read,write,delta,merge,epoch,get pending(){return pending;}};
}
const api={saveSync};if(typeof module==='object'&&module.exports)module.exports=api;else root.CrelSaveSync=api;
})(globalThis);
