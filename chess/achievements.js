// JIHO CHESS LAB achievements v1. Public, local-only progress.
// Achievements are not authoritative server-side rewards or payment verification.
import {member,isAdmin,hasPremium} from './account.js?v=account-full-language-20261203-6';
import {getPlayerElo,GRANDMASTER_ELO} from './elo-rating.js';
import {grantAchievementToken,syncAchievementTokens,tokenWallet} from './purchase-tokens.js';
const KEY='jiho-chess-achievements-v1:';
export const ACHIEVEMENTS=[
 {id:'stockfish2950',icon:'🏆',name:'스톡피쉬를 이기다',description:'목표 레이팅 2950의 Stockfish를 이기기',type:'special'},
 {id:'diamond',icon:'💎',name:'와, 다이아몬드다!',description:'In Premium 가입하기 (현재 게임은 무료 모의 가입)',type:'membership'},
 {id:'chessgod',icon:'👑',name:'체스의 신',description:'Stockfish와 끝까지 진행한 대국을 20번 이상 완료하기',target:20,type:'progress'},
 {id:'grandmaster',icon:'🌟',name:'그랜드 마스터',description:'Coach 엘로 평가에서 개인 Elo 3000 도달하기',target:3000,type:'progress'}
];
const defaultProgress=()=>({completedBattles:0,unlocked:{},gameIds:[]});
const currentId=()=>member()?.id||null;
function read(id=currentId()){
 if(!id)return defaultProgress();
 try{
  const data=JSON.parse(localStorage.getItem(KEY+id)||'null');
  if(!data||typeof data!=='object')return defaultProgress();
  return {
   completedBattles:Math.max(0,Math.floor(Number(data.completedBattles)||0)),
   unlocked:data.unlocked&&typeof data.unlocked==='object'?data.unlocked:{},
   gameIds:Array.isArray(data.gameIds)?data.gameIds.slice(-150):[]
  };
 }catch{return defaultProgress();}
}
function write(data,id=currentId()){
 if(!id)return false;
 try{localStorage.setItem(KEY+id,JSON.stringify(data));return true;}
 catch{return false;}
}
export function achievementProgress(){return read();}
function notify(entry){
 grantAchievementToken(currentId(),entry.id);
 window.dispatchEvent(new CustomEvent('jiho-achievement-unlocked',{detail:{...entry}}));
}
function syncEarnedTokens(){
 const id=currentId();if(!id)return;
 syncAchievementTokens(id,Object.keys(read(id).unlocked).filter(key=>ACHIEVEMENTS.some(item=>item.id===key)));
}
function unlock(data,id){
 if(data.unlocked[id])return false;
 data.unlocked[id]=new Date().toISOString();
 return true;
}
export function evaluateGrandmaster(){
 if(!member()||isAdmin()||getPlayerElo()<GRANDMASTER_ELO)return false;
 const state=read();
 if(!unlock(state,'grandmaster'))return false;
 if(!write(state))return false;
 notify(ACHIEVEMENTS.find(a=>a.id==='grandmaster'));
 return true;
}
export function evaluatePremium(){
 const u=member();
 if(!u||isAdmin()||!hasPremium())return false;
 const state=read();
 if(!unlock(state,'diamond'))return false;
 if(!write(state))return false;
 notify(ACHIEVEMENTS.find(a=>a.id==='diamond'));return true;
}
export function recordFinishedBattle({gameId,elo,player,result}){
 // result is 'w','b',or 'draw'; never call this for an abandoned/incomplete match.
 if(!currentId()||!/^battle-[0-9a-f-]{20,}$/.test(gameId||''))return false;
 if(!['w','b'].includes(player)||!['w','b','draw'].includes(result))return false;
 const state=read();
 if(state.gameIds.includes(gameId))return false; // Avoid counting a game twice.
 state.gameIds.push(gameId);state.gameIds=state.gameIds.slice(-150);
 state.completedBattles++;
 const won=result===player;
 const gained=[];
 if(state.completedBattles>=20&&unlock(state,'chessgod'))gained.push('chessgod');
 if(won&&Number(elo)===2950&&unlock(state,'stockfish2950'))gained.push('stockfish2950');
 if(!write(state))return false;
 gained.forEach(id=>notify(ACHIEVEMENTS.find(a=>a.id===id)));
 window.dispatchEvent(new Event('jiho-achievement-progress'));
 return true;
}
function make(tag,className,content){
 const el=document.createElement(tag);
 if(className)el.className=className;
 if(content!==undefined)el.textContent=content;
 return el;
}
const css=`
.achievement-screen[hidden]{display:none!important}
.achievement-screen{position:fixed;inset:0;background:#040b16d9;z-index:11000;display:flex;justify-content:center;align-items:center;padding:16px}
.achievement-panel{background:#182435;color:#f3f8fc;width:min(95vw,480px);max-height:88dvh;overflow:auto;border:1px solid #405a74;border-radius:18px;padding:18px}
.achievement-top{display:flex;align-items:center;justify-content:space-between;gap:10px}
.achievement-top h2{font-size:21px;margin:3px 0 12px}.achievement-top button{background:#26394a;color:#fff;border:1px solid #52667b;border-radius:9px;padding:9px 12px}
.achievement-entry{display:flex;gap:12px;align-items:center;border:1px solid #405367;background:#243447;border-radius:12px;padding:12px;margin:9px 0}
.achievement-entry.achieved{border-color:#b79651;background:#443b2b}
.achievement-icon{font-size:31px;width:42px;text-align:center}
.achievement-copy{flex:1;min-width:0}
.achievement-copy strong{display:block;font-size:14px}
.achievement-copy p{font-size:12px;color:#bdcada;margin:5px 0;line-height:1.5}
.achievement-copy small{font-size:11px;color:#ead7a7}
.achievement-progress{margin-top:7px;width:100%;height:7px;background:#0b1723;border-radius:9px;overflow:hidden}
.achievement-progress i{display:block;background:#eac77c;height:100%}
.achievement-toast{position:fixed;z-index:11001;bottom:21px;left:50%;transform:translateX(-50%);min-width:min(90vw,340px);max-width:90vw;border-radius:14px;background:#2c4438;border:1px solid #bde7b3;color:#fff;padding:12px 17px;text-align:center;font-weight:750;box-shadow:0 8px 30px #0008}
`;
export function initAchievements(){
 const styles=make('style');styles.textContent=css;document.head.append(styles);
 const controls=document.querySelector('.actions');
 if(!controls)return;
 const trigger=make('button','control','🏆 업적');
 trigger.type='button';trigger.id='openAchievements';controls.prepend(trigger);
 const overlay=make('div','achievement-screen');overlay.id='achievementsOverlay';overlay.hidden=true;
 const panel=make('section','achievement-panel');panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 const top=make('div','achievement-top');const heading=make('h2',null,'🏆 JIHO CHESS LAB 업적');
 const close=make('button',null,'닫기');close.type='button';close.onclick=()=>{overlay.hidden=true;trigger.focus();};
 top.append(heading,close);panel.append(top);
 const subtitle=make('p',null,'업적을 하나 해금할 때마다 구매토큰 1개를 받아. 토큰 1개는 구매목록 상품 하나에 쓸 수 있어. 업적 기록은 이 기기에 저장돼.');
 subtitle.style.cssText='font-size:12px;color:#b5c3d1;line-height:1.6';
 panel.append(subtitle);
 const walletText=make('p',null,'🪙 사용 가능 구매토큰: 0개');walletText.style.cssText='color:#edcf89;font-weight:750;font-size:13px';panel.append(walletText);
 const list=make('div');panel.append(list);overlay.append(panel);document.body.append(overlay);
 function render(){
  list.replaceChildren();
  const u=member();
  if(!u){list.append(make('p',null,'업적을 보려면 먼저 로그인해 줘.'));return;}
  syncEarnedTokens();
  const data=read();walletText.textContent='🪙 사용 가능 구매토큰: '+tokenWallet(u.id).balance+'개';
  for(const item of ACHIEVEMENTS){
   const achieved=!!data.unlocked[item.id];
   const row=make('article','achievement-entry'+(achieved?' achieved':''));
   row.append(make('span','achievement-icon',item.icon));
   const copy=make('div','achievement-copy');
   copy.append(make('strong',null,item.name),make('p',null,item.description));
   const progress=item.id==='chessgod'?Math.min(data.completedBattles,20):item.id==='grandmaster'?Math.min(getPlayerElo(),3000):achieved?1:0;
   copy.append(make('small',null,achieved?'✅ 달성 완료 · '+new Date(data.unlocked[item.id]).toLocaleDateString('ko-KR'):item.id==='chessgod'?progress+' / 20판':item.id==='grandmaster'?getPlayerElo()+' / 3000 Elo':'🔒 미달성'));
   if(item.target){
    const bar=make('div','achievement-progress');const fill=make('i');
    fill.style.width=(100*progress/item.target)+'%';bar.append(fill);copy.append(bar);
   }
   row.append(copy);list.append(row);
  }
 }
 trigger.onclick=()=>{evaluatePremium();render();overlay.hidden=false;close.focus();};
 overlay.onclick=e=>{if(e.target===overlay)close.click();};
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)close.click();});
 window.addEventListener('jiho-account-change',()=>{evaluatePremium();syncEarnedTokens();if(!overlay.hidden)render();});
 window.addEventListener('jiho-token-balance-changed',()=>{if(!overlay.hidden)render();});
 window.addEventListener('jiho-achievement-progress',()=>{if(!overlay.hidden)render();});
 window.addEventListener('jiho-coach-elo-updated',()=>{evaluateGrandmaster();if(!overlay.hidden)render();});
 window.addEventListener('jiho-achievement-unlocked',e=>{
  const toast=make('div','achievement-toast','🏆 업적 달성! '+e.detail.name);
  document.body.append(toast);
  // Set timeout is presentation-only; achievements were persisted beforehand.
  setTimeout(()=>toast.remove(),4300);
  if(!overlay.hidden)render();
 });
 evaluatePremium();evaluateGrandmaster();syncEarnedTokens();return {open:()=>trigger.click(),render};
}
