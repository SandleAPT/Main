import { Chess } from '../../chess-lib.js';

// Server-authoritative, opt-in chess lobby. The actor is obtained from the
// verified OAuth session by the Worker, never from public request JSON.
export const TTL=45000;
const INVITE_TTL=60000, GAME_TTL=86400000;
const MAX_PLAYERS=64, MAX_GAMES=24, MAX_PLIES=1024;
export const emptyLobby=()=>({players:{},invites:{},games:{}});
const active=(p,now)=>p&&now-p.last<TTL;
const participant=(g,id)=>g.white===id||g.black===id;
const running=(s,id)=>Object.values(s.games).find(g=>g.status==='active'&&participant(g,id));
const fail=(error)=>({ok:false,error});
function clean(s,now){
 for(const [id,g] of Object.entries(s.games))if(now-g.updated>GAME_TTL)delete s.games[id];
 for(const [id,p] of Object.entries(s.players))if(now-p.last>GAME_TTL&&!running(s,id))delete s.players[id];
 for(const [id,i] of Object.entries(s.invites))if(i.expires<=now||!active(s.players[i.from],now)||!active(s.players[i.to],now))delete s.invites[id];
}
function visible(s,actor,now){
 const me=s.players[actor];
 const players=Object.entries(s.players).filter(([,p])=>active(p,now)).map(([id,p])=>({id:p.publicId,name:p.name,busy:!!running(s,id),self:id===actor,expiresAt:p.last+TTL}));
 const invites=Object.values(s.invites).filter(i=>i.from===actor||i.to===actor).map(i=>({id:i.id,incoming:i.to===actor,name:s.players[i.from===actor?i.to:i.from]?.name||'Player',expires:i.expires}));
 const g=running(s,actor)||Object.values(s.games).filter(x=>participant(x,actor)&&!x.dismissed.includes(actor)).sort((a,b)=>b.updated-a.updated)[0];
 return {ok:true,me:me?{id:me.publicId,name:me.name}:null,players,invites,game:g?{id:g.id,white:g.whiteName,black:g.blackName,color:g.white===actor?'w':'b',moves:g.moves.slice(),status:g.status,winner:g.winner,reason:g.reason||'',updated:g.updated}:null};
}
export function onlineAction(s,actor,body,now=Date.now(),uuid=()=>crypto.randomUUID()){
 if(!/^\d{1,24}$/.test(actor)||!body||typeof body.action!=='string')return fail('bad_request');
 clean(s,now);
 const action=body.action;
 if(action==='leave'){
  if(s.players[actor])s.players[actor].last=0;
  for(const [id,i] of Object.entries(s.invites))if(i.from===actor||i.to===actor)delete s.invites[id];
  return visible(s,actor,now);
 }
 if(action==='join'){
  if(!s.players[actor]){
   if(Object.keys(s.players).length>=MAX_PLAYERS){
    const stale=Object.entries(s.players).filter(([id,p])=>!active(p,now)&&!running(s,id)).sort((a,b)=>a[1].last-b[1].last)[0];
    if(!stale)return fail('lobby_full');delete s.players[stale[0]];
   }
   const publicId=uuid();
   s.players[actor]={publicId,name:'Player-'+publicId.replace(/-/g,'').slice(0,8).toUpperCase(),last:now};
  }
 }
 const me=s.players[actor];
 if(!me)return fail('join_required');
 me.last=now;
 if(action==='join'||action==='poll')return visible(s,actor,now);
 if(action==='invite'){
  const target=Object.keys(s.players).find(id=>s.players[id].publicId===body.playerId);
  if(!target||target===actor||!active(s.players[target],now))return fail('player_unavailable');
  if(running(s,actor)||running(s,target))return fail('player_busy');
  const prior=Object.values(s.invites).find(i=>i.from===actor||i.to===actor);
  if(prior)return fail('invitation_pending');
  if(Object.values(s.invites).some(i=>i.from===target||i.to===target))return fail('invitation_pending');
  const id=uuid();s.invites[id]={id,from:actor,to:target,expires:now+INVITE_TTL};
  return visible(s,actor,now);
 }
 if(action==='accept'||action==='decline'||action==='cancel'){
  const i=s.invites[body.inviteId];
  if(!i||i.expires<=now||(action==='cancel'?i.from!==actor:i.to!==actor))return fail('invitation_unavailable');
  if(action!=='accept'){delete s.invites[i.id];return visible(s,actor,now);}
  if(!active(s.players[i.from],now)||running(s,i.from)||running(s,i.to))return fail('player_unavailable');
  const finished=Object.values(s.games).filter(g=>g.status!=='active').sort((a,b)=>a.updated-b.updated);
  while(Object.keys(s.games).length>=MAX_GAMES&&finished.length)delete s.games[finished.shift().id];
  if(Object.keys(s.games).length>=MAX_GAMES)return fail('lobby_full');
  const id=uuid();
  s.games[id]={id,white:i.from,black:i.to,whiteName:s.players[i.from].name,blackName:s.players[i.to].name,moves:[],status:'active',winner:null,reason:'',dismissed:[],updated:now};
  for(const [key,v] of Object.entries(s.invites))if([i.from,i.to].includes(v.from)||[i.from,i.to].includes(v.to))delete s.invites[key];
  return visible(s,actor,now);
 }
 const g=s.games[body.gameId];
 if(!g||!participant(g,actor))return fail('game_unavailable');
 if(action==='dismiss'){
  if(g.status==='active')return fail('game_active');
  if(!g.dismissed.includes(actor))g.dismissed.push(actor);
  return visible(s,actor,now);
 }
 if(g.status!=='active')return fail('game_finished');
 if(action==='resign'){
  g.status='resigned';g.winner=g.white===actor?'b':'w';g.reason='resign';g.updated=now;
  return visible(s,actor,now);
 }
 if(action!=='move')return fail('bad_request');
 if(body.ply!==g.moves.length)return fail('stale_position');
 const chess=new Chess();
 for(const u of g.moves)chess.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
 const color=g.white===actor?'w':'b';
 if(chess.turn()!==color)return fail('not_your_turn');
 const u=body.uci;
 if(typeof u!=='string'||!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u))return fail('illegal_move');
 try{
  const m=chess.move({from:u.slice(0,2),to:u.slice(2,4),promotion:u[4]});
  if(!m||m.from+m.to+(m.promotion||'')!==u)return fail('illegal_move');
 }catch{return fail('illegal_move');}
 g.moves.push(u);g.updated=now;
 if(chess.isCheckmate()){g.status='checkmate';g.winner=color;g.reason='checkmate';}
 else if(chess.isDraw()||g.moves.length>=MAX_PLIES){g.status='draw';g.reason=chess.isDraw()?'draw':'move_limit';}
 return visible(s,actor,now);
}

// SQLite-backed Durable Object: transactions serialize simultaneous moves.
export class ChessLobby {
 constructor(state){this.state=state;}
 async fetch(request){
  if(request.method!=='POST')return new Response('Method not allowed',{status:405});
  try{
   const {actor,body}=await request.json();
   const result=await this.state.storage.transaction(async txn=>{
    const state=await txn.get('lobby')||emptyLobby();
    const result=onlineAction(state,actor,body);
    await txn.put('lobby',state);
    return result;
   });
   return new Response(JSON.stringify(result),{headers:{'Content-Type':'application/json'}});
  }catch{return new Response(JSON.stringify({ok:false,error:'server_error'}),{status:500,headers:{'Content-Type':'application/json'}});}
 }
}
