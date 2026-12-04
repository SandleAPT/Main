function verify(synthesis,data){
 const assert=(v,m)=>{if(!v)throw Error(m)},key=(a,b)=>[a,b].sort().join("+");
 const d={elements:Object.assign(Object.create(null),{fire:{id:"fire",name:"불",icon:"🔥",group:"자연"},water:{id:"water",name:"물",icon:"💧",group:"자연"},steam:{id:"steam",name:"수증기",icon:"♨️",group:"자연"},moon:{id:"moon",name:"달",icon:"🌙",group:"우주"},music:{id:"music",name:"음악",icon:"🎵",group:"문명"},mud:{id:"mud",name:"진흙",icon:"🟫",group:"자연"},air:{id:"air",name:"공기",icon:"💨",group:"자연"},red:{id:"red",name:"빨간색",icon:"🔴",group:"색깔"},hat:{id:"hat",name:"모자",icon:"🎩",group:"문명"},blue:{id:"blue",name:"파란색",icon:"🔵",group:"색깔"},stone:{id:"stone",name:"돌",icon:"🪨",group:"물질"}}),recipes:Object.assign(Object.create(null),{"fire+water":"steam"}),groups:["자연","물질","색깔","문명","우주","상상"]};
 const s=synthesis(d),fakeEngine={combine(state,a,b){return {result:d.recipes[key(a,b)]||null}}},state={discovered:["fire","water","moon","music","mud","air","red","hat","blue","stone"]};
 assert(s.combine(fakeEngine,state,"fire","water",true).result==="steam","fixed precedence");
 assert(s.combine(fakeEngine,state,"moon","music",false).result===null,"mode off");
 assert(s.combine(fakeEngine,state,"moon","steam",true).result===null,"locked");
 const song=s.generate("moon","music");assert(d.elements[song].name==="달빛 소나타","exact");
 assert(s.generate("music","moon")===song,"reversed");
 const mud=s.generate("mud","air");assert(d.elements[mud].name==="마른 진흙","semantic rule");
 const hat=s.generate("red","hat");assert(d.elements[hat].name==="빨간 모자","color");
 assert(s.generate("fire","fire")===null,"reject meaningless");
 const saved=JSON.parse(JSON.stringify(s.records));s.clear();s.restore(saved);assert(d.elements[song].name==="달빛 소나타"&&d.elements[mud].name==="마른 진흙"&&d.elements[hat].name==="빨간 모자","exact save restore");
 s.clear();
 // A pre-upgrade generated pair whose result is now fixed must retain old element and recipe history.
 d.elements.energy={id:"energy",name:"에너지",icon:"⚡",group:"자연"};d.recipes["fire+fire"]="energy";
 s.restore([{a:"fire",b:"fire",result:"ai_legacy"},{a:"ai_legacy",b:"water",result:"ai_child"}]);
 assert(d.elements.ai_legacy?.name==="태양 불꽃"&&d.elements.ai_child,"legacy recursion");
 assert(d.legacyGenerated["fire+fire"].has("ai_legacy")&&s.generate("fire","fire")==="energy","fixed migration");
 const old=JSON.parse(JSON.stringify(s.records));s.clear();s.restore(old);assert(d.elements.ai_legacy?.name==="태양 불꽃"&&d.elements.ai_child,"legacy roundtrip");s.clear();assert(d.recipes["fire+fire"]==="energy","clear fixed safe");
 assert(Object.keys(data.recipes).length>=1200,"recipe count");
 assert(data.recipes[key("gray","rainbow")]==="palette","palette");
 assert(data.recipes[key("science","energy")]==="nuclearPower","civilian energy");
 const full=synthesis(data);let samples=[];
 for(const [a,b] of [["air","mud"],["moon","music"],["red","hat"],["computer","book"],["flower","music"],["ice","castle"],["honey","tea"],["robot","garden"],["gray","rainbow"],["science","energy"]]){
  const id=full.generate(a,b);assert(id&&data.elements[id],"sample "+a+" "+b);samples.push([a,b,data.elements[id].name]);
 }
 return samples;
}
const {synthesis}=require('./synthesis.js');const {data}=require('./elements.js');console.log('PASS semantic synthesis, compatibility and fixed recipes',verify(synthesis,data));
