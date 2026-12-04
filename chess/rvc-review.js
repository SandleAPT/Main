// RVC bottom-sheet replay: non-interactive immutable game snapshots, no move is
// applied to the live board. Browser-local progress is controlled by the caller.
export function initRvcSheet({Chess,getSnapshot,getReport,getBest,beginReview,completeReview,onNeedAnalysis}){
 const style=document.createElement('style');
 style.textContent=`
.rvc-replay-shade[hidden]{display:none!important}
.rvc-replay-shade{position:fixed;inset:0;z-index:100030;background:#030b18cc;display:flex;align-items:flex-end;justify-content:center}
.rvc-replay-panel{width:min(100%,880px);max-height:96dvh;overflow-y:auto;background:linear-gradient(155deg,#163247,#101d31);color:#f2fff7;border:2px solid #77c6ba;border-bottom:0;border-radius:24px 24px 0 0;padding:16px 16px max(18px,env(safe-area-inset-bottom));box-shadow:0 -20px 55px #000b;animation:rvc-rise .36s ease-out}
@keyframes rvc-rise{from{transform:translateY(105%)}to{transform:translateY(0)}}
.rvc-replay-header{display:flex;align-items:center;justify-content:space-between;gap:8px}.rvc-replay-header h2{font-size:20px;margin:0}.rvc-replay-close{border:1px solid #7998a3;background:#37516b;border-radius:50%;width:41px;height:41px;color:#fff;font-size:26px;cursor:pointer}
.rvc-replay-help{font-size:12px;line-height:1.55;color:#b5d6d9;margin:6px 0 12px}
.rvc-replay-stage{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(125px,.9fr);gap:12px;align-items:start}
.rvc-replay-board{width:100%;aspect-ratio:1;display:grid;grid-template-columns:repeat(8,1fr);border:3px solid #bfd5d1;border-radius:8px;overflow:hidden}
.rvc-replay-cell{aspect-ratio:1;min-width:0;position:relative;display:grid;place-items:center;font:clamp(17px,5vw,43px)/1 'Segoe UI Symbol','DejaVu Sans',serif}
.rvc-replay-cell.light{background:#eee3c9}.rvc-replay-cell.dark{background:#85a394}
.rvc-replay-cell.from{box-shadow:inset 0 0 0 99px #ffe6696b}.rvc-replay-cell.to{box-shadow:inset 0 0 0 99px #66ffd17a}
.rvc-replay-piece.white{color:#fffefa;text-shadow:0 1px 3px #142437,1px 0 #293649,-1px 0 #293649}
.rvc-replay-piece.black{color:#15202b;text-shadow:0 1px 1px #fff8}
.rvc-replay-eval{position:absolute;right:1px;top:1px;font:900 clamp(10px,2.3vw,16px)/1 system-ui;color:#075c58;text-shadow:0 1px #fff;z-index:2}
.rvc-replay-eval.blunder,.rvc-replay-eval.collapse{color:#e82134}.rvc-replay-eval.mistake{color:#e76910}.rvc-replay-eval.great{color:#2586eb}.rvc-replay-eval.mate{color:#d58c00}
.rvc-replay-eval.collapse{font-size:clamp(21px,4vw,50px)}
.rvc-replay-robot{background:#1a3549;border:1px solid #658c98;border-radius:13px;padding:10px 8px;min-height:155px;display:flex;flex-direction:column;align-items:center;gap:7px}
.rvc-replay-face{font-size:42px}.rvc-replay-speech{background:#e6faef;color:#173b33;border-radius:13px;padding:11px 10px;width:100%;font-size:12px;line-height:1.65;overflow-wrap:anywhere;white-space:pre-line}
.rvc-replay-status{font-size:13px;color:#d5e8ea;text-align:center;padding:9px 2px;min-height:30px}
.rvc-replay-actions{display:flex;gap:7px;flex-wrap:wrap;justify-content:center}.rvc-replay-actions button{border:1px solid #8fd1ba;background:#245641;border-radius:10px;padding:11px;color:#f3fff8;font-size:13px;font-weight:800;cursor:pointer}.rvc-replay-actions button:disabled{opacity:.4;cursor:default}
@media(max-width:430px){.rvc-replay-panel{padding:13px 8px max(14px,env(safe-area-inset-bottom))}.rvc-replay-stage{gap:7px;grid-template-columns:minmax(0,1.3fr) minmax(115px,.8fr)}.rvc-replay-face{font-size:31px}.rvc-replay-speech{font-size:11px;padding:7px}}
@media(prefers-reduced-motion:reduce){.rvc-replay-panel{animation:none}}
`;
 document.head.append(style);
 const overlay=document.createElement('div');overlay.id='rvcReplayOverlay';overlay.className='rvc-replay-shade';overlay.hidden=true;
 overlay.innerHTML=`<section class="rvc-replay-panel" role="dialog" aria-modal="true" aria-labelledby="rvcReplayTitle">
 <div class="rvc-replay-header"><h2 id="rvcReplayTitle">✨ RVC · ReView Chess!</h2><button id="rvcReplayClose" type="button" class="rvc-replay-close" aria-label="복습 화면 닫기">×</button></div>
 <p id="rvcReplayHelp" class="rvc-replay-help">대국 마지막 장면이야. RVC를 누르면 처음부터 복습할 수 있어.</p>
 <div class="rvc-replay-stage"><div id="rvcReplayBoard" class="rvc-replay-board" aria-label="RVC 체스 복습판"></div>
 <aside class="rvc-replay-robot"><span class="rvc-replay-face" aria-hidden="true">🤖</span><div id="rvcReplaySpeech" class="rvc-replay-speech" role="status" aria-live="polite">좋아! 수를 넘기면서 최선의 수와 실수의 이유를 알아보자!</div></aside></div>
 <p id="rvcReplayStatus" class="rvc-replay-status" role="status" aria-live="polite"></p>
 <div class="rvc-replay-actions">
 <button id="rvcReplayStart" type="button">🔍 RVC 복습 시작</button>
 <button id="rvcReplayPrev" type="button" hidden>◀ 이전</button>
 <button id="rvcReplayNext" type="button" hidden>다음 ▶</button>
 <button id="rvcReplayHighlights" type="button" hidden>✨ 하이라이트만 보기: OFF</button>
 <button id="rvcReplayFinish" type="button" hidden>🎁 복습 완료</button>
 </div></section>`;
 document.body.append(overlay);
 const find=id=>overlay.querySelector('#'+id),nodes={board:find('rvcReplayBoard'),help:find('rvcReplayHelp'),speech:find('rvcReplaySpeech'),status:find('rvcReplayStatus'),start:find('rvcReplayStart'),prev:find('rvcReplayPrev'),next:find('rvcReplayNext'),highlights:find('rvcReplayHighlights'),finish:find('rvcReplayFinish')};
 const pieceGlyph={wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟︎'};
 let state=null, saved=null, previousFocus=null;
 const blocked=new Map();
 const release=()=>{for(const [el,value] of blocked)el.inert=value;blocked.clear();};
 const focusables=()=>Array.from(overlay.querySelectorAll('button, a[href], input, select, textarea, [tabindex]')).filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length);
 const identity=(snap,meta)=>JSON.stringify([meta?.accountId??null,meta?.gameId??null,snap.fens]);
 const open=meta=>{
  const snap=getSnapshot();if(!snap?.moves?.length)return false;
  const id=identity(snap,meta);
  if(!overlay.hidden&&state?.id===id)return true;
  if(!overlay.hidden)close();
  state=saved?.id===id?{...saved,...snap,meta:meta||{}}:{...snap,id,meta:meta||{},position:snap.moves.length,started:false,highlights:false,reachedEnd:false,finished:false,notice:''};
  previousFocus=document.activeElement;
  overlay.hidden=false;
  for(const el of document.body.children)if(el!==overlay&&!['SCRIPT','STYLE'].includes(el.tagName)){blocked.set(el,el.inert);el.inert=true;}
  render();find('rvcReplayClose').focus();return true;
 };
 const close=()=>{if(overlay.hidden)return;if(state?.started)saved={...state};overlay.hidden=true;state=null;release();if(previousFocus?.isConnected)previousFocus.focus();previousFocus=null;};
 const reset=()=>{close();saved=null;};
 const report=i=>getReport(i);
 const important=i=>{
  const move=state.moves[i],r=report(i);
  // Until Stockfish finishes, keep unknown moves visible instead of skipping
  // a blunder that has not yet received its engine grade.
  return ['pending','blunder','mistake','inaccuracy','brilliant','chain','collapse','mate','great'].includes(r.category)||move.san.includes('#')||move.san.includes('+');
 };
 const bubble=()=>{
  if(!state?.started)return '🤖 대국이 끝났어! 아래 RVC 버튼을 누르면 내가 최선의 수와 실수를 말풍선으로 설명할게!';
  if(state.position===0)return '🤖 처음 포지션이야. 다음을 누르면 첫 수부터 복습해 볼까?';
  const i=state.position-1,m=state.moves[i],r=report(i);
  const best=getBest(i);
  const bestText=best?.san?'\n⭐ Stockfish 추천: '+best.san:best?.pending?'\n🔍 Stockfish 최선 수 분석 중…':'\n⭐ 최선 수를 아직 확인할 수 없어.';
  const loss=Number.isFinite(r.loss)?'\n평가 손실: '+(r.loss/100).toFixed(2)+'폰':'';
  if(r.category==='blunder'||r.category==='collapse'||r.category==='mistake')
    return '🤖 '+(m.color==='b'||(!m.color&&i%2)?'흑':'백')+' · '+m.san+' · '+r.title+'! '+r.description+loss+bestText;
  return '🤖 '+m.san+' · '+r.symbol+' '+r.title+'! '+r.description+loss+bestText;
 };
 const render=()=>{
  if(!state||overlay.hidden)return;
  const {moves,fens,position,started}=state;
  const last=position?moves[position-1]:null;
  const board=new Chess(fens[position]);
  const fragment=document.createDocumentFragment();
  for(let row=0;row<8;row++)for(let col=0;col<8;col++){
   const sq='abcdefgh'[state.flipped?7-col:col]+(state.flipped?row+1:8-row),piece=board.get(sq);
   const square=document.createElement('div');square.className='rvc-replay-cell '+((row+col)%2?'dark':'light');
   if(started&&last?.from===sq)square.classList.add('from');
   if(started&&last?.to===sq)square.classList.add('to');
   if(piece){const glyph=document.createElement('span');glyph.className='rvc-replay-piece '+(piece.color==='w'?'white':'black');glyph.textContent=pieceGlyph[piece.color+piece.type];square.append(glyph);}
   if(started&&last?.to===sq){
    const r=report(position-1);if(r?.category&&r.category!=='pending'){
     const badge=document.createElement('span');badge.className='rvc-replay-eval '+r.category;badge.textContent=r.symbol;square.append(badge);
    }
   }
   fragment.append(square);
  }
  nodes.board.replaceChildren(fragment);
  nodes.help.textContent=started?'RVC ReView Chess! · '+position+'/'+moves.length+'수 · '+(last?.san||'시작 위치')
    :state.meta.event&&state.meta.official&&!state.meta.resigned&&state.meta.result===state.meta.player&&['green-drot','angry-piga','pigarina','red-rover'].includes(state.meta.botId)
      ?'❄️ 이벤트 승리! 마지막 체스판이야. RVC로 끝까지 복습한 뒤 🎁 복습 완료를 누르면 이번 대국의 재료가 ×2!'
      :'대국 종료! 마지막 수의 체스판을 보고 있어. RVC 복습 시작을 눌러 줘.';
  nodes.speech.textContent=bubble();
  nodes.status.textContent=state.notice||(started?'◀ 이전 · 다음 ▶ 으로 복습해. 하이라이트를 켜면 중요한 수만 이동해.':'🤖 대국 마지막 장면을 확인해 봐!');
  const eligibleBonus=state.meta.event&&state.meta.official&&!state.meta.resigned&&state.meta.result===state.meta.player&&['green-drot','angry-piga','pigarina','red-rover'].includes(state.meta.botId);
  nodes.start.hidden=started;nodes.prev.hidden=!started;nodes.next.hidden=!started;nodes.highlights.hidden=!started;nodes.finish.hidden=!started||!eligibleBonus;
  nodes.prev.disabled=!started||position===0;nodes.next.disabled=!started||position>=moves.length;
  nodes.highlights.textContent='✨ 하이라이트만 보기: '+(state.highlights?'ON':'OFF');
  nodes.finish.disabled=!state.reachedEnd||state.finished;
  nodes.finish.textContent=state.finished?'✅ 복습 보상 확인 완료':'🎁 복습 완료';
 };
 const step=direction=>{
  if(!state?.started)return;
  const {moves}=state;let next=state.position+direction;
  if(state.highlights){
   while(next>0&&next<moves.length&&!important(next-1))next+=direction;
  }
  state.position=Math.max(0,Math.min(moves.length,next));
  if(state.position===moves.length)state.reachedEnd=true;
  state.notice='';
  render();
 };
 nodes.start.onclick=()=>{
  if(!state||state.started)return;
  const access=beginReview?.(state.meta);
  if(access&&!access.ok){state.notice='🔒 '+access.message;render();return;}
  state.started=true;state.position=0;state.notice='🤖 첫 수부터 차근차근 복습해 보자!';
  onNeedAnalysis?.();render();(nodes.next.disabled?find('rvcReplayClose'):nodes.next).focus();
 };
 nodes.prev.onclick=()=>step(-1);nodes.next.onclick=()=>step(1);
 nodes.highlights.onclick=()=>{if(!state)return;state.highlights=!state.highlights;render();};
 nodes.finish.onclick=()=>{
  if(!state?.started||!state.reachedEnd||state.finished)return;
  const bonus=completeReview?.(state.meta);
  state.finished=!!bonus?.ok||bonus?.already===true;
  state.notice=bonus?.message||'복습 완료!';
  render();
 };
 find('rvcReplayClose').onclick=close;
 overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
 overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();return;}if(e.key==='Tab'){const items=focusables(),first=items[0],last=items[items.length-1];if(!first){e.preventDefault();return;}if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
 document.addEventListener('focusin',e=>{if(!overlay.hidden&&!overlay.contains(e.target))find('rvcReplayClose').focus();});
 return {open,close,reset,isOpen:()=>!overlay.hidden,refresh:render};
}
