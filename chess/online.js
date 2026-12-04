import { Chess } from './chess-lib.js';
import { API_BASE } from './github-auth-config.js';
const $=id=>document.getElementById(id);
const glyph={wp:'♙',wn:'♘',wb:'♗',wr:'♖',wq:'♕',wk:'♔',bp:'♟︎',bn:'♞',bb:'♝',br:'♜',bq:'♛',bk:'♚'};
const errors={unauthorized:'GitHub 로그인 후 이용해 줘.',invalid_session:'로그인 세션이 만료됐어.',expired_session:'다시 로그인해 줘.',online_not_configured:'온라인 서버가 아직 준비되지 않았어.',server_error:'서버 오류가 발생했어.',player_unavailable:'상대가 접속 중이 아니야.',player_busy:'이미 대국 중인 플레이어야.',invitation_pending:'처리되지 않은 대국 신청이 있어.',invitation_unavailable:'신청이 만료되었거나 취소됐어.',not_your_turn:'상대방 차례야.',illegal_move:'둘 수 없는 수야.',stale_position:'판이 바뀌었어. 새 위치를 확인해 줘.',game_finished:'이미 끝난 대국이야.',game_unavailable:'대국에 참여할 수 없어.',game_active:'먼저 대국을 종료해 줘.',join_required:'다시 입장해 줘.',lobby_full:'대국실이 가득 찼어.'};
let joined=false,busy=false,state=null,selected=null,promotion=[],timer=null,oldPosition='';
const token=()=>{try{return sessionStorage.getItem('jiho-chess-github-session')||'';}catch{return '';}};
const configured=/^https:\/\/[^/]+$/.test(API_BASE);
const message=t=>{$('message').textContent=t||'';};
async function send(action,extra={}){
 if(busy)return false;
 busy=true;$('join').disabled=true;
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000);
 try{
  const r=await fetch(API_BASE+'/online/lobby',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token()},body:JSON.stringify({action,...extra}),cache:'no-store',signal:controller.signal});
  if(r.status===404||r.status===503)throw Error('online_not_configured');
  const data=await r.json();
  if(!r.ok||!data.ok)throw Error(data.error||'server_error');
  if(action==='join')joined=true;
  if(action==='leave')joined=false;
  state=data;message('');$('connection').textContent=joined?'🟢 온라인 서버 연결됨':'온라인 대국실 입장 가능';
  render();return true;
 }catch(e){
  const key=e.message;
  message(errors[key]||'온라인 연결이 끊겼어. 다시 연결해 줘.');
  if(['unauthorized','invalid_session','expired_session','online_not_configured','join_required'].includes(key)){
   joined=false;state=null;render();
  }
  $('connection').textContent='⚠️ 연결 확인 필요';
  return false;
 }finally{
  clearTimeout(timeout);busy=false;
  $('join').disabled=!configured||!token()||joined;
  if(!joined){$('lobby').hidden=true;$('game').hidden=true;}
  schedule();
 }
}
function schedule(){
 clearTimeout(timer);
 if(joined&&!document.hidden)timer=setTimeout(()=>send('poll'),state?.game?.status==='active'?2500:7000);
}
function button(label,onclick){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=onclick;return b;
}
function row(name,buttons){
 const div=document.createElement('div');div.className='row';
 const span=document.createElement('span');span.className='playerName';span.textContent=name;div.append(span);
 const a=document.createElement('div');a.className='actions';for(const b of buttons)a.append(b);div.append(a);return div;
}
function replay(g){
 const chess=new Chess();for(const u of g.moves)chess.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});return chess;
}
function move(g,u){
 selected=null;promotion=[];
 $('promotion').hidden=true;
 void send('move',{gameId:g.id,ply:g.moves.length,uci:u});
}
function drawBoard(g){
 const chess=replay(g);
 const key=g.id+':'+g.moves.length+':'+g.status;
 if(key!==oldPosition){oldPosition=key;selected=null;promotion=[];}
 const canMove=g.status==='active'&&chess.turn()===g.color;
 const legal=canMove?chess.moves({verbose:true}):[];
 const targets=legal.filter(m=>m.from===selected);
 const focused=document.activeElement?.dataset?.square;
 const board=$('board');board.replaceChildren();
 const files='abcdefgh';
 for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const rank=g.color==='b'?r+1:8-r,file=files[g.color==='b'?7-c:c],sq=file+rank,p=chess.get(sq);
  const b=document.createElement('button');b.type='button';b.dataset.square=sq;b.className='square '+((r+c)%2?'dark':'light')+(p?(p.color==='w'?' white':' black'):'')+(selected===sq?' selected':'')+(targets.some(m=>m.to===sq)?' target':'');
  b.textContent=p?glyph[p.color+p.type]:'';
  b.setAttribute('aria-label',sq+(p?' '+p.color+' '+p.type:''));b.setAttribute('aria-disabled',String(!canMove));
  if(c===0||r===7){const coord=document.createElement('span');coord.className='coord';coord.textContent=(c===0?rank:'')+(r===7?file:'');b.append(coord);}
  b.onclick=()=>{
   if(busy||!canMove||promotion.length)return;
   const choices=targets.filter(m=>m.to===sq);
   if(choices.length===1){const m=choices[0];move(g,m.from+m.to+(m.promotion||''));return;}
   if(choices.length>1){promotion=choices;renderPromotion(g);return;}
   selected=p?.color===g.color?(selected===sq?null:sq):null;drawBoard(g);
  };
  board.append(b);
 }
 if(focused)board.querySelector('[data-square="'+focused+'"]')?.focus({preventScroll:true});
 const result=g.status==='active'?(canMove?'내 차례':'상대 차례')+(chess.isCheck()?' · 체크!':''):g.status==='draw'?'무승부':(g.winner===g.color?'승리!':'패배')+(g.status==='resigned'?' · 기권':' · 체크메이트');
 $('turn').textContent=result;$('notation').textContent=chess.pgn();$('resign').hidden=g.status!=='active';$('dismiss').hidden=g.status==='active';
 renderPromotion(g);
}
function renderPromotion(g){
 const p=$('promotion');p.replaceChildren();p.hidden=!promotion.length;
 for(const m of promotion)p.append(button(({q:'퀸',r:'룩',b:'비숍',n:'나이트'})[m.promotion],()=>move(g,m.from+m.to+m.promotion)));
 if(promotion.length)p.append(button('취소',()=>{promotion=[];renderPromotion(g);}));
}
function render(){
 $('join').hidden=joined;$('leave').hidden=!joined;$('lobby').hidden=!joined;$('game').hidden=!joined||!state?.game;
 if(!joined||!state)return;
 $('me').textContent='내 온라인 별칭: '+state.me.name;
 $('onlineCount').textContent=state.players.length;
 const players=$('players');players.replaceChildren();
 for(const p of state.players){const controls=[];if(!p.self) {const b=button(p.busy?'대국 중':'대국 신청',()=>send('invite',{playerId:p.id}));b.disabled=p.busy||state.game?.status==='active'||state.invites.length>0;controls.push(b);}players.append(row('♟️ '+p.name+(p.self?' (나)':''),controls));}
 if(!state.players.some(p=>!p.self)){const p=document.createElement('p');p.className='muted';p.textContent='아직 다른 접속자가 없어. 친구도 같은 온라인 대국실에 들어와야 해.';players.append(p);}
 const list=$('invites');list.replaceChildren();
 if(!state.invites.length)list.textContent='대기 중인 신청 없음';
 for(const i of state.invites)list.append(row((i.incoming?'받은 신청: ':'보낸 신청: ')+i.name,i.incoming?[button('수락',()=>send('accept',{inviteId:i.id})),button('거절',()=>send('decline',{inviteId:i.id}))]:[button('취소',()=>send('cancel',{inviteId:i.id}))]));
 if(state.game){const g=state.game;$('matchTitle').textContent='백 '+g.white+' · 흑 '+g.black;drawBoard(g);}
}
$('join').onclick=()=>send('join');
$('leave').onclick=()=>send('leave');
$('resign').onclick=()=>{if(state?.game&&confirm('이 대국을 기권할까?'))void send('resign',{gameId:state.game.id});};
$('dismiss').onclick=()=>{if(state?.game)void send('dismiss',{gameId:state.game.id});};
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else if(joined&&!busy)void send('poll');});
if(!configured){$('connection').textContent='⚠️ 온라인 대국 서버 준비 중 · 아직 다른 기기와 연결되지 않아.';}
else if(!token()){$('connection').textContent='🔒 체스랩에서 GitHub 계정으로 로그인한 뒤 다시 들어와 줘.';}
else{$('connection').textContent='온라인 대국실 입장 가능';$('join').disabled=false;}
