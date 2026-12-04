function verify(synthesis){
 const data={elements:Object.assign(Object.create(null),{fire:{id:"fire",name:"불",icon:"🔥"},water:{id:"water",name:"물",icon:"💧"},steam:{id:"steam",name:"수증기",icon:"♨️"},moon:{id:"moon",name:"달",icon:"🌙"},music:{id:"music",name:"음악",icon:"🎵"}}),recipes:Object.assign(Object.create(null),{"fire+water":"steam"}),groups:["자연"]};
 const original=JSON.stringify(data.elements),s=synthesis(data),assert=(v,m)=>{if(!v)throw Error(m)};
 const engine={combine(state,a,b){const result=data.recipes[[a,b].sort().join("+")]||null;return {result}}},state={discovered:["fire","water","moon","music"]};
 assert(s.combine(engine,state,"fire","fire",false).result===null,"off");
 assert(s.combine(engine,state,"fire","water",true).result==="steam","fixed wins");
 assert(s.combine(engine,state,"moon","steam",true).result===null,"locked");
 const id=s.combine(engine,state,"moon","music",true).result;assert(data.elements[id].name==="달빛 소나타","creative result");
 assert(s.generate("music","moon")===id&&s.records.length===1,"reverse stable");
 const id2=s.generate(id,"fire");assert(data.elements[id2].generated,"recursive");const saved=JSON.parse(JSON.stringify(s.records));
 s.clear();assert(JSON.stringify(data.elements)===original,"clear");s.restore(saved);assert(data.elements[id2]&&s.generate("moon","music")===id,"restore");assert(s.combine(engine,state,"moon","music",false).result===id,"existing stays off");
 const legacy=s.generate("fire","fire"),child=s.generate(legacy,"water"),legacyRecords=JSON.parse(JSON.stringify(s.records));s.clear();data.elements.energy={id:"energy",name:"에너지",icon:"⚡"};data.recipes["fire+fire"]="energy";s.restore(legacyRecords);assert(data.recipes["fire+fire"]==="energy","new fixed recipe wins");assert(data.elements[legacy]?.name==="태양 불꽃"&&data.elements[child],"old AI elements retained");assert(data.legacyGenerated["fire+fire"].has(legacy),"legacy AI history");s.clear();assert(data.recipes["fire+fire"]==="energy","reset preserves new base recipe");
 return "PASS offline synthesis fixed precedence, off, locked, symmetry, recursive, restore/reset";
}
const {synthesis}=require('./synthesis.js');console.log(verify(synthesis));
