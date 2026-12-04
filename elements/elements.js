/* ELEMENT ATLAS v0.2.0 */
(function(root){
function makeData(raw,extra,groups){
 const elements=Object.create(null),recipes=Object.create(null),initial=["fire","water","earth","air"],legacyRecipes={"cloud+water":"ice","energy+fire":"light","animal+energy":"human","energy+human":"life"};
 const key=(a,b)=>[a,b].sort().join("+");
 function add(a,b,id){let k=key(a,b);if(recipes[k]&&recipes[k]!==id)throw Error("duplicate "+k+": "+recipes[k]+" / "+id);recipes[k]=id;}
 for(const row of raw.trim().split("\n")){const [id,name,icon,group,a,b]=row.split("|");if(elements[id]||!groups.includes(group)||!name||!icon)throw Error("bad element "+id);elements[id]={id,name,icon,group};if(a&&b)add(a,b,id);}
 for(const row of extra.trim().split("\n")){const [a,b,id]=row.split("|");add(a,b,id);}
 for(const [k,v] of Object.entries(recipes))if(!elements[v]||!k.split("+").every(id=>elements[id]))throw Error("bad recipe "+k);
 return {elements,recipes,groups,initial,legacyRecipes};
}
function makeEngine(data){
 const key=(a,b)=>[a,b].sort().join("+");
 function normalize(value){const obj=value&&typeof value==="object"?value:{};const discovered=[...new Set([...data.initial,...(Array.isArray(obj.discovered)?obj.discovered:[])].filter(id=>typeof id==="string"&&Object.hasOwn(data.elements,id)))];const history=(Array.isArray(obj.history)?obj.history:[]).filter(h=>h&&typeof h.a==="string"&&typeof h.b==="string"&&(data.recipes[key(h.a,h.b)]===h.result||data.legacyRecipes[key(h.a,h.b)]===h.result||data.legacyGenerated?.[key(h.a,h.b)]?.has(h.result))&&[h.a,h.b,h.result].every(x=>discovered.includes(x))).slice(0,500);return {discovered,history,attempts:Number.isSafeInteger(obj.attempts)&&obj.attempts>=0?obj.attempts:0};}
 function combine(state,a,b){if(!state.discovered.includes(a)||!state.discovered.includes(b))return {state,status:"locked",result:null};const result=data.recipes[key(a,b)]||null,status=!result?"miss":state.discovered.includes(result)?"known":"new";const next={...state,attempts:state.attempts+1};if(status==="new"){next.discovered=[...state.discovered,result];next.history=[{a,b,result},...state.history].slice(0,500);}return {state:next,status,result};}
 function hint(state){const known=new Set(state.discovered);for(const [k,result] of Object.entries(data.recipes)){const [a,b]=k.split("+");if(known.has(a)&&known.has(b)&&!known.has(result))return {a,b};}return null;}
 return {normalize,combine,hint};
}
const catalog=typeof module==='object'&&module.exports?require('./catalog.js'):root.ElementAtlasCatalog;
const data=makeData(catalog.raw,catalog.extra,catalog.groups);const api={data,makeEngine};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ElementAtlas=api;
})(globalThis);
