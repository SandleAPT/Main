/* CREL semantic offline synthesis v2 — no network or paid API */
(function(root){
function synthesis(data){
 const baseIds=new Set(Object.keys(data.elements)),baseCount=baseIds.size,records=[],generatedKeys=new Set();
 data.legacyGenerated=Object.create(null);
 const key=(a,b)=>[a,b].sort().join("+");
 const rules={
  "moon+music":["달빛 소나타","🎶","문명"],"air+book":["바람의 책","📖","상상"],"fire+ice":["서리 불꽃","✨","상상"],
  "air+mud":["마른 진흙","🟫","물질"],"book+moon":["달의 일기","📖","문명"],"light+music":["빛의 선율","🎶","문명"],
  "cloud+music":["구름의 노래","🎵","문명"],"rain+music":["빗소리 음악","🎵","문명"],"moon+flower":["달빛꽃","🌙","생명"],
  "earth+music":["대지의 울림","🎶","자연"],"sea+music":["바다의 노래","🎵","문명"],"forest+music":["숲의 선율","🎶","문명"],
  "snow+music":["겨울 선율","🎵","문명"],"music+star":["별의 노래","🎶","문명"],"rainbow+music":["무지개 선율","🎶","문명"],
  "book+star":["별자리 안내서","📖","문명"],"book+sea":["바다 도감","📚","문명"],"book+plant":["식물 도감","📚","문명"],
  "animal+book":["동물 도감","📚","문명"],"book+fish":["물고기 도감","📚","문명"],"book+bird":["조류 도감","📚","문명"],
  "book+gem":["보석 도감","📚","문명"],"book+robot":["로봇 안내서","📖","기술"],"book+tree":["나무 도감","📚","문명"],
  "book+food":["요리책","📖","음식"],"book+flower":["꽃 도감","📚","문명"],"book+space":["우주 도감","📚","우주"],
  "book+chess":["체스 교본","📖","문명"],"garden+moon":["달빛 정원","🌙","상상"],"garden+star":["별빛 정원","✨","상상"],
  "cloud+painting":["구름 그림","🖼️","문명"],"dream+painting":["꿈의 그림","🖼️","문명"],"moon+painting":["달빛 그림","🖼️","문명"],
  "ice+painting":["얼음 그림","🖼️","문명"],"flower+music":["꽃의 왈츠","🎵","문명"],"rainbow+sky":["무지개 하늘","🌈","자연"],
  "cloud+sunlight":["햇살 구름","☁️","자연"],"rain+sunset":["노을비","🌦️","자연"],"fog+moonlight":["달빛 안개","🌫️","자연"],
  "sand+snow":["눈 덮인 모래","❄️","자연"],"sunlight+forest":["햇살 숲","🌲","자연"],"rainbow+waterfall":["무지개 폭포","🌈","자연"],
  "crystal+music":["수정 오르골","🎶","문명"],"glass+music":["유리 악기","🎶","문명"],"ice+music":["얼음 오르골","🎵","상상"],
  "computer+music":["디지털 음악","🎵","기술"],"computer+painting":["디지털 그림","🖼️","기술"],"computer+book":["전자책","📚","기술"],
  "robot+garden":["정원 로봇","🤖","기술"],"robot+school":["교육 로봇","🤖","기술"],"robot+library":["도서관 로봇","🤖","기술"],
  "robot+music":["연주 로봇","🤖","기술"],"robot+painting":["그림 로봇","🤖","기술"],"robot+farm":["농장 로봇","🤖","기술"],
  "animal+robot":["로봇 동물","🤖","기술"],"cat+robot":["로봇 고양이","🤖","기술"],"dog+robot":["로봇 강아지","🤖","기술"],
  "ice+castle":["얼음 궁전","🏰","상상"],"cloud+garden":["구름 정원","☁️","상상"],"crystal+garden":["수정 정원","💎","상상"],
  "moon+castle":["달빛 궁전","🏰","상상"],"rainbow+castle":["무지개 궁전","🏰","상상"],"sunlight+castle":["햇살 궁전","🏰","상상"],
  "diamond+ring":["다이아몬드 반지","💍","물질"],"gold+ring":["금반지","💍","물질"],"silver+ring":["은반지","💍","물질"],
  "flower+paper":["꽃 편지지","📄","문명"],"leaf+paper":["잎사귀 종이","📄","물질"],"flower+cloth":["꽃무늬 천","🧵","물질"],
  "honey+tea":["꿀차","🍵","음식"],"apple+cake":["사과 케이크","🍰","음식"],"strawberry+cake":["딸기 케이크","🍰","음식"],
  "chocolate+cookie":["초코 쿠키","🍪","음식"],"banana+cake":["바나나 케이크","🍰","음식"],
  "music+wizard":["음유 마법사","🧙","상상"],"wizard+star":["별의 마법사","🧙","상상"],"wizard+moon":["달의 마법사","🧙","상상"]
 };
 const oldRules={"moon+music":["달빛 소나타","🎶"],"fire+ice":["서리 불꽃","✨"],"air+book":["바람의 책","📖"],"fire+fire":["태양 불꽃","🔥"],"black+white":["회색","🔘"]};
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
 const short=s=>Array.from(s).slice(0,18).join("");
 const semantic=e=>e.semantic||e.group||"자연";
 const colors={black:"검은",white:"하얀",red:"빨간",blue:"파란",yellow:"노란",green:"초록",orange:"주황",purple:"보라",pink:"분홍",gray:"회색",brown:"갈색",cyan:"하늘색",lime:"연두색",navy:"남색",beige:"베이지색",mint:"민트색",goldcolor:"금빛",silvercolor:"은빛",indigo:"쪽빛",cream:"크림색",burgundy:"자주색",turquoise:"청록색"};
 const climate={ice:"얼음",snow:"눈 덮인",frost:"서리",cold:"겨울",heat:"따뜻한",fire:"불꽃",water:"물",rain:"비 내리는",fog:"안개 낀",wind:"바람",sun:"태양",sunlight:"햇살",moon:"달빛",moonlight:"달빛",star:"별빛",starlight:"별빛",rainbow:"무지개",cloud:"구름",forest:"숲속",sea:"바닷속",desert:"사막",mountain:"산속",jungle:"정글",spring:"봄",summer:"여름",autumn:"가을",winter:"겨울",night:"밤"};
 const creative=new Set(["book","painting","art","music","song","story","novel","poem","comic","film","photo","sculpture","game","videoGame","puzzle","toy","map","design","pattern","animation","illustration","poster"]);
 const place=new Set(["house","castle","crystalcastle","garden","park","city","village","tower","school","library","lab","museum","gallery","floatingisland","island","forest","meadow","cave","planet","spaceGarden"]);
 const objects=new Set(["clothes","hat","shoe","bag","umbrella","carpet","curtain","blanket","bottle","jar","lamp","lantern","ring","gem","crystal","book","pen","pencil","notebook","paper","ball","toy","car","boat","bicycle","train","chair","table","bed","door","window","brush","palette","canvas","cup","porcelainCup","box","chessboard","chessPiece"]);
 const sweet=new Set(["cake","cookie","icecream","pudding","candy","donut","waffle","smoothie","yogurt","bread","muffin","cupcake","tea","juice","milk","milkshake","jam","pancake","chocolate"]);
 const flavor=new Set(["apple","banana","grape","lemon","strawberry","orangefruit","coconut","watermelon","chocolate","honey","vanilla","mintleaf","cacao","coffeeBean","milk","cinnamon","caramel"]);
 const materials=new Set(["wood","woodboard","stone","metal","steel","copper","iron","silver","gold","glass","crystal","diamond","plastic","rubber","clay","ceramic","porcelain","cloth","wool","fiber","fabric","paper","cardboard","leather"]);
 const magic=new Set(["magic","mana","spell","magicCrystal","magicCircle","fairyDust"]);
 const themeName=e=>e.name.replace(/\s+/g," ").trim();
 function propose(A,B,k){
  if(rules[k])return rules[k];
  if(A.id===B.id){
   const repeated={music:["합주","🎶","문명"],song:["합창","🎵","문명"],book:["책 모음","📚","문명"],flower:["꽃다발","💐","생명"],gem:["보석함","💎","물질"],cloud:["구름층","☁️","자연"],star:["성단","🌟","우주"],pencil:["연필 세트","✏️","문명"],ball:["공 세트","⚽","문명"],paint:["혼합 물감","🎨","물질"]};
   return repeated[A.id]||null;
  }
  for(const [x,y] of [[A,B],[B,A]]){
   const g=semantic(y),xn=themeName(x),yn=themeName(y);
   if(xn===yn||yn.includes(xn)||xn.includes(yn))continue;
   if(colors[x.id]&&(objects.has(y.id)||place.has(y.id)||g==="생명"||g==="물질"))return [colors[x.id]+" "+yn,y.icon,g];
   if(flavor.has(x.id)&&sweet.has(y.id))return [xn+" "+yn,y.icon,"음식"];
   if(magic.has(x.id)&&(objects.has(y.id)||place.has(y.id)||g==="생명"||g==="기술"))return ["마법의 "+yn,y.icon,"상상"];
   if(climate[x.id]&&(place.has(y.id)||creative.has(y.id)||g==="생명"||g==="자연"))return [climate[x.id]+" "+yn,y.icon,g==="기술"?"상상":g];
   if(materials.has(x.id)&&objects.has(y.id)&&!materials.has(y.id))return [xn+" "+yn,y.icon,"물질"];
   if(creative.has(y.id)&&!creative.has(x.id)&&g!=="음식"){
    const suffix={book:" 도감",painting:" 그림",music:" 테마곡",song:" 노래",story:" 이야기",novel:" 소설",poem:" 시",comic:" 만화",film:" 영화",photo:" 사진",sculpture:" 조각",game:" 게임",videoGame:" 게임",puzzle:" 퍼즐",toy:" 장난감",map:" 지도",pattern:" 무늬",animation:" 애니메이션",illustration:" 삽화"};
    if(suffix[y.id])return [xn+suffix[y.id],y.icon,g];
   }
   if(x.id==="robot"&&["생명","문명"].includes(g)&&!["human","family","child"].includes(y.id))return [yn+" 로봇","🤖","기술"];
   if(x.id==="computer"&&creative.has(y.id))return ["디지털 "+yn,y.icon,"기술"];
   if(x.id==="electricity"&&["기술","문명"].includes(g)&&objects.has(y.id))return ["전기 "+yn,y.icon,"기술"];
  }
  // A color, material, or theme modifier can be applied to an existing AI object once.
  // Incompatible pairs may fail rather than generating arbitrary strings.
  return null;
 }
 function legacyMeta(A,B,k,h){
  const chosen=oldRules[k],words=["공명","결정","정령","파동","세계","조각","꽃","빛"];
  return {name:chosen?chosen[0]:short(A.name)+"·"+short(B.name)+" "+words[h%words.length],icon:chosen?chosen[1]:[A.icon,B.icon,"✨","🔮"][h%4],semantic:"상상"};
 }
 function generate(a,b,saved=null){
  if(!Object.hasOwn(data.elements,a)||!Object.hasOwn(data.elements,b))return null;
  const k=key(a,b),fixed=data.recipes[k];if(fixed&&!saved)return fixed;if(saved&&fixed===saved.result)return fixed;
  const [x,y]=k.split("+"),A=data.elements[x],B=data.elements[y],h=hash(k);
  let existing=null,meta=null;
  if(saved){
   if(Object.hasOwn(data.elements,saved.result))existing=saved.result;
   else if(/^ai_[a-z0-9]+(?:_\d+)?$/.test(saved.result)){
    if(typeof saved.name==="string"&&saved.name.trim()&&Array.from(saved.name).length<=64&&typeof saved.icon==="string"&&Array.from(saved.icon).length<=12){
     meta={name:saved.name,icon:saved.icon,semantic:data.groups.includes(saved.semantic)?saved.semantic:"상상"};
    }else meta=legacyMeta(A,B,k,h);
   }else return null;
  }else{
   const proposal=propose(A,B,k);if(!proposal)return null;
   const [name,icon,category]=proposal;
   if(Array.from(name).length>28||name===A.name||name===B.name)return null;
   meta={name,icon,semantic:category};
   const normalized=name.replace(/\s+/g,"").toLowerCase();
   existing=Object.keys(data.elements).find(id=>data.elements[id].name.replace(/\s+/g,"").toLowerCase()===normalized)||null;
  }
  let id=existing;
  if(!id){
   if(!meta)return null;
   id=saved?saved.result:"ai_"+h.toString(36);
   let i=0;while(Object.hasOwn(data.elements,id))id="ai_"+h.toString(36)+"_"+(++i);
   data.elements[id]={id,name:meta.name,icon:meta.icon,group:"AI 생성",semantic:meta.semantic,generated:true};
  }
  if(fixed){(data.legacyGenerated[k]??=new Set()).add(id);}
  else{data.recipes[k]=id;generatedKeys.add(k);}
  const e=data.elements[id];records.push({a:x,b:y,result:id,...(e.generated?{name:e.name,icon:e.icon,semantic:e.semantic||"상상",version:2}:{})});return id;
 }
 function restore(raw){
  for(const r of Array.isArray(raw)?raw:[]){
   if(!r||typeof r.a!=="string"||typeof r.b!=="string"||typeof r.result!=="string")continue;
   const k=key(r.a,r.b);
   if(generatedKeys.has(k)||data.legacyGenerated[k]?.has(r.result))continue;
   if(!Object.hasOwn(data.elements,r.result)&&!/^ai_[a-z0-9]+(?:_\d+)?$/.test(r.result))continue;
   generate(r.a,r.b,r);
  }
 }
 function clear(){for(const k of generatedKeys)delete data.recipes[k];generatedKeys.clear();data.legacyGenerated=Object.create(null);for(const id of Object.keys(data.elements))if(!baseIds.has(id))delete data.elements[id];records.length=0;}
 function combine(engine,state,a,b,enabled){if(enabled&&state.discovered.includes(a)&&state.discovered.includes(b)&&!data.recipes[key(a,b)])generate(a,b);return engine.combine(state,a,b);}
 if(!data.groups.includes("AI 생성"))data.groups.push("AI 생성");
 return {baseCount,baseIds,records,generate,restore,clear,combine};
}
const api={synthesis};if(typeof module==='object'&&module.exports)module.exports=api;else root.ElementAtlasSynthesis=api;
})(globalThis);
