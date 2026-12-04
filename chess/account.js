// Browser-local membership and NO-MONEY mock shop for JIHO CHESS LAB.
import {githubAuthEnabled,githubStartLogin,githubRestoreSession,githubLogout} from './github-auth.js';
import {getEloRecord} from './elo-rating.js';
import {uploadLimitForTier,availableAvatarIds,avatarArt,resolveAvatar,uploadedAvatars,canAppendAvatar} from './profile-avatars.js?v=admin-20261204-1';
import {redeemGlitchPack} from './glitch-mode.js';
import {redeemWinterCoachCoupon} from './winter-event.js';
import {tokenWallet,tokenOwns,redeemPurchaseToken,grantAchievementToken} from './purchase-tokens.js';
import {languageFor,setLanguage,optionsInto,translate} from './user-language.js?v=language-coverage-20261203-4';
// This is NOT secure authentication, payment processing, or shared server storage.
const STORE='jiho-chess-local-accounts-v1';
const ADMIN='jiho-admin-mode-session';
const read=()=>{try{const x=JSON.parse(localStorage.getItem(STORE)||'null');return x&&Array.isArray(x.users)?x:{users:[],current:null};}catch{return {users:[],current:null};}};
let state=read();
const persist=()=>{try{localStorage.setItem(STORE,JSON.stringify(state));return true;}catch{return false;}};
let overlay=null,changeHandler=null;
export const member=()=>state.users.find(u=>u.id===state.current)||null;
export const isAdmin=()=>!!member()&&localStorage.getItem(ADMIN)==='yes';
export function setAdmin(flag){if(flag&&!member())return false;if(flag)localStorage.setItem(ADMIN,'yes');else localStorage.removeItem(ADMIN);changed();return true;}
const changed=()=>{changeHandler?.(member());window.dispatchEvent(new Event('jiho-account-change'));};
export const premiumTier=()=>{
 const u=member();if(!u)return 0;
 if(isAdmin())return 4;
 if(u.diamondPremium)return 3;
 if(u.platinumPremium)return 2;
 return u.premium||tokenOwns(u.id,'premium')?1:0;
};
export const premiumTierName=()=>['일반','Premium','Platinum Premium','Diamond Premium','관리자 Premium'][premiumTier()];
export const maxAnalysisDepth=()=>[6,8,12,15,20][premiumTier()];
export const availableAnalysisDepths=()=>[6,8,12,15,20][premiumTier()]>=20?[6,8,10,12,13,15,17,20]:[6,8,10,12,13,15].filter(x=>x<=maxAnalysisDepth());
export const avatarLimit=()=>uploadLimitForTier(premiumTier());
const ownsAvatarPack=()=>!!member()&&(!!member().avatarPackPurchased||isAdmin());
const avatarChoices=()=>availableAvatarIds(premiumTier(),ownsAvatarPack());
export const hasPostgameRvcUnlimited=()=>premiumTier()>=3;
export function startPostgameRvc(){
 const u=member();if(!u)return {ok:false,message:'로그인이 필요해.'};
 if(hasPostgameRvcUnlimited())return {ok:true,unlimited:true};
 if(u.postgameRvcUsed)return {ok:false,message:'첫 무료 RVC를 사용했어. Diamond Premium에서 무제한 리뷰를 해금해 줘.'};
 u.postgameRvcUsed=true;
 if(!persist()){u.postgameRvcUsed=false;return {ok:false,message:'저장 실패'};}
 // Spending a review trial is not an account switch: do NOT broadcast an
 // account-change event, which would close the open RVC replay dialog.
 return {ok:true,trial:true};
}

export const hasScenarioReviewUnlimited=()=>!!member()&&(isAdmin()||premiumTier()>=3||!!member().scenarioReviewPurchased);
export function useScenarioReview(){
 const u=member();if(!u)return {ok:false,message:'먼저 로그인해 줘.'};
 if(hasScenarioReviewUnlimited())return {ok:true,unlimited:true};
 if(u.scenarioReviewUsed)return {ok:false,message:'시나리오 RVC 1회 체험을 사용했어. 구매목록 → 시나리오 리뷰 무제한에서 해금해 줘.'};
 u.scenarioReviewUsed=true;
 if(!persist()){u.scenarioReviewUsed=false;return {ok:false,message:'체험 기록을 저장하지 못했어.'};}
 changed();return {ok:true,trial:true};
}
export const hasTrial=()=>!!member()&&!member().trialUsed;
export const hasScenario=()=>!!member()&&(premiumTier()>=1||!!member().scenarioPurchased||tokenOwns(member().id,'scenario')||!member().trialUsed);
export const hasPremium=()=>premiumTier()>=1;
export const hasJerry=()=>premiumTier()>=2;
export const hasStockfish=()=>!!member()&&(premiumTier()>=1||!!member().stockfishPurchased||tokenOwns(member().id,'stockfish'));
export const purchaseTokenBalance=()=>member()?tokenWallet(member().id).balance:0;
export function redeemItemWithToken(kind){
 const u=member();if(!u)return {ok:false,error:'로그인 후 구매할 수 있어.'};
 if(isAdmin())return {ok:false,error:'관리자 모드에선 구매토큰을 사용할 수 없어.'};
 if(kind==='premium'&&hasPremium()||kind==='scenario'&&(u.scenarioPurchased||tokenOwns(u.id,'scenario'))||kind==='stockfish'&&hasStockfish())return {ok:false,error:'이미 구매한 상품이야.'};
 const result=redeemPurchaseToken(u.id,kind);
 if(result.ok)changed();
 return result;
}
export function consumeTrial(){
 const u=member();if(!u)return {ok:false,message:'회원 가입이나 로그인이 필요해.'};
 if(hasScenario()&&(premiumTier()>=1||u.scenarioPurchased||tokenOwns(u.id,'scenario')))return {ok:true};
 if(u.trialUsed)return {ok:false,message:'무료 다운로드 1회를 사용했어. 설정 → 구매목록에서 시나리오 에디터를 모의 구매해 줘.'};
 u.trialUsed=true;if(!persist()){u.trialUsed=false;return {ok:false,message:'체험 기록 저장 실패'};}changed();return {ok:true};
}
// Local-only coupons. The public GitHub Pages source is NOT a secure payment or identity system.
export function redeemGameCoupon(code){
 const u=member();
 if(!u)return {ok:false,message:'쿠폰은 계정에 로그인한 뒤 사용할 수 있어.'};
 const input=String(code||'').trim();
 if(input==='Event.com12_2026')return redeemWinterCoachCoupon(u.id,input);
 if(input==='GodMyGL')return redeemGlitchPack(u.id);
 if(input==='CP2026'){
  // Wallet entries are unique: this coupon grants exactly one token per profile.
  if(!grantAchievementToken(u.id,'coupon:CP2026'))
   return {ok:false,message:'이미 사용했거나 쿠폰 기록을 저장하지 못했어.'};
  changed();
  return {ok:true,kind:'token',message:'🎟️ 구매토큰 1개를 받았어! 🪙'};
 }
 if(input==='IWANT2027pr'){
  const used=Array.isArray(u.usedCoupons)?u.usedCoupons:[];
  if(used.includes('IWANT2027pr'))return {ok:false,message:'이 계정에서 이미 사용한 쿠폰이야.'};
  if(hasPremium())return {ok:false,message:'이미 Premium이 해금된 계정이야.'};
  const previousPremium=u.premium;
  u.premium=true;u.usedCoupons=[...used,'IWANT2027pr'];
  if(!persist()){
   u.premium=previousPremium;u.usedCoupons=used;
   return {ok:false,message:'쿠폰 기록을 저장하지 못했어.'};
  }
  changed();
  return {ok:true,kind:'premium',message:'💎 In Premium이 해금됐어!'};
 }
 return {ok:false,message:'유효하지 않은 쿠폰 코드야.'};
}
export function mockBuy(kind){
 const u=member();if(!u||!['scenario','premium','stockfish','platinum','diamond','scenarioReview','avatarPack'].includes(kind))return false;
 if(kind==='avatarPack'){
  if(ownsAvatarPack())return false;
  const previous=u.avatarPackPurchased;u.avatarPackPurchased=true;
  if(!persist()){if(previous===undefined)delete u.avatarPackPurchased;else u.avatarPackPurchased=previous;return false;}
  changed();return true;
 }
 if(kind==='platinum'&&premiumTier()<1)return false;
 if(kind==='diamond'&&premiumTier()<2)return false;
 if(kind==='platinum')u.platinumPremium=true;
 if(kind==='diamond'){
  u.diamondPremium=true;
  grantAchievementToken(u.id,'premium:diamond-once');
 }
 if(kind==='scenarioReview')u.scenarioReviewPurchased=true;
 if(kind==='scenario')u.scenarioPurchased=true;
 if(kind==='premium')u.premium=true;
 if(kind==='stockfish')u.stockfishPurchased=true;
 const ok=persist();if(ok)changed();return ok;
}
export function setAvatar(data){
 const u=member();if(!u||!hasPremium()||typeof data!=='string'||!data.startsWith('data:image/png;base64,')||data.length>300000)return false;
 const collection=uploadedAvatars(u).slice();
 if(!canAppendAvatar(u,premiumTier(),data))return false;
 if(!collection.includes(data))collection.push(data);
 const before=u.avatar,old=u.avatarLibrary,oldPreset=u.avatarPreset;
 u.avatar=data;u.avatarLibrary=collection;u.avatarPreset='';
 if(!persist()){u.avatar=before;u.avatarLibrary=old;u.avatarPreset=oldPreset;return false;}
 changed();return true;
}
export function restoreChessBackupProfile(fields){
 const u=member();if(!u||!fields||typeof fields!=='object'||Array.isArray(fields))return false;
 const allowed=['name','avatar','avatarLibrary','avatarPreset','avatarPackPurchased','trialUsed','scenarioPurchased','scenarioReviewPurchased','scenarioReviewUsed','postgameRvcUsed','premium','platinumPremium','diamondPremium','stockfishPurchased','usedCoupons'];
 const copy={...u};
 for(const k of allowed){
  if(!(k in fields))continue;
  const value=fields[k];
  if(k==='name'&&typeof value==='string'&&value.length>=1&&value.length<=24)copy.name=value;
  else if(k==='avatar'&&typeof value==='string'&&value.length<=300000)copy.avatar=value;
  else if(k==='avatarLibrary'&&Array.isArray(value)&&value.length<=20&&value.every(v=>typeof v==='string'&&v.length<=300000))copy.avatarLibrary=value;
  else if(k==='avatarPreset'&&typeof value==='string'&&(value===''||[...availableAvatarIds(4,true),...availableAvatarIds(3)].includes(value)))copy.avatarPreset=value;
  else if(k==='usedCoupons'&&Array.isArray(value)&&value.length<=100&&value.every(v=>typeof v==='string'&&v.length<=80))copy.usedCoupons=value;
  else if(!['name','avatar','avatarLibrary','avatarPreset','usedCoupons'].includes(k)&&typeof value==='boolean')copy[k]=value;
 }
 const previous={...u};
 Object.assign(u,copy);
 if(!persist()){Object.assign(u,previous);return false;}
 changed();return true;
}
export function selectAvatar(index){
 const u=member(),list=uploadedAvatars(u);
 if(!u||!hasPremium()||!list[index])return false;
 const old=u.avatar,oldPreset=u.avatarPreset;u.avatar=list[index];u.avatarPreset='';
 if(!persist()){u.avatar=old;u.avatarPreset=oldPreset;return false;}changed();return true;
}
export function selectPresetAvatar(id){
 const u=member();if(!u||!avatarChoices().includes(id))return false;
 const previous=u.avatarPreset;u.avatarPreset=id;
 if(!persist()){u.avatarPreset=previous;return false;}changed();return true;
}
export function rename(next){
 const u=member();if(!u||!hasPremium())return 'In Premium 기능이야.';
 const name=String(next||'').trim();
 if(name.length<1||name.length>24||/[<>\x00-\x1f]/.test(name))return '이름을 1~24자로 적어 줘.';
 if(state.users.some(x=>x.id!==u.id&&x.name===name))return '이미 등록된 이름이야.';
 const prev=u.name;u.name=name;if(!persist()){u.name=prev;return '저장 공간이 부족해.';}changed();return '';
}
export function switchToAdminProfile() {
 const currentUser=member();
 if(!currentUser)return false;
 const backupKey='jiho-chess-before-admin-profile';
 if(currentUser.id!=='jiho-premium-admin-local')sessionStorage.setItem(backupKey,currentUser.id);
 let profile=state.users.find(u=>u.id==='jiho-premium-admin-local');
 if(!profile){
  profile={id:'jiho-premium-admin-local',name:'지호-프리미엄 관리자',trialUsed:false,scenarioPurchased:true,premium:true,avatar:''};
  state.users.push(profile);
 }
 state.current=profile.id;
 if(!persist())return false;
 // Activate the local admin flag before notifying other UI modules. Otherwise
 // appearance/glitch controls briefly see the admin profile as a normal user.
 localStorage.setItem(ADMIN,'yes');
 changed();
 return true;
}
export function leaveAdminProfile(){
 if(member()?.id!=='jiho-premium-admin-local')return;
 const old=sessionStorage.getItem('jiho-chess-before-admin-profile');
 if(old&&state.users.some(u=>u.id===old)){state.current=old;persist();localStorage.removeItem(ADMIN);changed();}
 sessionStorage.removeItem('jiho-chess-before-admin-profile');
}
export function logout(){
 githubLogout();
 state.current=null;localStorage.removeItem(ADMIN);persist();changed();openAccount('login');
}
function connectGithubProfile(profile){
 const id='github-'+profile.id;
 let account=state.users.find(u=>u.id===id);
 if(!account){
  account={id,name:profile.login,trialUsed:false,scenarioPurchased:false,premium:false,avatar:''};
  state.users.push(account);
 }
 account.githubId=profile.id;
 account.githubLogin=profile.login;
 // Display GitHub name by default; preserve a nickname the user changed intentionally.
 if(!account.premium || !account.name)account.name=profile.login;
 state.current=id;localStorage.removeItem(ADMIN);
 if(!persist())throw Error('GitHub 계정의 로컬 데이터를 저장하지 못했어.');
 changed();
 if(overlay){overlay.style.display='none';render('profile');}
}

function say(txt){const x=document.getElementById('accountMessage');if(x)x.textContent=txt;}
function render(mode='signup'){
 if(!overlay)return;const u=member(),p=document.getElementById('accountPanel');if(!p)return;
 if(mode==='profile'&&u){
  p.innerHTML='<h2>👤 계정</h2><div id="accountAvatarShow" style="margin:10px 0"></div><p>이름: <b id="profileName"></b></p><p>시나리오 무료 다운로드: <b id="trialCount"></b></p><div class="account-lock"><h3>🎓 내 Elo</h3><p><strong id="profileElo">1250</strong> Elo · JIHO CHESS LAB 자체 추정치</p><p id="profileEloGames">Coach 평가 완료 대국: 0판</p><p>내 Elo는 대국 → Coach → Elo 평가에서 측정해. 공식 FIDE 레이팅은 아니야.</p></div><p>🪙 구매토큰: <b id="profileTokenBalance">0</b>개</p><p class="account-warning">이 기기에서만 사용하는 프로필이야. 실제 로그인 인증이 아니므로 다른 기기와 자동 동기화되지 않아.</p><div class="account-lock" id="premiumFields"></div><div class="account-lock"><label for="accountUserLanguage" id="accountUserLanguageLabel">🌍 사용자 언어</label><select id="accountUserLanguage" aria-label="사용자 언어" style="width:100%;padding:11px;border:1px solid #58728c;border-radius:9px;background:#0d1a29;color:#fff"></select><p id="accountLanguageNote">언어 설정은 이 기기의 현재 계정에 저장돼.</p></div><div class="account-lock"><h3>☁️ CloudSave</h3><p>내 기보·Elo·이벤트 진행 상황을 백업해. 아이폰에서는 파일 공유창에서 iCloud Drive에 저장할 수 있어. 서버 자동 동기화는 아직 지원하지 않아.</p><button id="accountCloudSave">☁️ CloudSave 저장하기</button></div><button id="accountShop">🛒 구매목록</button><button id="accountLogout">로그아웃</button><button id="accountClose">닫기</button><p id="accountMessage"></p>';
  document.getElementById('profileName').textContent=u.name;
  document.getElementById('trialCount').textContent=u.trialUsed?'사용 완료':'1회 남음';
  const eloRecord=getEloRecord();
  document.getElementById('profileElo').textContent=String(eloRecord.elo);
  document.getElementById('profileEloGames').textContent='Coach 평가 완료 대국: '+eloRecord.games+'판';
  document.getElementById('profileTokenBalance').textContent=String(purchaseTokenBalance());
  const language=languageFor(u.id);
  const languageText=language;
  const selector=document.getElementById('accountUserLanguage');
  optionsInto(selector,language);
  document.getElementById('accountUserLanguageLabel').textContent=translate(languageText,'language');
  document.getElementById('accountLanguageNote').textContent=translate(languageText,'languageNote');
  selector.onchange=()=>{
   if(!setLanguage(u.id,selector.value)){say('언어를 저장하지 못했어.');selector.value=languageFor(u.id);return;}
   render('profile');
  };
  document.getElementById('accountShop').textContent=translate(languageText,'shop');
  document.getElementById('accountLogout').textContent=translate(languageText,'logout');
  document.getElementById('accountClose').textContent=translate(languageText,'close');
  // Localize the key account headings without altering saved names or ratings.
  const words={
   ko:{account:'👤 계정',name:'이름: ',trial:'시나리오 무료 다운로드: ',rating:'🎓 내 Elo',token:'🪙 구매토큰: '},
   en:{account:'👤 Account',name:'Name: ',trial:'Free scenario download: ',rating:'🎓 My Elo',token:'🪙 Purchase tokens: '},
   es:{account:'👤 Cuenta',name:'Nombre: ',trial:'Descarga gratis de escenarios: ',rating:'🎓 Mi Elo',token:'🪙 Fichas de compra: '},
   ja:{account:'👤 アカウント',name:'名前: ',trial:'シナリオ無料ダウンロード: ',rating:'🎓 自分のElo',token:'🪙 購入トークン: '},
   de:{account:'👤 Konto',name:'Name: ',trial:'Kostenloser Szenario-Download: ',rating:'🎓 Meine Elo',token:'🪙 Kauftoken: '}
  }[languageText]||{};
  const headline=p.querySelector('h2');
  if(headline)headline.textContent=words.account;
  const nameLabel=document.getElementById('profileName')?.parentElement;
  if(nameLabel?.firstChild?.nodeType===3)nameLabel.firstChild.textContent=words.name;
  const trialLabel=document.getElementById('trialCount')?.parentElement;
  if(trialLabel?.firstChild?.nodeType===3)trialLabel.firstChild.textContent=words.trial;
  const ratingTitle=document.getElementById('profileElo')?.closest('.account-lock')?.querySelector('h3');
  if(ratingTitle)ratingTitle.textContent=words.rating;
  const tokenLabel=document.getElementById('profileTokenBalance')?.parentElement;
  if(tokenLabel?.firstChild?.nodeType===3)tokenLabel.firstChild.textContent=words.token;
  const avatar=document.getElementById('accountAvatarShow');
  const image=resolveAvatar(u,premiumTier(),ownsAvatarPack());
  if(image){const img=document.createElement('img');img.src=image;img.alt='프로필 이미지';img.style.cssText='width:70px;height:70px;border-radius:50%;object-fit:cover';avatar.append(img);}
  const premium=document.getElementById('premiumFields');
  if(hasPremium()){
   premium.innerHTML='<h3>✨ '+premiumTierName()+'</h3><label for="avatarFile">프로필 이미지 변경</label><input id="avatarFile" type="file" accept="image/*"><label for="newNickname">이름 바꾸기</label><input id="newNickname" maxlength="24" placeholder="새 이름"><button id="renameSubmit">이름 변경</button>';
   const av=document.createElement('p');av.textContent='저장된 프로필 사진 '+uploadedAvatars(u).length+'/'+avatarLimit()+'개';
   premium.append(av);
   for(const [i,data] of uploadedAvatars(u).entries()){
    const button=document.createElement('button');button.textContent='사진 '+(i+1)+' 사용';button.onclick=()=>{if(selectAvatar(i))render('profile');};premium.append(button);
   }
   document.getElementById('renameSubmit').onclick=()=>{const e=rename(document.getElementById('newNickname').value);if(e)say(e);else render('profile');};
   document.getElementById('avatarFile').onchange=e=>{
    const f=e.target.files?.[0];if(!f)return;
    if(uploadedAvatars(u).length>=avatarLimit()){say('프로필 사진 등록 한도에 도달했어.');return;}
    if(!f.type.startsWith('image/')||f.size>10000000){say('10MB 이하의 이미지를 선택해 줘.');return;}
    const img=new Image(),url=URL.createObjectURL(f);
    img.onload=()=>{
     const cv=document.createElement('canvas');cv.width=cv.height=128;
     const ctx=cv.getContext('2d');
     const size=Math.min(img.naturalWidth,img.naturalHeight);
     ctx.drawImage(img,(img.naturalWidth-size)/2,(img.naturalHeight-size)/2,size,size,0,0,128,128);
     URL.revokeObjectURL(url);
     if(setAvatar(cv.toDataURL('image/png')))render('profile');else say('이미지 저장에 실패했어.');
    };
    img.onerror=()=>{URL.revokeObjectURL(url);say('이미지를 읽을 수 없어.');};img.src=url;
   };
  }else premium.innerHTML='<h3>✨ In Premium 🔒</h3><p>이름 바꾸기와 이미지 업로드는 구매목록에서 Premium을 모의 구매하면 열려.</p>';
  const choices=avatarChoices();
  if(choices.length){
   const gallery=document.createElement('div');gallery.className='account-lock';gallery.style.cssText='display:flex;flex-wrap:wrap;gap:6px';
   const heading=document.createElement('h3');heading.textContent='기본 및 구매 프로필 사진';heading.style.width='100%';gallery.append(heading);
   for(const id of choices){const button=document.createElement('button');button.type='button';button.style.padding='4px';button.setAttribute('aria-label','프로필 사진 선택 '+id.split(':')[1]);button.setAttribute('aria-pressed',String(u.avatarPreset===id));const thumb=document.createElement('img');thumb.src=avatarArt(id);thumb.alt='';thumb.style.cssText='display:block;width:48px;height:48px;border-radius:50%';button.append(thumb);button.onclick=()=>{if(selectPresetAvatar(id))render('profile');else say('저장에 실패했어.');};gallery.append(button);}
   premium.after(gallery);
  }
  if(githubAuthEnabled()){
   const switchButton=document.createElement('button');
   switchButton.textContent=u.id.startsWith('github-')?'🐙 GitHub 계정 재인증':'🐙 GitHub 계정으로 전환';
   switchButton.onclick=()=>{if(!githubStartLogin())say('GitHub 로그인을 시작하지 못했어.');};
   document.getElementById('accountShop').before(switchButton);
  }
  document.getElementById('accountCloudSave').onclick=()=>{close();window.dispatchEvent(new Event('jiho-cloudsave-open'));};
  document.getElementById('accountShop').onclick=()=>render('purchases');
  document.getElementById('accountLogout').onclick=logout;
  document.getElementById('accountClose').onclick=close;return;
 }
 if(mode==='purchases'&&u){
  p.innerHTML='<h2>🛒 구매목록</h2><p>🪙 보유 구매토큰: <b id="shopTokenBalance">0</b>개</p><p>업적 하나를 해금하면 토큰 1개! 토큰 1개로 상품 하나를 무료 해금할 수 있어.</p><div class="account-lock"><h3>🤖 Stockfish 대국 + Coach Elo 평가</h3><p>두 모드를 함께 영구 해금해.</p><button id="buyStockfish"></button><button id="tokenStockfish"></button></div><div class="account-lock"><h3>🧩 시나리오 에디터 다운로드</h3><p id="scenarioState"></p><button id="buyScenario"></button><button id="tokenScenario"></button></div><div class="account-lock"><h3>✨ In Premium</h3><p>프로필 사진 업로드·이름 변경</p><button id="buyPremium"></button><button id="tokenPremium"></button></div><p class="account-warning">실제 결제는 없어. 모든 일반 구매 버튼은 0원 모의 구매야. 구매토큰은 이 게임에서만 사용하며 현금 가치가 없어.</p><button id="purchaseBack">← 계정으로</button><button id="accountClose">닫기</button><p id="accountMessage"></p>';
  document.getElementById('scenarioState').textContent=u.trialUsed?'무료 다운로드 1회 사용 완료':'무료 다운로드 1회 남음';
  document.getElementById('shopTokenBalance').textContent=String(purchaseTokenBalance());
  const z=document.getElementById('buyStockfish');
  z.textContent=hasStockfish()?'✅ Stockfish 해금 완료':'🛒 Stockfish 모의 구매 · 0원';
  z.disabled=hasStockfish();
  z.onclick=()=>{if(mockBuy('stockfish'))render('purchases');else say('저장에 실패했어.');};
  for(const [kind,label] of [['stockfish','Stockfish'],['scenario','시나리오 에디터'],['premium','In Premium']]){
   const button=document.getElementById('token'+kind[0].toUpperCase()+kind.slice(1));
   const owned=kind==='stockfish'?hasStockfish():kind==='scenario'?!!u.scenarioPurchased||tokenOwns(u.id,'scenario'):hasPremium();
   button.textContent=owned?'✅ 해금 완료':'🪙 토큰 1개로 '+label+' 무료 해금';
   button.disabled=owned||purchaseTokenBalance()<1||isAdmin();
   button.onclick=()=>{
    const result=redeemItemWithToken(kind);
    if(result.ok)render('purchases');
    else say(result.error||'구매토큰을 사용할 수 없어.');
   };
  }
  const s=document.getElementById('buyScenario'),v=document.getElementById('buyPremium');
  s.textContent=u.scenarioPurchased||tokenOwns(u.id,'scenario')?'✅ 시나리오 구매 완료':'🤑 무료 모의 구매하기';
  s.disabled=!!u.scenarioPurchased||tokenOwns(u.id,'scenario');s.onclick=()=>{if(mockBuy('scenario'))render('purchases');else say('저장에 실패했어.');};
  v.textContent=hasPremium()?'✅ Premium 구매 완료':'🤑 Premium 무료 모의 구매';
  v.disabled=hasPremium();v.onclick=()=>{if(mockBuy('premium'))render('purchases');else say('저장에 실패했어.');};
  const extras=document.createElement('div');extras.className='account-lock';
  extras.innerHTML='<h3>👑 Premium 단계 업그레이드</h3><p>Premium: 기본 사진 3장 · 사진 등록 15장 · 시나리오 에디터 · 이름 변경 · 분석 8</p><p>Platinum Premium: 기본 사진 5장 · 사진 등록 15장 · 제리 · 분석 10, 12</p><p>Diamond Premium: 기본 사진 5장 · 사진 등록 15장 · 분석 13, 15 · RVC 무제한 · 구매토큰 1개</p><p>관리자 Premium: 기본 사진 10장 · 사진 등록 20장 · 모든 구매 항목 · 글리치 세트 · 분석 17, 20 · 관리자 도구</p><p id="tierCurrent"></p><button id="buyPlatinum"></button><button id="buyDiamond"></button><h3>🔍 시나리오 리뷰 무제한</h3><p>기본 1회 체험 후 무제한 분석을 해금해. Diamond Premium 및 관리자는 자동 포함이야.</p><button id="buyScenarioReview"></button>';
  document.getElementById('purchaseBack').before(extras);
  const pack=document.createElement('div');pack.className='account-lock';
  const packTitle=document.createElement('h3');packTitle.textContent='프로필 사진 세트 · 7장';pack.append(packTitle);
  const packNote=document.createElement('p');packNote.textContent='일반 회원도 구매 후 전용 사진 7장을 사용할 수 있어. 직접 사진 등록은 Premium부터 가능해.';pack.append(packNote);
  const packBuy=document.createElement('button');packBuy.textContent=ownsAvatarPack()?'프로필 사진 세트 구매 완료':'프로필 사진 세트 무료 모의 구매';packBuy.disabled=ownsAvatarPack();packBuy.onclick=()=>{if(mockBuy('avatarPack'))render('purchases');else say('저장에 실패했어.');};pack.append(packBuy);extras.before(pack);
  document.getElementById('tierCurrent').textContent='현재 등급: '+premiumTierName();
  for(const [key,kind,level,label] of [['buyPlatinum','platinum',2,'Platinum Premium'],['buyDiamond','diamond',3,'Diamond Premium']]){
   const btn=document.getElementById(key);
   btn.disabled=premiumTier()>=level||premiumTier()<level-1;
   btn.textContent=premiumTier()>=level?'✅ '+label+' 해금 완료:':premiumTier()<level-1?'🔒 이전 Premium부터 해금':'🛒 '+label+' 모의 구매 · 0원';
   btn.onclick=()=>{if(mockBuy(kind))render('purchases');else say('선행 등급이 필요하거나 저장하지 못했어.');};
  }
  const reviewBtn=document.getElementById('buyScenarioReview');
  reviewBtn.disabled=hasScenarioReviewUnlimited();
  reviewBtn.textContent=hasScenarioReviewUnlimited()?'✅ 시나리오 RVC 무제한 해금 완료':'🛒 시나리오 RVC 무제한 모의 구매 · 0원';
  reviewBtn.onclick=()=>{if(mockBuy('scenarioReview'))render('purchases');else say('저장 실패');};
    document.getElementById('purchaseBack').onclick=()=>render('profile');
  document.getElementById('accountClose').onclick=close;return;
 }
 if(githubAuthEnabled()){
   p.innerHTML='<h2>♟️ JIHO CHESS LAB</h2><p>GitHub 계정으로 로그인하면 별도의 게임 회원가입이 필요 없어.</p><div class="account-lock"><h3>🐙 GitHub 계정 로그인</h3><button class="primary" id="githubSecureLogin">GitHub 공식 로그인으로 계속</button><button id="githubSecureSignup">GitHub 계정이 없다면 회원가입</button><p class="account-warning">비밀번호는 GitHub 공식 사이트에만 입력해. 게임은 로그인된 계정의 공개 사용자 이름과 ID만 확인해.</p></div><p id="accountMessage" role="alert"></p>';
   document.getElementById('githubSecureLogin').onclick=()=>{if(!githubStartLogin())say('인증 서버에 연결하지 못했어.');};
   document.getElementById('githubSecureSignup').onclick=()=>window.open('https://github.com/signup','_blank','noopener,noreferrer');
   return;
 }
  p.innerHTML='<h2>♟️ JIHO CHESS LAB</h2><p>처음 방문했어? 이름을 등록해야 게임을 시작할 수 있어!</p><nav class="account-tabs"><button id="tabSignup">회원 가입</button><button id="tabLogin">로그인</button></nav><label for="accountName">이름</label><input id="accountName" maxlength="24" autocomplete="nickname" placeholder="이름을 입력해 줘"><button id="accountSubmit"></button><p class="account-warning">이름만 입력하는 로컬 계정이야. 비밀번호가 없으므로 다른 사람이 같은 기기에서 같은 이름으로 로그인할 수 있어. 개인정보를 입력하지 마.</p><p id="accountMessage" role="alert"></p>';
 const b=document.getElementById('accountSubmit');b.textContent=mode==='login'?'로그인':'회원 가입';
 const githubPanel=document.createElement('div');
 githubPanel.className='account-lock';
 githubPanel.innerHTML='<h3>🐙 GitHub 계정</h3><p>GitHub 계정이 있으면 로그인해 줘. 없다면 GitHub 회원가입이 필요해.</p><button id="githubLoginButton">GitHub 로그인 페이지 열기</button><button id="githubSignupButton">GitHub 계정 없음 · 회원가입 필요</button><p class="account-warning">GitHub에서 로그인해도 이 게임의 실제 로그인으로 연결되려면 OAuth 서버 설정이 필요해. 그 전까지 기존 기기 내 계정 기능은 유지돼.</p>';
 p.insertBefore(githubPanel,p.querySelector('nav'));
 document.getElementById('githubLoginButton').onclick=()=>window.open('https://github.com/login','_blank','noopener,noreferrer');
 document.getElementById('githubSignupButton').onclick=()=>window.open('https://github.com/signup','_blank','noopener,noreferrer');
 document.getElementById('tabSignup').onclick=()=>render('signup');
 document.getElementById('tabLogin').onclick=()=>render('login');
 const submit=()=>{
  const name=String(document.getElementById('accountName').value||'').trim();
  if(name.length<1||name.length>24||/[<>\x00-\x1f]/.test(name)){say('이름을 1~24자로 입력해 줘.');return;}
  if(mode==='signup'){
   if(state.users.some(u=>u.name===name)){say('이미 등록된 이름이야. 로그인해 줘.');return;}
   const u={id:'local-'+Date.now()+'-'+Math.floor(Math.random()*100000),name,trialUsed:false,scenarioPurchased:false,premium:false,avatar:''};
   state.users.push(u);state.current=u.id;
  }else{
   const u=state.users.find(u=>u.name===name);
   if(!u){say('등록된 이름이 없어. 회원가입부터 해 줘.');return;}state.current=u.id;
  }
  localStorage.removeItem(ADMIN);
  if(!persist()){say('계정을 저장하지 못했어.');return;}
  changed();close();
 };
 b.onclick=submit;document.getElementById('accountName').onkeydown=e=>{if(e.key==='Enter')submit();};
}
function close(){if(!member()){render('signup');return;}overlay.style.display='none';}
export function openAccount(view='profile'){if(!overlay)return;overlay.style.display='flex';render(member()?view:'signup');}
export function initAccount(handler){
 changeHandler=handler;
 const css=document.createElement('style');
 css.textContent=`.account-overlay{position:fixed;z-index:999999;inset:0;display:flex;align-items:center;justify-content:center;background:#020916e9;padding:14px}
 .account-panel{background:#182638;color:#f3f9fc;border:1px solid #4a5e77;border-radius:17px;padding:22px;width:min(100%,460px);max-height:88dvh;overflow-y:auto;box-shadow:0 14px 60px #0008}
 .account-panel h2{margin:0 0 15px;font-size:21px}.account-panel p{font-size:13px;color:#b5c6d7;line-height:1.65}.account-panel label{display:block;font-size:13px;margin:8px 0 3px}
 .account-panel input:not([type=file]){display:block;width:100%;padding:12px;border:1px solid #54667c;border-radius:9px;background:#0d1a29;color:#f4faff;margin:8px 0 14px}
 .account-panel input[type=file]{max-width:100%;font-size:12px;margin:8px 0 12px}
 .account-panel button{padding:11px 13px;margin:4px;border:1px solid #58728c;border-radius:10px;color:#eefbf6;background:#285640;cursor:pointer;font-weight:700}
 .account-panel button:disabled{opacity:.45;cursor:default}.account-tabs{display:flex;gap:8px;margin:10px 0}
 .account-warning{padding:12px;border:1px solid #83643f;border-radius:10px;background:#433425;color:#f3dbbd!important}
 .account-lock{padding:13px;margin:13px 0;border:1px solid #43566a;border-radius:10px;background:#223348}#accountMessage{color:#ffd79d}`;
 document.head.append(css);
 if(githubAuthEnabled()&&String(state.current||'').startsWith('github-')){
  // A saved display name alone never constitutes a valid GitHub login.
  state.current=null;persist();
 }
  overlay=document.createElement('div');overlay.className='account-overlay';
 overlay.innerHTML='<section class="account-panel" id="accountPanel" role="dialog" aria-modal="true" aria-label="회원 가입 / 로그인"></section>';
 document.body.append(overlay);render(member()?'profile':'signup');
 if(member())overlay.style.display='none';handler?.(member());
 if(githubAuthEnabled()){
  githubRestoreSession().then(profile=>{
   if(profile)connectGithubProfile(profile);
   else if(!member())render('signup');
  }).catch(error=>{
   if(!member())render('signup');
   say('GitHub 로그인 확인 실패: '+error.message);
  });
 }
 return {open:openAccount,current:member,isRegistered:()=>!!member()};
}
