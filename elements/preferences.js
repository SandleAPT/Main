/* ELEMENT ATLAS preferences v0.3.0 */
(function(root){
function makePreferences(data){
 const sorts=["catalog","recent","name","favorites"];
 function normalize(raw,state){
   const known=new Set(state.discovered),src=raw&&Array.isArray(raw.favorites)?raw.favorites:data.initial;
   return {favorites:[...new Set(src.filter(id=>typeof id==="string"&&known.has(id)&&Object.hasOwn(data.elements,id)))],sort:raw&&sorts.includes(raw.sort)?raw.sort:"catalog"};
 }
 function toggle(p,id,state){
   if(!state.discovered.includes(id)||!Object.hasOwn(data.elements,id))return p;
   return {...p,favorites:p.favorites.includes(id)?p.favorites.filter(x=>x!==id):[...p.favorites,id]};
 }
 function order(ids,p,state){
   const result=[...ids],positions=new Map(state.discovered.map((id,i)=>[id,i])),fav=new Map(p.favorites.map((id,i)=>[id,i]));
   if(p.sort==="recent")result.sort((a,b)=>(positions.get(b)??-1)-(positions.get(a)??-1));
   if(p.sort==="name")result.sort((a,b)=>data.elements[a].name.localeCompare(data.elements[b].name,"ko"));
   if(p.sort==="favorites")result.sort((a,b)=>(fav.get(a)??Infinity)-(fav.get(b)??Infinity));
   return result;
 }
 return {normalize,toggle,order,sorts};
}
const api={makePreferences};if(typeof module==='object'&&module.exports)module.exports=api;else root.ElementAtlasPreferences=api;
})(globalThis);
