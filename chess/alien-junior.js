import {newGame,moves,apply,side,square,uci,pass,eventState} from './alien-rules.js?v=20261205-1';
const $=id=>document.getElementById(id);
const glyph={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟︎'};
const translations={
ko:['2027년 한정 · 지금은 미리보기','2027년 한정 이벤트','이 이벤트는 종료됐어.','백 차례 · 네 차례!','에일리언 주니어 생각 중…','승리! 상대 킹을 잡았어.','패배 · 에일리언이 킹을 잡았어.','둘 수 있는 수가 없어. 차례를 넘겨 줘.','봇 계산 오류 · 새 대국으로 다시 시작해 줘.','?! 부정확한 수','⭐ 최선수 (부정확한 후보 없음)','평가 손실','새 대국','차례 넘기기'],
en:['2027 limited · Preview now','2027 limited event','This event has ended.','White to move · Your turn!','Alien Junior is thinking…','Victory! You captured the king.','Defeat · Alien captured your king.','No move available. Pass your turn.','Bot calculation failed. Start a new game.','?! Inaccuracy','⭐ Best move (no inaccurate candidate)','Evaluation loss','New game','Pass turn'],
es:['Limitado a 2027 · Vista previa','Evento limitado 2027','El evento terminó.','Blancas · ¡Tu turno!','Alien Junior está pensando…','¡Victoria! Capturaste el rey.','Derrota · Alien capturó tu rey.','No hay jugadas. Pasa el turno.','Error del bot. Inicia una nueva partida.','?! Imprecisión','⭐ Mejor jugada (sin imprecisión)','Pérdida de evaluación','Nueva partida','Pasar turno'],
ja:['2027年限定・先行体験','2027年限定イベント','イベントは終了しました。','白の手番・あなたの番！','エイリアンジュニア思考中…','勝利！相手のキングを取りました。','敗北・キングを取られました。','指せる手がありません。パスしてください。','ボット計算エラー・新しい対局を始めてください。','?! 不正確な手','⭐ 最善手（不正確な候補なし）','評価損失','新しい対局','パス'],
de:['Limitiert 2027 · Vorschau','Event 2027','Das Event ist beendet.','Weiß am Zug · Du bist dran!','Alien Junior denkt nach…','Sieg! Du hast den König gefangen.','Niederlage · Alien hat deinen König gefangen.','Kein Zug möglich. Passe.','Bot-Fehler. Starte eine neue Partie.','?! Ungenauigkeit','⭐ Bester Zug (keine ungenaue Option)','Bewertungsverlust','Neue Partie','Passen']
};
let lang='ko';try{const saved=JSON.parse(localStorage.getItem('jiho-chess-local-accounts-v1')||'{}');const p=localStorage.getItem('jiho-chess-language-v1:'+saved.current);if(translations[p])lang=p;}catch{}
const w=translations[lang];document.documentElement.lang=lang;
const descriptions={
en:['Alien Junior always plays Black. It prefers unusual moves but avoids deliberate major errors.','Special rules: check and checkmate do not end the game. Kings may enter attacked squares. Capture the opposing king to win. This is a chess variant.','White · Player','Black · Alien Junior','Move list & variant evaluation','The variant uses its own three-ply search. It prefers moves with a loss of 60–119 units; if unavailable, it plays a best move. Not a Stockfish rating. Deeper analysis may differ. Standard Elo and rewards are unchanged.'],
es:['Alien Junior siempre juega con negras. Prefiere jugadas inusuales sin errores graves deliberados.','Reglas especiales: el jaque y el mate no terminan la partida. Los reyes pueden entrar en casillas atacadas. Captura al rey rival para ganar.','Blancas · Jugador','Negras · Alien Junior','Jugadas y evaluación de variante','Búsqueda de tres medias jugadas. Prefiere pérdidas de 60–119 unidades y, si no hay opción, elige la mejor. No es una evaluación Stockfish. Elo y recompensas normales no cambian.'],
ja:['エイリアンジュニアは必ず黒を持ちます。珍しい手を好みますが、大きなミスは意図的に選びません。','特殊ルール：チェックやチェックメイトでは終わらず、キングは攻撃されたマスにも移動できます。相手のキングを取ると勝利です。','白・プレイヤー','黒・エイリアンジュニア','棋譜と変則ルール評価','専用の3半手探索で損失60〜119の手を優先し、なければ最善手を選びます。Stockfishの評価ではなく、通常Eloや報酬は変わりません。'],
de:['Alien Junior spielt immer Schwarz. Er bevorzugt ungewöhnliche Züge, vermeidet aber absichtliche grobe Fehler.','Sonderregeln: Schach und Matt beenden die Partie nicht. Könige dürfen bedrohte Felder betreten. Fange den gegnerischen König, um zu gewinnen.','Weiß · Spieler','Schwarz · Alien Junior','Zugliste und Variantenbewertung','Eigene Suche über drei Halbzüge. Bevorzugt Verluste von 60–119 Einheiten, sonst einen besten Zug. Keine Stockfish-Bewertung. Standard-Elo und Belohnungen bleiben unverändert.']
};
if(descriptions[lang]){const d=descriptions[lang];for(const [i,key] of ['description','rules','white','black','reportTitle','reportNote'].entries())$(key).textContent=d[i];}
$('reset').textContent=w[12];$('pass').textContent=w[13];
const season=eventState();$('season').textContent=w[season==='active'?1:season==='preview'?0:2];
let game=newGame(),selected=-1,choices=[],history=[],last=null,job=0,worker=null,failed=false;
function stopWorker(){if(worker)worker.terminate();worker=null;job++;}
function render(){
 const board=$('board'),valid=game.turn==='w'&&!game.winner&&!failed?moves(game):[];
 const targets=valid.filter(m=>m.from===selected);
 board.replaceChildren();
 for(let i=0;i<64;i++){
  const p=game.board[i],r=i>>3,c=i%8,b=document.createElement('button');b.type='button';
  b.className='square '+((r+c)%2?'dark':'light')+(p==='.'?'':side(p)==='w'?' white':' black')+(last&&(last.from===i||last.to===i)?' last':'')+(selected===i?' selected':'')+(targets.some(m=>m.to===i)?' target'+(p==='.'?'':' capture'):'');
  b.textContent=glyph[p]||'';b.setAttribute('aria-label',square(i)+(p==='.'?'':' '+p));b.setAttribute('aria-disabled',String(game.turn!=='w'||!!game.winner||failed));
  if(c===0||r===7){const label=document.createElement('span');label.className='coord';label.textContent=(c===0?8-r:'')+(r===7?'abcdefgh'[c]:'');b.append(label);}
  b.onclick=()=>{
   if(game.turn!=='w'||game.winner||failed||choices.length)return;
   const opts=targets.filter(m=>m.to===i);
   if(opts.length>1){choices=opts;renderPromotion();return;}
   if(opts.length===1){make(opts[0]);return;}
   selected=side(p)==='w'?(selected===i?-1:i):-1;render();
  };board.append(b);
 }
 $('status').textContent=failed?w[8]:game.winner?w[game.winner==='w'?5:6]:game.turn==='b'?w[4]:valid.length?w[3]:w[7];
 $('pass').hidden=game.turn!=='w'||!!game.winner||!!valid.length||failed;
 $('notation').textContent=history.map((h,i)=>(i%2===0?Math.floor(i/2)+1+'. ':'')+h+(i%2?'\n':' ')).join('');
}
function renderPromotion(){
 const p=$('promotion');p.replaceChildren();p.hidden=!choices.length;
 for(const m of choices){const b=document.createElement('button');b.type='button';b.textContent=glyph[m.promotion.toUpperCase()];b.onclick=()=>make(m);p.append(b);}
}
function make(m,grade){
 last=m;game=apply(game,m);history.push(uci(m)+(grade?grade.grade==='inaccuracy'?' ?!':' ★':''));selected=-1;choices=[];renderPromotion();
 if(grade)$('evaluation').textContent=w[grade.grade==='inaccuracy'?9:10]+' · '+w[11]+': '+grade.loss;
 render();if(game.turn==='b'&&!game.winner)think();
}
function think(){
 stopWorker();const id=job;
 try{worker=new Worker('./alien-worker.js?v=20261205-1',{type:'module'});
 worker.onmessage=e=>{if(e.data.id!==id||job!==id)return;stopWorker();if(e.data.error){failed=true;render();return;}
 const r=e.data.result;if(r){make(r.move,r);}else{const next=pass(game);if(next){game=next;history.push('--');render();}else{failed=true;render();}}
 };
 worker.onerror=()=>{if(job!==id)return;stopWorker();failed=true;render();};
 worker.postMessage({id,state:game});
 }catch{failed=true;render();}
}
$('reset').onclick=()=>{stopWorker();game=newGame();selected=-1;choices=[];history=[];last=null;failed=false;$('evaluation').textContent='';renderPromotion();render();};
$('pass').onclick=()=>{const next=pass(game);if(next){game=next;history.push('--');render();think();}};
window.addEventListener('pagehide',stopWorker);
if(season==='closed'){$('match').hidden=true;$('report').hidden=true;}else render();
