/* Offline procedural synthesis; no network or model API. */
(function(root){
function synthesis(data){
 const baseIds=new Set(Object.keys(data.elements)), baseCount=baseIds.size, records=[], generatedKeys=new Set();
 data.legacyGenerated=Object.create(null);
 const key=(a,b)=>[a,b].sort().join("+");
 const rules={"moon+music":["달빛 소나타","🎶"],"fire+ice":["서리 불꽃","✨"],"air+book":["바람의 책","📖"],"fire+fire":["태양 불꽃","🔥"],"black+white":["회색","🔘"]};
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
 function generate(a,b,savedResult=null){
  if(!Object.hasOwn(data.elements,a)||!Object.hasOwn(data.elements,b))return null;
  const k=key(a,b),fixed=data.recipes[k];if(fixed&&!savedResult)return fixed;if(fixed===savedResult)return fixed;
  const [x,y]=k.split("+"),A=data.elements[x],B=data.elements[y],h=hash(k);
  const short=s=>Array.from(s).slice(0,18).join("");
  const words=["공명","결정","정령","파동","세계","조각","꽃","빛"];
  const chosen=rules[k],name=chosen?chosen[0]:short(A.name)+"·"+short(B.name)+" "+words[h%words.length];
  const existing=savedResult?(Object.hasOwn(data.elements,savedResult)?savedResult:null):Object.keys(data.elements).find(id=>data.elements[id].name===name);
  if(existing){if(fixed){(data.legacyGenerated[k]??=new Set()).add(existing);}else{data.recipes[k]=existing;generatedKeys.add(k);}records.push({a:x,b:y,result:existing});return existing;}
  let id=savedResult&&/^ai_[a-z0-9]+(?:_\d+)?$/.test(savedResult)?savedResult:"ai_"+h.toString(36),i=0;while(Object.hasOwn(data.elements,id))id="ai_"+h.toString(36)+"_"+(++i);
  data.elements[id]={id,name,icon:chosen?chosen[1]:[A.icon,B.icon,"✨","🔮"][h%4],group:"AI 생성",generated:true};
  if(fixed){(data.legacyGenerated[k]??=new Set()).add(id);}else{data.recipes[k]=id;generatedKeys.add(k);}records.push({a:x,b:y,result:id});return id;
 }
 function restore(raw){for(const r of Array.isArray(raw)?raw:[]){if(!r||typeof r.a!=="string"||typeof r.b!=="string"||typeof r.result!=="string")continue;if(generatedKeys.has(key(r.a,r.b)))continue;if(!Object.hasOwn(data.elements,r.result)&&!/^ai_[a-z0-9]+(?:_\d+)?$/.test(r.result))continue;generate(r.a,r.b,r.result);}}
 function clear(){for(const k of generatedKeys)delete data.recipes[k];generatedKeys.clear();data.legacyGenerated=Object.create(null);for(const id of Object.keys(data.elements))if(!baseIds.has(id))delete data.elements[id];records.length=0;}
 function combine(engine,state,a,b,enabled){if(enabled&&state.discovered.includes(a)&&state.discovered.includes(b)&&!data.recipes[key(a,b)])generate(a,b);return engine.combine(state,a,b);}
 if(!data.groups.includes("AI 생성"))data.groups.push("AI 생성");
 return {baseCount,baseIds,records,generate,restore,clear,combine};
}
const api={synthesis};if(typeof module==='object'&&module.exports)module.exports=api;else root.ElementAtlasSynthesis=api;
})(globalThis);
