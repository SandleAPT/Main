/* CREL campaign data */
(function(root){const scenes={
  "intro": {
    "title": "프롤로그 · 왕국의 위기",
    "next": "human",
    "panels": [
      [
        "castle",
        "평화로운 원소의 왕국. 왕자와 백성들은 마법의 힘으로 살아가고 있었다.",
        "prologue-1"
      ],
      [
        "raid",
        "어느 날 강도들이 왕국에 들이닥쳐 왕자를 납치했다.",
        "prologue-2"
      ],
      [
        "shield",
        "왕국의 병사들과 마법사들이 왕자를 구하려 했지만, 수많은 적을 막아 내지 못했다.",
        "prologue-3"
      ],
      [
        "dark",
        "강도들은 흑마법사 그레이더스의 부하에 불과했다!",
        "prologue-4"
      ],
      [
        "desk",
        "나는 나 자신을 믿는다. 다른 방법이 있을 거야! 나는 책상 앞에 앉아 마법서를 펼쳤다.",
        "prologue-5"
      ],
      [
        "life",
        "무한한 인간을 창조해 왕국을 지키자! 원소 조합을 시작한다.",
        "prologue-5"
      ]
    ]
  },
  "human": {
    "title": "1장 · 흑마법사의 침입",
    "next": "wizard",
    "panels": [
      [
        "life",
        "드디어 인간을 만들었다! 왕에게 보여 주자 왕은 흥미로워하며 왕국을 지킬 군대로 삼았다.",
        "chapter1-1"
      ],
      [
        "dark",
        "하지만 얼마 지나지 않아 흑마법사들이 쳐들어왔다!",
        "chapter1-2"
      ],
      [
        "desk",
        "똑같은 마법사로 대항하자. 에너지와 인간을 조합해 보자!",
        "chapter1-2"
      ]
    ]
  },
  "wizard": {
    "title": "1장 · 흑마법사의 침입",
    "next": "idea",
    "panels": [
      [
        "shield",
        "우리 마법사들이 맞섰지만 적들은 금세 방어선을 뚫었다.",
        "chapter1-3"
      ],
      [
        "desk",
        "나는 겁먹지 않고 계속 원소를 조합했다. 하지만 어떻게 흑마법사를 막아야 할지 생각나지 않았다.",
        "chapter1-4"
      ],
      [
        "idea",
        "새로운 아이디어가 필요해!",
        "chapter1-4"
      ]
    ]
  },
  "idea": {
    "title": "2장 · 전기의 힘",
    "next": "electricity",
    "panels": [
      [
        "idea",
        "아이디어가 떠올랐다! 흑마법사들을 왕국 밖으로 추방하자.",
        "chapter2-1"
      ],
      [
        "shield",
        "인간들의 도움으로 침입자들을 물러나게 했다.",
        "chapter2-2"
      ],
      [
        "dark",
        "하지만 그레이더스는 더 큰 군대를 이끌고 다시 올 것이다.",
        "chapter2-3"
      ],
      [
        "desk",
        "생각해… 생각… 아하! 레이저! 플라즈마? 전기! 그래, 전기를 쓰는 거야!",
        "chapter2-4"
      ]
    ]
  },
  "electricity": {
    "title": "2장 · 전기의 힘",
    "next": "circuitModule",
    "panels": [
      [
        "electric",
        "그런데… 전기가 있어도 작동시킬 수가 없잖아!",
        "chapter2-4"
      ],
      [
        "circuit",
        "전기의 힘을 제어할 회로 모듈을 만들자!",
        "chapter2-4"
      ]
    ]
  },
  "module": {
    "title": "3장 · 카운터!",
    "next": "laser",
    "panels": [
      [
        "circuit",
        "드디어 만들었다! 그러면 이제… 어라? 전류가 부족하다고?",
        "chapter3-1"
      ],
      [
        "electric",
        "그렇다면 플라즈마를 쓰자! 플라즈마와 회로 모듈을 조합해 보자.",
        "chapter3-2"
      ]
    ]
  },
  "laser": {
    "title": "3장 · 카운터!",
    "next": "counter",
    "panels": [
      [
        "laser",
        "이 힘으로 레이저를 만들었네… 저기에 온다! 역시 내 예상이 맞았어!",
        "chapter3-3"
      ],
      [
        "dark",
        "마법 표적을 맞혀 침입을 막자!",
        "chapter3-3"
      ]
    ]
  },
  "counter": {
    "title": "3장 · 카운터!",
    "next": "both",
    "panels": [
      [
        "laser",
        "한 명 카운터, 두 명, 세 명!",
        "chapter3-4"
      ],
      [
        "desk",
        "속도가 부족해! 아이디어… 아이디어…",
        "chapter3-5"
      ],
      [
        "idea",
        "혁명과 문명! 두 원소를 모두 발견해서 새로운 시대를 열자.",
        "chapter3-5"
      ]
    ]
  },
  "ending": {
    "title": "3장 · 카운터!",
    "next": "chapter4Intro",
    "panels": [
      [
        "castle",
        "혁명과 문명을 모두 발견했다! 왕국의 새로운 시대가 열렸다.",
        "prologue-1"
      ],
      [
        "idea",
        "하지만 그레이더스의 그림자는 아직 사라지지 않았다…",
        "chapter3-5"
      ]
    ]
  },
  "c4intro": {
    "title": "4-1장 · 최후의 에너지",
    "next": "challengePower",
    "panels": [
      [
        "dark",
        "그 많은 군대도 침입자들을 완전히 막아 내지는 못했다. 방 밖으로 겨우 몰아냈지만 곧 돌아올 것이다.",
        "c4-siege"
      ],
      [
        "desk",
        "아이디어… 아이디어… 아! 원자력이 있었지! 왕국을 지킬 에너지를 확보해야 해!",
        "c4-workshop"
      ],
      [
        "electric",
        "제한 시간 안에 주어진 원소로 원자력을 완성하자!",
        "c4-workshop"
      ]
    ]
  },
  "c4seal": {
    "title": "4-2장 · 일촉즉발",
    "next": "challengeSeal",
    "panels": [
      [
        "electric",
        "원자력을 확보했다! 하지만 문 밖의 마법 장벽이 흔들린다. 일촉즉발의 상황!",
        "c4-workshop"
      ],
      [
        "desk",
        "30초 안에 크렐의 고대 마법 봉인을 완성해야 해!",
        "c4-seal"
      ]
    ]
  },
  "c4activate": {
    "title": "4-3장 · 돌이킬 수 없는 실수",
    "next": "activate",
    "panels": [
      [
        "dark",
        "마법 봉인이 완성되었다. 하지만 불안정한 마법의 힘이 온 왕국으로 퍼지고 있다.",
        "c4-seal"
      ],
      [
        "desk",
        "이제 봉인을 작동시킬 차례다.",
        "c4-seal"
      ]
    ]
  },
  "c4ending": {
    "title": "4-3장 · 돌이킬 수 없는 실수",
    "next": "chapter4Done",
    "panels": [
      [
        "dark",
        "봉인이 무너지며 거대한 마법 폭풍이 왕국을 휩쓸었다.",
        "c4-storm"
      ],
      [
        "castle",
        "하지만… 왕국은 멸망하였다. 앞으로의 일은…?",
        "c4-ruin"
      ],
      [
        "idea",
        "여러분의 공유로 뒷이야기가 나옵니다!",
        "c4-shadow"
      ]
    ]
  },
  "c5intro": {
    "title": "5장 · 그레이더스의 그림자",
    "next": "medicalTech",
    "panels": [
      [
        "castle",
        "왕국은 멸망의 아픔을 딛고 문명을 다시 발전시켰다. 그 힘으로 침입자들을 쉽게 물리칠 수 있었다.",
        "c5-city"
      ],
      [
        "desk",
        "이번에는 최후의 결전이 되겠군. 하지만 예상과 달리 그레이더스는 오지 않았다.",
        "c5-city"
      ],
      [
        "dark",
        "그런데 백성들의 가족이 하나둘 사라지는 실종 사건이 잦아졌다.",
        "c5-missing"
      ],
      [
        "dark",
        "왕이 갑자기 그레이더스에게 굴복하라는 명령을 내렸다. 대체 무슨 일일까?",
        "c5-king"
      ],
      [
        "idea",
        "백성들을 돕고 실종의 단서를 찾기 위해 의학 기술을 발전시키자.",
        "c5-lab"
      ]
    ]
  },
  "c6intro": {
    "title": "6장 · 그림자의 진실",
    "next": "network",
    "panels": [
      [
        "desk",
        "수사병이 증거를 찾았다. 실종된 자리에는 언제나 유난히 짙은 그림자가 남아 있었다.",
        "c5-missing"
      ],
      [
        "dark",
        "나는 단번에 알았다. 그레이더스의 짓이다! 그의 궁전으로 향했다.",
        "c6-palace"
      ],
      [
        "desk",
        "궁전의 마법 통신망을 연결해 단서를 찾아보자. 네트워크가 필요하다.",
        "c6-network"
      ]
    ]
  },
  "c6connect": {
    "title": "6장 · 그림자의 진실",
    "next": "networkPuzzle",
    "panels": [
      [
        "electric",
        "네트워크 완성! 마법 문양을 순서대로 이어 궁전의 잠긴 문을 열자.",
        "c6-network"
      ]
    ]
  },
  "c6reveal": {
    "title": "6장 · 그림자의 진실",
    "next": "defenseBoth",
    "panels": [
      [
        "desk",
        "궁전에 도착했지만 그레이더스는 어디에도 없었다.",
        "c6-palace"
      ],
      [
        "dark",
        "그 순간, 바로 뒤에서 그레이더스의 본모습이 나타났다!",
        "c6-reveal"
      ],
      [
        "dark",
        "그레이더스는 그림자 마법으로 다른 사람의 몸을 조종하고 데려갔던 것이다!",
        "c6-reveal"
      ],
      [
        "idea",
        "지금 바로 맞서는 것은 이르다. 더 강한 방어력을 갖추자. 마법 수호군과 타이타늄이 필요해!",
        "c5-lab"
      ]
    ]
  },
  "c6end": {
    "title": "6장 · 그림자의 진실",
    "next": "chapter6Done",
    "panels": [
      [
        "castle",
        "마법 수호군과 타이타늄을 확보했다. 이제 백성들을 구할 준비가 되었다.",
        "c5-city"
      ],
      [
        "idea",
        "여러분의 공유가 필요합니다!",
        "c6-reveal"
      ]
    ]
  }
},goals={"human":["인간"],"wizard":["마법사"],"idea":["아이디어"],"electricity":["전기"],"circuitModule":["회로 모듈"],"laser":["레이저"],"counter":["마법 표적 3개"],"both":["혁명","문명"],"done":["3장 완료"],"chapter4Intro":["4장 시작"],"challengePower":["원자력"],"challengeSeal":["고대 마법 봉인"],"activate":["봉인 작동"],"chapter4Done":["4장 완료 · 5장: 그레이더스의 그림자"],"chapter5Intro":["5장 시작"],"medicalTech":["의학 기술"],"network":["네트워크"],"networkPuzzle":["마법 통신망 연결"],"defenseBoth":["마법 수호군","타이타늄"],"chapter6Done":["6장 완료"]};
function challengeSpec(stage){
 if(stage==="challengePower")return {title:"4-1장 · 원자력 도전",target:"nuclearPower",initial:["knowledge","tool","energy","water","light"],recipes:{"knowledge+tool":"science","energy+science":"nuclearPower"},elements:{knowledge:["🧠","지식"],tool:["🔨","도구"],energy:["⚡","에너지"],water:["💧","물"],light:["✨","빛"],science:["🔬","과학"],nuclearPower:["⚛️","원자력"]}};
 if(stage==="challengeSeal")return {title:"4-2장 · 마법 봉인 도전",target:"ancientSeal",initial:["rune","moonRune","starRune","petal"],recipes:{"moonRune+rune":"moonGlyph","starRune+moonGlyph":"ancientSeal","moonGlyph+starRune":"ancientSeal"},elements:{rune:["🔮","마법 룬"],moonRune:["🌙","달의 룬"],starRune:["⭐","별의 룬"],petal:["🌸","꽃잎"],moonGlyph:["🪄","달의 문양"],ancientSeal:["🛡️","고대 마법 봉인"]}};
 return null;
}
function challengeCore(){
 function start(stage,now,random){const spec=challengeSpec(stage);if(!spec)return null;const limit=stage==="challengePower"?300+Math.floor(Math.max(0,Math.min(.999999,random))*61):30;return {stage,limit,deadline:now+limit*1000,known:[...spec.initial],status:"running"};}
 function normalize(raw,stage){const spec=challengeSpec(stage);if(!spec||!raw||raw.stage!==stage||!Number.isFinite(raw.deadline)||!Number.isInteger(raw.limit))return null;const limit=stage==="challengePower"?Math.min(360,Math.max(300,raw.limit)):30;return {stage,limit,deadline:raw.deadline,known:[...new Set([...spec.initial,...(Array.isArray(raw.known)?raw.known:[])].filter(x=>Object.hasOwn(spec.elements,x)))],status:["running","failed","won"].includes(raw.status)?raw.status:"running"};}
 function tick(c,now){if(!c||c.status!=="running")return c;return now>=c.deadline?{...c,status:"failed"}:c;}
 function combine(c,a,b,now){c=tick(c,now);if(!c||c.status!=="running"||!c.known.includes(a)||!c.known.includes(b))return {state:c,result:null};const spec=challengeSpec(c.stage),result=spec.recipes[[a,b].sort().join("+")]||null;if(!result)return {state:c,result:null};return {state:{...c,known:[...new Set([...c.known,result])],status:result===spec.target?"won":"running"},result};}
 return {start,normalize,tick,combine};
}
function storyCore(scenes,goals){
 const allowed=["credits","human","wizard","idea","electricity","circuitModule","laser","counter","both","done","chapter4Intro","challengePower","challengeSeal","activate","chapter4Done","chapter5Intro","medicalTech","network","networkPuzzle","defenseBoth","chapter6Done"];
 const transitions={human:"human",wizard:"wizard",idea:"idea",electricity:"electricity",circuitModule:"module",laser:"laser",both:"ending",chapter4Intro:"c4intro",chapter5Intro:"c5intro",medicalTech:"c6intro",network:"c6connect",defenseBoth:"c6end"};
 function normalize(raw){const v=raw&&typeof raw==="object"?raw:{};let stage=allowed.includes(v.stage)?v.stage:"credits";if(stage==="done")stage="chapter4Intro";if(stage==="chapter4Done"&&v.finalDismissed===true)stage="chapter5Intro";return {stage,scene:Object.hasOwn(scenes,v.scene||"")?v.scene:null,index:Number.isInteger(v.index)&&v.index>=0?v.index:0,hits:Math.max(0,Math.min(3,Number.isInteger(v.hits)?v.hits:0)),challenge:challengeCore().normalize(v.challenge,stage),finalDismissed:v.finalDismissed===true,chapter6ShareDismissed:v.chapter6ShareDismissed===true,networkProgress:Math.max(0,Math.min(5,Number.isInteger(v.networkProgress)?v.networkProgress:0))};}
 function advance(s,discovered){if(s.scene||!transitions[s.stage])return s;const ready=s.stage==="chapter4Intro"||s.stage==="chapter5Intro"|| (s.stage==="defenseBoth"?["magicGuard","titanium"].every(x=>discovered.includes(x)):false)|| (s.stage==="both"?["revolution","civilization"].every(x=>discovered.includes(x)):discovered.includes(s.stage));return ready?{...s,scene:transitions[s.stage],index:0}:s;}
 function start(s){return {...s,scene:"intro",index:0};}
 function next(s){if(!s.scene)return s;const scene=scenes[s.scene];if(s.index+1<scene.panels.length)return {...s,index:s.index+1};return {...s,stage:scene.next,scene:null,index:0,challenge:null};}
 function hit(s){if(s.scene||s.stage!=="counter")return s;const hits=Math.min(3,s.hits+1);return {...s,hits,scene:hits===3?"counter":null,index:0};}
 function completeChallenge(s){if(s.scene||s.challenge?.status!=="won")return s;const scene=s.stage==="challengePower"?"c4seal":s.stage==="challengeSeal"?"c4activate":null;return scene?{...s,scene,index:0,challenge:null}:s;}
 function activate(s){return !s.scene&&s.stage==="activate"?{...s,scene:"c4ending",index:0}:s;}
 function continueChapter(s){return !s.scene&&s.stage==="chapter4Done"?{...s,stage:"chapter5Intro",finalDismissed:true}:s;}
 function connectNode(s,id){if(s.scene||s.stage!=="networkPuzzle")return s;const sequence=["moon","leaf","star","water","sun"],i=s.networkProgress||0;if(sequence[i]!==id)return {...s,networkProgress:0};const n=i+1;return {...s,networkProgress:n,scene:n===sequence.length?"c6reveal":null,index:0};}
 return {normalize,advance,start,next,hit,completeChallenge,activate,continueChapter,connectNode,goals};
}
const api={scenes,goals,storyCore,challengeSpec,challengeCore};if(typeof module==='object'&&module.exports)module.exports=api;else root.CrelStoryData=api;})(globalThis);
