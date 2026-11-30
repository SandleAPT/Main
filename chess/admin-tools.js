// JIHO CHESS LAB — local admin playground and chess advice UI.
// All controls are cosmetic/local client actions. Admin mode is not server-secure.
import {isAdmin,hasPremium} from './account.js';
const KEY='jiho-chess-admin-tools-v1';
let saved={cheats:false,coach:false,power:'normal',tool:'queen-white'};
try{const read=JSON.parse(localStorage.getItem(KEY)||'null');if(read&&typeof read==='object')saved={...saved,...read};}catch{}
function flags(){
 if(!isAdmin())return {cheats:false,coach:false,power:hasPremium()?'premium':'normal',tool:saved.tool};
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
   const adminInbox=document.getElementById('githubAdminIssues');
   if(adminInbox&&isAdmin()&&!document.getElementById('adminToolsPanel')){
    container.replaceChildren();
    const section=document.createElement('section');
    section.id='adminToolsPanel';
    section.className='settings-section';
    section.innerHTML='<h3>👑 관리자 치트 & 분석</h3><p>이 기기에서만 적용돼. 치트 대국은 Elo와 업적에 포함되지 않아.</p><label class="settings-line" for="adminCheatsToggle">🎮 치트 ON / OFF <input type="checkbox" id="adminCheatsToggle"></label><label for="adminCheatTool">치트 도구</label><select id="adminCheatTool"><option value="queen-white">백 퀸 추가</option><option value="queen-black">흑 퀸 추가</option><option value="remove-piece">기물 제거</option></select><p>치트를 켠 뒤 체스판의 칸을 눌러 적용해. 진행 중인 Stockfish 대국에서는 사용할 수 없어.</p><label class="settings-line" for="adminCoachToggle">🧑‍🏫 코치 ON / OFF <input type="checkbox" id="adminCoachToggle"></label><label class="settings-line" for="adminStrongToggle">🔥 관리자 강화 분석 (깊이 20) <input type="checkbox" id="adminStrongToggle"></label><p>Premium 강화 분석은 깊이 14야. 관리자 강화 분석은 깊이 20으로 같은 Stockfish 19 Lite 엔진을 더 깊게 탐색해. 브라우저가 느려질 수 있어.</p><button type="button" id="adminToolClose">← 설정으로 돌아가기</button>';
    container.append(section);
    const cheats=document.getElementById('adminCheatsToggle');
    const tool=document.getElementById('adminCheatTool');
    const coach=document.getElementById('adminCoachToggle');
    const stronger=document.getElementById('adminStrongToggle');
    cheats.checked=!!saved.cheats;tool.value=saved.tool;
    coach.checked=!!saved.coach;stronger.checked=saved.power==='admin';
    cheats.onchange=()=>{saved.cheats=cheats.checked;fire();};
    tool.onchange=()=>{saved.tool=tool.value;fire();};
    coach.onchange=()=>{saved.coach=coach.checked;fire();};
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
