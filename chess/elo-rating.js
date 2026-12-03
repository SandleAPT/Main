// JIHO CHESS LAB Coach Elo estimate. Not a FIDE/Chess.com official rating.
// Each authenticated local game profile has a separate estimate starting at 1250.
import { member } from './account.js?v=account-full-language-20261203-6';
const PREFIX='jiho-chess-coach-elo-v1:';
export const INITIAL_ELO=1250;
export const GRANDMASTER_ELO=3000;
const clamp=n=>Math.max(100,Math.min(3500,Math.round(n)));
const identifier=()=>member()?.id||null;
const fresh=()=>({elo:INITIAL_ELO,games:0,lastMatch:null,recentIds:[]});
export function getEloRecord(){
 const id=identifier();if(!id)return fresh();
 try{
  const state=JSON.parse(localStorage.getItem(PREFIX+id)||'null');
  if(!state||!Number.isFinite(state.elo)||!Number.isInteger(state.games))return fresh();
  return {elo:clamp(state.elo),games:Math.max(0,state.games),lastMatch:state.lastMatch||null,recentIds:Array.isArray(state.recentIds)?state.recentIds.slice(-200):[]};
 }catch{return fresh();}
}
export function getPlayerElo(){return getEloRecord().elo;}
export function getAssessmentOpponentElo(){
 // The engine's selectable upper bound is 2950, even when the player's
 // estimated Elo is higher. Display the cap rather than misrepresent it.
 return Math.max(250,Math.min(2950,getPlayerElo()));
}
export function recordEloAssessment({gameId,elo,player,result}){
 const id=identifier();if(!id||!/^battle-[0-9a-f]{32}$/.test(gameId||''))return null;
 if(!['w','b'].includes(player)||!['w','b','draw'].includes(result))return null;
 const state=getEloRecord();
 if(state.recentIds.includes(gameId))return null;
 const before=state.elo;
 // Standard Elo expected score against a bounded, explicitly targeted opponent.
 // A larger provisional K-factor lets initial assessment games adjust faster.
 const opponent=Math.max(250,Math.min(2950,Math.round(Number(elo)||INITIAL_ELO)));
 const expected=1/(1+Math.pow(10,(opponent-before)/400));
 const actual=result===player?1:result==='draw'?0.5:0;
 const K=Math.max(32,Math.round(160/Math.sqrt(1+state.games/5)));
 // Losses are deliberately gentle in JIHO CHESS LAB: at most 16 Elo.
 // Wins and draws use the existing provisional Elo formula.
 const rawChange=K*(actual-expected);
 const delta=actual===0?-Math.max(5,Math.min(16,Math.round(-rawChange))):Math.round(rawChange);
 const updated=clamp(before+delta);
 state.elo=updated;
 state.games++;
 state.lastMatch={before,after:updated,opponent,actual,date:new Date().toISOString(),mode:'coach'};
 state.recentIds.push(gameId);state.recentIds=state.recentIds.slice(-200);
 try{localStorage.setItem(PREFIX+id,JSON.stringify(state));}
 catch{return null;}
 window.dispatchEvent(new CustomEvent('jiho-coach-elo-updated',{detail:{...state.lastMatch,games:state.games}}));
 return {...state.lastMatch,games:state.games};
}

/**
 * Losing a regular Stockfish game (including resigning) costs a small fixed
 * amount. Coach games must use recordEloAssessment instead, never both.
 * Practice fallback games are excluded by the battle controller.
 */
export function recordRegularBotDefeat({gameId,elo,player,result}){
 const id=identifier();
 if(!id||!/^battle-[0-9a-f]{32}$/.test(gameId||''))return null;
 if(!['w','b'].includes(player)||result===player||result==='draw'||!['w','b'].includes(result))return null;
 const state=getEloRecord();
 if(state.recentIds.includes(gameId))return null;
 const before=state.elo,penalty=8;
 const after=clamp(before-penalty);
 state.elo=after;
 state.lastMatch={before,after,opponent:Math.max(250,Math.min(2950,Number(elo)||1250)),actual:0,date:new Date().toISOString(),mode:'regular'};
 state.recentIds.push(gameId);state.recentIds=state.recentIds.slice(-200);
 try{localStorage.setItem(PREFIX+id,JSON.stringify(state));}catch{return null;}
 window.dispatchEvent(new CustomEvent('jiho-coach-elo-updated',{detail:{...state.lastMatch,games:state.games}}));
 return {...state.lastMatch,games:state.games};
}
