// JIHO CHESS LAB — local admin playground and chess advice UI.
// All controls are cosmetic/local client actions. Admin mode is not server-secure.
import {isAdmin,hasPremium} from './account.js?v=account-full-language-20261203-6';
import {installAdminGlitchControls} from './glitch-mode.js';
const KEY='jiho-chess-admin-tools-v1';
let saved={cheats:false,coach:false,rvcLive:true,power:'normal'};
try{const read=JSON.parse(localStorage.getItem(KEY)||'null');if(read&&typeof read==='object')saved={...saved,...read};}catch{}
function flags(){
 if(!isAdmin())return {cheats:false,coach:false,rvcLive:false,power:'normal'};
 return {...saved,power:saved.power==='admin'?'admin':hasPremium()?'premium':'normal'};
}
let handleChange=null,handleAdvice=null;
function fire(){try{localStorage.setItem(KEY,JSON.stringify(saved));}catch{};handleChange?.(flags());}
export function getAdminTools(){return flags();}
export function onAdminToolsChange(callback){handleChange=callback;callback(flags());}
export function getRecommendedMove(){return handleAdvice?.()||null;}
export function setupAdminTools({onChange,onAdvice}){
 handleChange=onChange;handleAdvice=onAdvice;
 const container=document.getElementById('settingsBody');
 if(!container)return;
 let busy=false;
 function update(){
  if(busy)return;
  busy=true;
  try{
   const adminLink=document.getElementById('adminInbox');
   if(adminLink)adminLink.textContent='👑 관리자 도구';
   if(document.getElementById('githubAdminIssues')){
     const title=document.getElementById('settingsTitle');
     if(title)title.textContent='👑 관리자 도구';
   }
   const feedback=document.getElementById('feedbackOpen');
   if(feedback){
    const note=document.createElement('p');
    note.id='emailBugReportNotice';
    note.className='settings-note';
    note.textContent='📧 버그 제보나 아이디어는 이메일로 보내줘! 받는 이메일 주소는 아직 설정되지 않았어. 주소가 준비되면 이곳에서 안내할게. 이름·비밀번호 같은 개인정보는 보내지 마.';
    feedback.replaceWith(note);
   }
   const legacyForm=document.getElementById('issueSubmit');
   if(legacyForm){
     container.replaceChildren();
     const note=document.createElement('section');note.className='settings-section';
     note.innerHTML='<h3>📧 버그 제보 안내</h3><p>버그나 아이디어는 이메일로 보내줘. 아직 수신 이메일 주소가 설정되지 않았어. 주소가 정해지면 안내할게. 개인정보와 비밀번호는 절대 보내지 마.</p><button type="button" id="feedbackBackToSettings">← 설정으로</button>';
     container.append(note);
     document.getElementById('feedbackBackToSettings').onclick=()=>{document.getElementById('settingsClose')?.click();document.getElementById('settingsButton')?.click();};
   }
   const adminInbox=document.getElementById('githubAdminIssues');
   if(adminInbox&&isAdmin()&&!document.getElementById('adminToolsPanel')){
    container.replaceChildren();
    const section=document.createElement('section');
    section.id='adminToolsPanel';
    section.className='settings-section';
    section.innerHTML='<h3>👑 관리자 치트 & 분석</h3><p>이 기기에서만 적용되는 분석 보조 기능이야. 정식 Elo 대국 중에는 추천 화살표가 나오지 않아.</p><label class="settings-line" for="adminCheatsToggle">🏹 Stockfish 최선 수 화살표 <input type="checkbox" id="adminCheatsToggle"></label><p>켜면 현재 위치에서 Stockfish가 추천하는 수를 출발 칸에서 도착 칸까지 화살표로 알려줘. 말이 추가되거나 제거되지는 않아.</p><label class="settings-line" for="adminRvcLiveToggle">⚡ Every time RVC ON / OFF <input type="checkbox" id="adminRvcLiveToggle"></label><label class="settings-line" for="adminCoachToggle">🧑‍🏫 코치 ON / OFF <input type="checkbox" id="adminCoachToggle"></label><label class="settings-line" for="adminStrongToggle">🔥 관리자 강화 분석 (깊이 20) <input type="checkbox" id="adminStrongToggle"></label><p>Premium 강화 분석은 깊이 14야. 관리자 강화 분석은 최대 깊이 20이지만, 아이폰이 느려지지 않도록 분석 시간을 약 1.1초로 제한하고 현재 위치 주변만 분석해. 실제 도달 깊이는 상황에 따라 달라져.</p><button type="button" id="adminToolClose">← 설정으로 돌아가기</button>';
    container.append(section);
    installAdminGlitchControls(section,isAdmin());
    const cheats=document.getElementById('adminCheatsToggle');
    const coach=document.getElementById('adminCoachToggle');
    const live=document.getElementById('adminRvcLiveToggle');
    const stronger=document.getElementById('adminStrongToggle');
    cheats.checked=!!saved.cheats;
    coach.checked=!!saved.coach;stronger.checked=saved.power==='admin';live.checked=!!saved.rvcLive;
    cheats.onchange=()=>{saved.cheats=cheats.checked;fire();};
    coach.onchange=()=>{saved.coach=coach.checked;fire();};
    live.onchange=()=>{saved.rvcLive=live.checked;fire();};
    stronger.onchange=()=>{saved.power=stronger.checked?'admin':'normal';fire();};
    document.getElementById('adminToolClose').onclick=()=>{
      document.getElementById('settingsClose')?.click();
      document.getElementById('settingsButton')?.click();
    };
   }
  }finally{busy=false;}
 }
 const observer=new MutationObserver(update);
 observer.observe(container,{childList:true});
 update();
 window.addEventListener('jiho-account-change',()=>{
  if(!isAdmin()){saved.cheats=false;saved.coach=false;saved.power='normal';fire();}
  update();
 });
 handleChange?.(flags());
}
