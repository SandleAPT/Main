// Scenario Studio v2: curated positions and local-only workspace helpers.
export const PRESETS=Object.freeze([
 {id:'start',group:'기초',name:'기본 배치',fen:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'},
 {id:'empty',group:'샌드박스',name:'빈 체스판',fen:'8/8/8/8/8/8/8/8 w - - 0 1'},
 {id:'horde',group:'샌드박스',name:'호드 · 36 폰',fen:'rnbqkbnr/pppppppp/8/PPP2P2/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w - - 0 1'},
 {id:'queens',group:'샌드박스',name:'퀸 24개',fen:'r2qk2r/8/8/8/8/QQQQQQQQ/QQQQQQQQ/QQQQQQQQ w - - 0 1'},
 {id:'knights',group:'샌드박스',name:'나이트 군단',fen:'4k3/nnnnnnnn/8/8/8/8/NNNNNNNN/4K3 w - - 0 1'},
 {id:'mirror',group:'샌드박스',name:'미러 퀸',fen:'4k3/qqqqqqqq/8/8/8/8/QQQQQQQQ/4K3 w - - 0 1'},
 {id:'pawns',group:'샌드박스',name:'폰 전쟁',fen:'4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1'},
 {id:'kqk',group:'엔드게임',name:'킹 + 퀸 vs 킹',fen:'7k/8/8/8/8/8/4Q3/4K3 w - - 0 1'},
 {id:'krk',group:'엔드게임',name:'킹 + 룩 vs 킹',fen:'7k/8/8/8/8/8/4R3/4K3 w - - 0 1'},
 {id:'kbbk',group:'엔드게임',name:'비숍 2개 메이트',fen:'7k/8/8/8/8/8/3BB3/4K3 w - - 0 1'},
 {id:'kbnk',group:'엔드게임',name:'비숍 + 나이트 메이트',fen:'7k/8/8/8/8/8/3BN3/4K3 w - - 0 1'},
 {id:'opposition',group:'엔드게임',name:'폰과 오포지션',fen:'8/4k3/8/4K3/4P3/8/8/8 w - - 0 1'},
 {id:'rook-end',group:'엔드게임',name:'룩 엔드게임',fen:'6k1/5pp1/7p/8/8/7P/5PP1/R5K1 b - - 0 1'},
 {id:'promotion',group:'전술',name:'폰 승격',fen:'7k/P7/8/8/8/8/7p/K7 w - - 0 1'},
 {id:'mate1',group:'전술',name:'한 수 메이트',fen:'7k/5Q2/6K1/8/8/8/8/8 w - - 0 1'},
 {id:'fork',group:'전술',name:'나이트 포크',fen:'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1'},
 {id:'castling',group:'전술',name:'캐슬링 연습',fen:'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1'},
 {id:'enpassant',group:'전술',name:'앙파상 연습',fen:'4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2'},
 {id:'italian',group:'오프닝',name:'이탈리안 게임',moves:['e4','e5','Nf3','Nc6','Bc4','Bc5']},
 {id:'scandi',group:'오프닝',name:'스칸디나비안',moves:['e4','d5','exd5','Qxd5','Nc3']},
 {id:'sicilian',group:'오프닝',name:'시실리안 나이도프',moves:['e4','c5','Nf3','d6','d4','cxd4','Nxd4','Nf6','Nc3','a6']},
 {id:'london',group:'오프닝',name:'런던 시스템',moves:['d4','d5','Bf4','Nf6','e3','e6']},
 {id:'clear',season:'december2026',group:'오프닝',name:'Clear Defense',moves:['d4','d5','e3','c5','Bb5+']},
 {id:'feno',season:'december2026',group:'오프닝',name:'Feno Gambit',moves:['d4','d5','e3','c5','Bb5+','Nd7','e4']}
]);
export function availablePresets(date=new Date()){
 const parts=new Intl.DateTimeFormat('en',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit'}).formatToParts(date);
 const dec=parts.find(x=>x.type==='year')?.value==='2026'&&parts.find(x=>x.type==='month')?.value==='12';
 return PRESETS.filter(p=>!p.season||dec);
}
export function repetitionKey(fen,Chess){
 const g=new Chess(fen),fields=g.fen().split(' ');
 if(fields[3]!=='-'&&!g.moves({verbose:true}).some(m=>m.flags.includes('e')))fields[3]='-';
 return fields.slice(0,4).join(' ');
}
// Shared termination policy for both legal play and analysis.
// FEN alone does not contain repetition history; use the editor's current trail.
export function scenarioOutcome(chess,positionTrail=[],Chess=chess.constructor){
 if(chess.isCheckmate())return {ended:true,reason:'checkmate',text:'체크메이트!'};
 if(chess.isStalemate())return {ended:true,reason:'stalemate',text:'스테일메이트 · 무승부'};
 const key=repetitionKey(chess.fen(),Chess);
 let repeats=0;
 for(const fen of positionTrail){
  if(repetitionKey(fen,Chess)===key&&++repeats>=3)return {ended:true,reason:'threefold',text:'삼중 반복 · 무승부'};
 }
 if(chess.isDrawByFiftyMoves())return {ended:true,reason:'fifty-move',text:'50수 규칙 · 무승부'};
 if(chess.isInsufficientMaterial())return {ended:true,reason:'insufficient',text:'기물 부족 · 무승부'};
 if(chess.isDraw())return {ended:true,reason:'draw',text:'무승부'};
 return {ended:false,reason:null,text:(chess.turn()==='w'?'백 차례':'흑 차례')+(chess.isCheck()?' · 체크!':'')};
}
// Distinguish undo/redo or reloading the exact same FEN with a different history.
export function scenarioPositionKey({fen,positionTrail=[]}){
 return JSON.stringify([fen,positionTrail]);
}
export function presetFen(p,Chess){if(p.fen)return p.fen;const g=new Chess();for(const m of p.moves)g.move(m);return g.fen();}
export function parseStudioFen(value){
 const fields=String(value||'').trim().split(/\s+/);
 if(fields.length===1)fields.push('w','-','-','0','1');
 if(fields.length!==6||!/^[wb]$/.test(fields[1])||!/^(?:-|K?Q?k?q?)$/.test(fields[2])||!/^(?:-|[a-h][36])$/.test(fields[3])||!/^\d{1,6}$/.test(fields[4])||!/^[1-9]\d{0,5}$/.test(fields[5]))throw Error('FEN 형식이 올바르지 않아.');
 const rows=fields[0].split('/'),board={};
 if(rows.length!==8)throw Error('FEN은 8개 행이어야 해.');
 for(let r=0;r<8;r++){let c=0;for(const p of rows[r]){
  if(/^[1-8]$/.test(p))c+=Number(p);
  else{if(!/^[prnbqkPRNBQK]$/.test(p)||c>=8)throw Error('잘못된 기물 배치');board['abcdefgh'[c++]+(8-r)]=p;}
 }if(c!==8)throw Error('각 행은 8칸이어야 해.');}
 return {board,turn:fields[1],fen:fields.join(' ')};
}
export function legalPosition(fen,Chess,validateFen){
 try{
  const p=parseStudioFen(fen),pieces=Object.values(p.board);
  if(pieces.filter(x=>x==='K').length!==1||pieces.filter(x=>x==='k').length!==1)return '킹은 백과 흑에 각각 하나씩 필요해.';
  for(const color of ['w','b']){
   const list=pieces.filter(x=>(x===x.toUpperCase())===(color==='w'));
   if(list.length>16||list.filter(x=>x.toLowerCase()==='p').length>8)return '기물 수가 일반 체스 규칙을 초과했어.';
  }
  if(Object.entries(p.board).some(([sq,x])=>/[18]$/.test(sq)&&x.toLowerCase()==='p'))return '폰이 첫째 또는 마지막 줄에 있어.';
  const [,active,rights,ep]=p.fen.split(' ');
  for(const [right,kingSq,king,rookSq,rook] of [['K','e1','K','h1','R'],['Q','e1','K','a1','R'],['k','e8','k','h8','r'],['q','e8','k','a8','r']]){
   if(rights.includes(right)&&(p.board[kingSq]!==king||p.board[rookSq]!==rook))return '캐슬링 권리와 킹·룩의 위치가 일치하지 않아.';
  }
  if(ep!=='-'){
   const file=ep[0],rank=active==='w'?6:3,pawn=active==='w'?'p':'P';
   if(Number(ep[1])!==rank||p.board[ep]||p.board[file+(active==='w'?5:4)]!==pawn||p.board[file+(active==='w'?7:2)])return '앙파상 권리와 폰의 위치가 일치하지 않아.';
  }
  const result=validateFen(fen);if(!result.ok)return result.error;
  const g=new Chess(fen),opponent=new Chess(fen.replace(/ (w|b) [KQkq-]+ [a-h36-]+ /,(all,c)=>all.replace(' '+c+' ',' '+(c==='w'?'b':'w')+' ').replace(/ [a-h][36] /,' - ')));
  if(opponent.isCheck())return '마지막으로 둔 쪽의 킹이 체크 상태야.';
  return null;
 }catch(e){return e.message;}
}
export const PAGE_THEMES=['dark','light','space','forest'];
export const DEFAULT_PREFS={theme:'dark',coordinates:true,targets:true,autosave:true,flipped:false};
export function normalizePrefs(v={}){
 return {theme:PAGE_THEMES.includes(v.theme)?v.theme:'dark',coordinates:v.coordinates!==false,targets:v.targets!==false,autosave:v.autosave!==false,flipped:v.flipped===true};
}
export const SLOT_COUNT=8;
export function validSlot(x){if(!x||typeof x.title!=='string'||typeof x.fen!=='string')return false;try{parseStudioFen(x.fen);return true;}catch{return false;}}
