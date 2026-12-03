/* ELEMENT ATLAS v0.1.0 */
(function(root){
function makeData(raw, extra){
 const elements=Object.create(null),recipes=Object.create(null),groups=["자연","물질","생명","문명","우주"],initial=["fire","water","earth","air"];
 const key=(a,b)=>[a,b].sort().join("+");
 function add(a,b,id){let k=key(a,b);if(recipes[k]&&recipes[k]!==id)throw Error("duplicate "+k);recipes[k]=id;}
 for(const row of raw.trim().split("\n")){const [id,name,icon,group,a,b]=row.split("|");if(elements[id]||!groups.includes(group))throw Error("bad element "+id);elements[id]={id,name,icon,group};if(a&&b)add(a,b,id);}
 for(const row of extra.trim().split("\n")){const [a,b,id]=row.split("|");add(a,b,id);}
 for(const [k,v] of Object.entries(recipes))if(!elements[v]||!k.split("+").every(id=>elements[id]))throw Error("bad recipe "+k);
 return {elements,recipes,groups,initial};
}
function makeEngine(data){
 const key=(a,b)=>[a,b].sort().join("+");
 function normalize(value){const obj=value&&typeof value==="object"?value:{};const discovered=[...new Set([...data.initial,...(Array.isArray(obj.discovered)?obj.discovered:[])].filter(id=>Object.hasOwn(data.elements,id)))];const history=(Array.isArray(obj.history)?obj.history:[]).filter(h=>h&&typeof h.a==="string"&&typeof h.b==="string"&&data.recipes[key(h.a,h.b)]===h.result&&[h.a,h.b,h.result].every(x=>discovered.includes(x))).slice(0,100);return {discovered,history,attempts:Number.isSafeInteger(obj.attempts)&&obj.attempts>=0?obj.attempts:0};}
 function combine(state,a,b){if(!state.discovered.includes(a)||!state.discovered.includes(b))return {state,status:"locked",result:null};const result=data.recipes[key(a,b)]||null,status=!result?"miss":state.discovered.includes(result)?"known":"new";const next={...state,attempts:state.attempts+1};if(status==="new"){next.discovered=[...state.discovered,result];next.history=[{a,b,result},...state.history].slice(0,100);}return {state:next,status,result};}
 function hint(state){const known=new Set(state.discovered);for(const [k,result] of Object.entries(data.recipes)){const [a,b]=k.split("+");if(known.has(a)&&known.has(b)&&!known.has(result))return {a,b};}return null;}
 return {normalize,combine,hint};
}
const data=makeData("fire|불|🔥|자연\nwater|물|💧|자연\nearth|흙|🟤|자연\nair|공기|💨|자연\nsteam|수증기|♨️|자연|fire|water\nlava|용암|🌋|자연|fire|earth\ndust|먼지|🌫️|자연|earth|air\nenergy|에너지|⚡|자연|fire|air\nmud|진흙|🟫|자연|water|earth\nrain|비|🌧️|자연|water|air\nstone|돌|🪨|물질|lava|air\ncloud|구름|☁️|자연|steam|air\nsand|모래|🏜️|물질|stone|air\nsea|바다|🌊|자연|water|water\nclay|점토|🏺|물질|mud|stone\nmetal|금속|🔩|물질|stone|fire\nglass|유리|🪟|물질|sand|fire\nbrick|벽돌|🧱|물질|clay|fire\nlight|빛|✨|자연|energy|fire\nice|얼음|🧊|자연|cloud|water\nsnow|눈|❄️|자연|ice|cloud\nmountain|산|⛰️|자연|earth|stone\nriver|강|🏞️|자연|mountain|rain\nisland|섬|🏝️|자연|sea|earth\nsoil|비옥한 흙|🌱|자연|earth|rain\nlife|생명|🧬|생명|mud|energy\nplant|식물|🌿|생명|life|soil\nalgae|해조류|🪸|생명|life|sea\nfish|물고기|🐟|생명|life|water\nanimal|동물|🐾|생명|life|earth\nbird|새|🐦|생명|animal|air\ntree|나무|🌳|생명|plant|earth\nflower|꽃|🌻|생명|plant|light\nfruit|과일|🍎|생명|tree|flower\nforest|숲|🌲|생명|tree|tree\nhuman|인간|🧑|생명|animal|energy\nwood|목재|🪵|물질|tree|human\ncoal|석탄|⚫|물질|wood|earth\ntool|도구|🔨|문명|metal|human\nwheel|바퀴|🛞|문명|wood|tool\nhouse|집|🏠|문명|brick|human\nvillage|마을|🏘️|문명|house|house\ncity|도시|🏙️|문명|village|village\nfarm|농장|🚜|문명|plant|human\ngrain|곡물|🌾|생명|farm|soil\nflour|밀가루|🥣|물질|grain|stone\nbread|빵|🍞|문명|flour|fire\npaper|종이|📄|문명|wood|water\nbook|책|📚|문명|paper|human\nschool|학교|🏫|문명|book|house\nboat|배|⛵|문명|wood|sea\nsteamengine|증기기관|🚂|문명|steam|metal\ntrain|기차|🚆|문명|steamengine|wheel\nelectricity|전기|🔌|문명|energy|metal\nlamp|전등|💡|문명|glass|electricity\ncomputer|컴퓨터|💻|문명|metal|electricity\nrobot|로봇|🤖|문명|computer|tool\ninternet|인터넷|🌐|문명|computer|computer\nrocket|로켓|🚀|우주|steamengine|energy\nsky|하늘|🌌|자연|air|cloud\nsun|태양|☀️|우주|light|sky\nmoon|달|🌙|우주|stone|sky\nstar|별|⭐|우주|sun|sky\nplanet|행성|🪐|우주|star|earth\nspace|우주|🌠|우주|star|star\nsatellite|인공위성|🛰️|우주|rocket|computer\nastronaut|우주비행사|🧑‍🚀|우주|human|rocket\ngalaxy|은하|🌌|우주|space|star\nstation|우주정거장|🛰|우주|satellite|house\nuniverse|우주 세계|🌌|우주|galaxy|galaxy","steam|water|cloud\nearth|earth|mountain\ncloud|cloud|rain\nfire|wood|coal\nair|air|sky\nsand|water|mud\nmetal|stone|tool\nhouse|human|village\nplant|plant|forest");
const api={data,makeEngine};
if(typeof module==='object'&&module.exports)module.exports=api;else root.ElementAtlas=api;
})(globalThis);
