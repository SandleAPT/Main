// February 2027 limited bot. Standard chess, not the Alien Junior variant.
export const ALIENS=Object.freeze({id:'aliens',name:'Aliens',icon:'🛸',elite:true});
export function aliensSeason(date=new Date()){
 const parts=new Intl.DateTimeFormat('en',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit'}).formatToParts(date);
 const y=Number(parts.find(p=>p.type==='year')?.value),m=Number(parts.find(p=>p.type==='month')?.value);
 const n=y*12+m,target=2027*12+2;
 return n===target?'active':n<target?'upcoming':'closed';
}
export const isAliens=bot=>bot?.id===ALIENS.id;
export const aliensSearchCommand='go depth 18';
export function chooseAliensMove(bestmove,legalMoves){
 // Never weaken the engine's move, and never substitute a random move.
 return typeof bestmove==='string'&&Array.isArray(legalMoves)&&legalMoves.includes(bestmove)?bestmove:null;
}

// Preview is available only to the existing local administrator role, before the event.
export function aliensAccess(date=new Date(),admin=false){
 const season=aliensSeason(date);
 return season==='active'?'active':season==='upcoming'&&admin===true?'preview':'locked';
}
