// JIHO CHESS LAB — December 2026 limited event: 겨울간식 모먼트.
// Local-only event progress. No server side verification or real prizes.
export const WINTER_EVENT={
 id:'winter-snack-2026',title:'❄️ 겨울간식 모먼트',
 starts:'2026-12-01',ends:'2026-12-31',
 bots:Object.freeze([
  {id:'green-drot',name:'그린 드롯',icon:'🌲',elo:400,reward:'나뭇가지'},
  {id:'angry-piga',name:'앵그리 피가',icon:'🥩',elo:900,reward:'고기'},
  {id:'pigarina',name:'피가리나',icon:'🍞',elo:1200,reward:'빵'},
  {id:'red-rover',name:'레드로버',icon:'🫘',elo:1500,reward:'팥'},
  {id:'winter-coach',name:'12월의 Coach',icon:'🧑‍🏫',elo:1250,reward:'Coach 승리',coupon:'Event.com12_2026'},
  {id:'electro',name:'일렉트로',icon:'⚡',elo:1000,randomPerMove:true,reward:'행운의 보따리'}
 ])
};
const PREFIX='jiho-winter-event-v1:';
const blank=()=>({sticks:0,fire:false,meat:0,grilled:0,coachUnlocked:false,coachWon:false,coachFed:false,bread:0,redBean:0,luckyBundle:false,electroPlayed:false,electroLost:false,completed:false,completedAt:null,gameIds:[],reviewBonusIds:[]});
const stored=id=>{
 const data=blank();if(!id)return data;
 try{
  const raw=JSON.parse(localStorage.getItem(PREFIX+id)||'null');
  if(!raw||typeof raw!=='object')return data;
  for(const k of ['sticks','meat','grilled','bread','redBean'])data[k]=Math.max(0,Math.min(99,Math.floor(Number(raw[k])||0)));
  for(const k of ['fire','coachUnlocked','coachWon','coachFed','luckyBundle','electroPlayed','electroLost','completed'])data[k]=raw[k]===true;
  data.completedAt=typeof raw.completedAt==='string'?raw.completedAt:null;
  data.gameIds=Array.isArray(raw.gameIds)?raw.gameIds.filter(v=>/^battle-[0-9a-f]{32}$/.test(v)).slice(-180):[];
  data.reviewBonusIds=Array.isArray(raw.reviewBonusIds)?raw.reviewBonusIds.filter(v=>/^battle-[0-9a-f]{32}$/.test(v)).slice(-180):[];
  return data;
 }catch{return data;}
};
function persist(id,state){
 if(!id)return false;
 try{localStorage.setItem(PREFIX+id,JSON.stringify(state));window.dispatchEvent(new Event('jiho-winter-event-updated'));return true;}catch{return false;}
}
export const getWinterProgress=id=>stored(id);
export function redeemWinterCoachCoupon(id,code){
 if(!id)return {ok:false,message:'로그인 후 쿠폰을 사용해 줘.'};
 if(code!=='Event.com12_2026')return {ok:false,message:'유효하지 않은 쿠폰이야.'};
 if(!winterEventOpen())return {ok:false,message:'이 쿠폰은 2026년 12월에만 사용할 수 있어.'};
 const state=stored(id);
 if(state.coachUnlocked)return {ok:false,message:'12월의 Coach가 이미 등장했어!'};
 state.coachUnlocked=true;
 if(!persist(id,state))return {ok:false,message:'쿠폰 저장에 실패했어.'};
 return {ok:true,message:'🎟️ 12월의 Coach 등장! 한정 봇 메뉴에서 대결할 수 있어.'};
}
export function winterEventOpen(date=new Date()){
 // Locale may return YYYY-MM-DD; calculate from numeric parts in case it differs.
 const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit'}).formatToParts(date);
 const year=parts.find(x=>x.type==='year')?.value,month=parts.find(x=>x.type==='month')?.value;
 return year==='2026'&&month==='12';
}
export function recordWinterBotWin(id,{botId,gameId,player,result,practice=false,resigned=false,checkmate=false}={}){
 if(!id||!winterEventOpen()||practice||resigned||!/^battle-[0-9a-f]{32}$/.test(gameId||''))return {ok:false,message:'이 대국은 12월 이벤트 보상에 포함되지 않아.'};
 if(!['w','b'].includes(player)||!['w','b','draw'].includes(result))return {ok:false,message:'대국 결과가 올바르지 않아.'};
 // Electro disappears after the first decisive outcome, whether win or loss.
 // A draw does not consume the one attempt. A practice game cannot consume it.
 if(botId==='electro'){
  if(result==='draw')return {ok:false,message:'⚡ 일렉트로와 무승부! 이기거나 지기 전까지 다시 도전할 수 있어.'};
  const state=stored(id);
  if(state.electroPlayed)return {ok:false,message:'⚡ 일렉트로는 이미 떠났어. 다시 만날 수 없어.'};
  if(state.gameIds.includes(gameId))return {ok:false,message:'이미 기록한 대국이야.'};
  state.gameIds.push(gameId);state.gameIds=state.gameIds.slice(-180);
  state.electroPlayed=true;
  state.electroLost=result!==player;
  if(result===player&&checkmate)state.luckyBundle=true;
  if(!persist(id,state))return {ok:false,message:'일렉트로 결과 저장에 실패했어.'};
  return {ok:true,message:state.electroLost
    ?'⚡ 일렉트로에게 패배했어. 일렉트로가 사라졌어! 이후 자유 대국에서 기물이 가끔 저절로 움직일지도…'
    :state.luckyBundle?'⚡ 일렉트로 체크메이트! 🎁 행운의 보따리 GET! 일렉트로가 사라졌어!'
    :'⚡ 일렉트로에게 승리했어! 일렉트로는 다시 나타나지 않아.',state};
 }
 if(result!==player)return {ok:false,message:'봇을 이겨야 재료를 받을 수 있어.'};
 const bot=WINTER_EVENT.bots.find(x=>x.id===botId);
 if(!bot)return {ok:false,message:'한정 체스봇이 아니야.'};
 const state=stored(id);
 if(botId==='winter-coach'&&!state.coachUnlocked)return {ok:false,message:'먼저 Event.com12_2026 쿠폰으로 12월의 Coach를 등장시켜야 해.'};
 if(state.gameIds.includes(gameId))return {ok:false,message:'이미 기록한 대국이야.'};
 state.gameIds.push(gameId);state.gameIds=state.gameIds.slice(-180);
 if(botId==='green-drot')state.sticks=Math.min(99,state.sticks+1);
 if(botId==='angry-piga')state.meat=Math.min(99,state.meat+1);
 if(botId==='pigarina')state.bread=Math.min(99,state.bread+1);
 if(botId==='red-rover')state.redBean=Math.min(99,state.redBean+1);
 if(botId==='winter-coach')state.coachWon=true;
 if(!persist(id,state))return {ok:false,message:'보상 저장에 실패했어.'};
 return {ok:true,message:botId==='winter-coach'?'🧑‍🏫 12월의 Coach를 이겼어! 이제 구운 고기를 전달할 수 있어.':bot.icon+' '+bot.name+' 승리! '+bot.reward+' 1개 획득!',state};
}
// Replaying a verified winning December event match grants exactly one extra
// ingredient. The initial win already granted one, so that match yields x2 total.
// A review can never mint a reward for a different account or repeated game ID.
export function awardWinterReviewBonus(id,{gameId,botId,player,result,practice=false,resigned=false}={}){
 if(!id||!winterEventOpen()||practice||resigned||!/^battle-[0-9a-f]{32}$/.test(gameId||'')){
  return {ok:false,message:'이 대국은 이벤트 복습 보상 대상이 아니야.'};
 }
 if(!['w','b'].includes(player)||result!==player)return {ok:false,message:'이벤트 봇 승리 기록을 복습해야 보너스를 받을 수 있어.'};
 const ingredient={ 'green-drot':['sticks','🌲 나뭇가지'], 'angry-piga':['meat','🥩 고기'], 'pigarina':['bread','🍞 빵'], 'red-rover':['redBean','🫘 팥']}[botId];
 if(!ingredient)return {ok:false,message:'이 봇은 추가 재료 보상이 없어.'};
 const state=stored(id);
 if(!state.gameIds.includes(gameId))return {ok:false,message:'이 계정에 기록된 이벤트 승리가 아니야.'};
 if(state.reviewBonusIds.includes(gameId))return {ok:false,message:'이 대국의 복습 2배 보상은 이미 받았어.'};
 state[ingredient[0]]=Math.min(99,state[ingredient[0]]+1);
 state.reviewBonusIds.push(gameId);state.reviewBonusIds=state.reviewBonusIds.slice(-180);
 if(!persist(id,state))return {ok:false,message:'복습 보너스를 저장하지 못했어.'};
 return {ok:true,message:'🎁 RVC 복습 완료! '+ingredient[1]+' 1개 추가 획득 · 이번 대국 재료 총 ×2!',state};
}
export function winterCraft(id,action){
 if(!id||!winterEventOpen())return {ok:false,message:'2026년 12월에만 이벤트를 진행할 수 있어.'};
 const state=stored(id);
 if(state.completed)return {ok:false,message:'이미 겨울간식 모먼트를 완성했어! 🎉'};
 if(action==='fire'){
  if(state.fire)return {ok:false,message:'모닥불은 이미 피웠어.'};
  if(state.sticks<2)return {ok:false,message:'그린 드롯을 두 번 이겨 나뭇가지 2개를 모아 줘.'};
  state.sticks-=2;state.fire=true;
 }else if(action==='grill'){
  if(!state.fire||!state.meat)return {ok:false,message:'불을 피우고 앵그리 피가에게서 고기를 받아야 해.'};
  state.meat--;state.grilled++;
 }else if(action==='coach'){
  if(!state.grilled)return {ok:false,message:'먼저 고기를 불에 구워 줘.'};
  if(!state.coachWon)return {ok:false,message:'Event.com12_2026 쿠폰으로 12월의 Coach를 불러내고 대국에서 이겨야 고기를 전달할 수 있어.'};
  if(state.coachFed)return {ok:false,message:'Coach에게 이미 고기를 줬어.'};
  state.grilled--;state.coachFed=true;
 }else if(action==='bun'){
  if(!state.coachFed)return {ok:false,message:'먼저 구운 고기를 Coach에게 줘.'};
  if(!state.bread||!state.redBean)return {ok:false,message:'피가리나의 빵과 레드로버의 팥이 모두 필요해.'};
  state.bread--;state.redBean--;state.completed=true;state.completedAt=new Date().toISOString();
 }else return {ok:false,message:'알 수 없는 제작 행동이야.'};
 if(!persist(id,state))return {ok:false,message:'제작 저장에 실패했어.'};
 return {ok:true,message:action==='fire'?'🔥 나뭇가지 2개로 불을 피웠어!':action==='grill'?'🥩 고기를 구웠어!':action==='coach'?'🧑‍🏫 Coach에게 구운 고기를 전달했어!':'🎉 호빵 완성! 겨울간식 모먼트 성공! 🏆',state};
}
