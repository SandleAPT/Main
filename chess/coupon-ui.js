// Local coupon entry overlay for the existing settings/account panel.
// NOTE: GitHub Pages is static. This is a UI gate, not server-side authorization.
import { member, redeemGameCoupon } from './account.js?v=account-full-language-20261203-6';
export function installCouponControls(){
 const container=document.getElementById('settingsBody');
 if(!container)return;
 let unlocked=false,busy=false;
 let hiddenLegacy=null;
 let latestSection=null;
 const codePrompt=()=>document.getElementById('couponAdminSecret');
 function attach(){
  if(busy)return;
  const original=container.querySelector('#adminPassword');
  const originalButton=container.querySelector('#adminLogin');
  // Settings restores its original markup on each visit. Move the legacy
  // controls out of sight so the only normal entry is the coupon UI.
  if(!original||!originalButton||original.closest('#couponLegacyControls'))return;
  const parent=original.parentElement;
  if(!parent)return;
  busy=true;
  try{
   const label=parent.querySelector('label[for="adminPassword"]');
   const visibleDescription=[...parent.querySelectorAll('p.settings-note')].find(el=>el.textContent.includes('관리자 코드'));
   if(visibleDescription)visibleDescription.textContent='쿠폰과 게임 내 관리자 모드는 이 기기에 저장돼. 공개 웹사이트의 코드 입력은 진짜 서버 인증이 아니야.';
   hiddenLegacy=document.createElement('div');
   hiddenLegacy.hidden=true;
   hiddenLegacy.setAttribute('aria-hidden','true');
   hiddenLegacy.id='couponLegacyControls';
   if(label)hiddenLegacy.append(label);
   hiddenLegacy.append(original,originalButton);
   parent.append(hiddenLegacy);
   const box=document.createElement('div');
   box.id='jihoCouponPanel';
   box.className='settings-section';
   box.innerHTML='<h3>🎟️ 쿠폰 코드</h3><label for="couponInputCode">쿠폰 입력</label><input type="text" id="couponInputCode" maxlength="40" placeholder="쿠폰 코드 입력" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" id="couponRedeemButton" class="primary">🎁 쿠폰 사용하기</button><div id="couponUnlockStage" hidden><label for="couponAdminSecret">👑 관리자 코드</label><input type="password" id="couponAdminSecret" placeholder="관리자 코드 입력" autocomplete="off"><button type="button" id="couponAdminLogin">👑 관리자 계정으로 전환</button></div><p class="settings-note">쿠폰은 로그인한 계정별로 한 번 사용할 수 있어. 이 기기에서만 기록이 유지돼.</p><p id="couponFeedback" role="status" aria-live="polite"></p>';
   parent.insertBefore(box,hiddenLegacy);
   latestSection=box;
   const input=box.querySelector('#couponInputCode');
   const feedback=box.querySelector('#couponFeedback');
   const stage=box.querySelector('#couponUnlockStage');
   const show=(message,error=false)=>{feedback.textContent=message;feedback.style.color=error?'#ffc3ad':'#a9efbd';};
   stage.hidden=!unlocked;
   box.querySelector('#couponRedeemButton').onclick=()=>{
    const text=input.value.trim();input.value='';
    if(!member()){show('쿠폰 사용 전에 계정으로 로그인해 줘.',true);return;}
    if(text==='WLGH'){
      unlocked=true;stage.hidden=false;
      show('👑 관리자 코드 입력창이 열렸어.');
      codePrompt()?.focus();
      return;
    }
    const result=redeemGameCoupon(text);
    show(result.message,!result.ok);
   };
   input.onkeydown=event=>{if(event.key==='Enter')box.querySelector('#couponRedeemButton').click();};
   const adminLogin=box.querySelector('#couponAdminLogin');
   adminLogin.onclick=()=>{
    if(!unlocked||!member()){show('먼저 쿠폰 코드로 관리자 입력창을 열어 줘.',true);return;}
    const secret=codePrompt().value;codePrompt().value='';
    // Use the existing administrator transition, including account switching
    // and the existing onAdmin callback, rather than bypassing the game state.
    original.value=secret;
    originalButton.click();
    original.value='';
    if(document.getElementById('adminToolsPanel')){
      unlocked=false;
      return;
    }
    if(secret==='JT13'){unlocked=false;show('관리자 계정 전환을 요청했어.');}
    else show('관리자 코드가 일치하지 않아.',true);
   };
   box.querySelector('#couponAdminSecret').onkeydown=event=>{if(event.key==='Enter')adminLogin.click();};
  }finally{busy=false;}
 }
 const observer=new MutationObserver(()=>{if(!busy)queueMicrotask(attach);});
 observer.observe(container,{childList:true,subtree:true});
 attach();
 const reset=()=>{unlocked=false;const stage=latestSection?.querySelector('#couponUnlockStage');if(stage)stage.hidden=true;const input=codePrompt();if(input)input.value='';};
 document.getElementById('settingsClose')?.addEventListener('click',reset);
 window.addEventListener('jiho-account-change',()=>{if(!member())reset();});
}
