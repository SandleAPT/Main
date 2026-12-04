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
    "next": "done",
    "panels": [
      [
        "castle",
        "혁명과 문명을 모두 발견했다! 왕국의 새로운 시대가 열렸다.",
        "prologue-1"
      ],
      [
        "idea",
        "다음 장에서 계속…",
        "chapter3-5"
      ]
    ]
  }
},goals={"human":["인간"],"wizard":["마법사"],"idea":["아이디어"],"electricity":["전기"],"circuitModule":["회로 모듈"],"laser":["레이저"],"counter":["마법 표적 3개"],"both":["혁명","문명"],"done":["3장 완료"]};
function storyCore(scenes,goals){
 const allowed=["credits","human","wizard","idea","electricity","circuitModule","laser","counter","both","done"];
 const transitions={human:"human",wizard:"wizard",idea:"idea",electricity:"electricity",circuitModule:"module",laser:"laser",both:"ending"};
 function normalize(raw){const v=raw&&typeof raw==="object"?raw:{};return {stage:allowed.includes(v.stage)?v.stage:"credits",scene:Object.hasOwn(scenes,v.scene||"")?v.scene:null,index:Number.isInteger(v.index)&&v.index>=0?v.index:0,hits:Math.max(0,Math.min(3,Number.isInteger(v.hits)?v.hits:0))};}
 function advance(s,discovered){if(s.scene||!transitions[s.stage])return s;const ready=s.stage==="both"?["revolution","civilization"].every(x=>discovered.includes(x)):discovered.includes(s.stage);return ready?{...s,scene:transitions[s.stage],index:0}:s;}
 function start(s){return {...s,scene:"intro",index:0};}
 function next(s){if(!s.scene)return s;const scene=scenes[s.scene];if(s.index+1<scene.panels.length)return {...s,index:s.index+1};return {...s,stage:scene.next,scene:null,index:0};}
 function hit(s){if(s.scene||s.stage!=="counter")return s;const hits=Math.min(3,s.hits+1);return {...s,hits,scene:hits===3?"counter":null,index:0};}
 return {normalize,advance,start,next,hit,goals};
}
const api={scenes,goals,storyCore};if(typeof module==='object'&&module.exports)module.exports=api;else root.CrelStoryData=api;})(globalThis);
