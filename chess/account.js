// JIHO CHESS LAB browser-local account prototype.
// Not an identity provider or paid entitlement service. Do not treat this as secure authentication.
const KEY = 'jiho-chess-local-accounts-v1';
const readStore = () => {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (data && Array.isArray(data.users)) return data;
  } catch {}
  return {users:[],current:null};
};
let state = readStore();
const save = () => { try { localStorage.setItem(KEY,JSON.stringify(state)); return true; } catch { return false; } };
const current = () => state.users.find(u => u.id === state.current) || null;
const safeText = s => String(s ?? '').trim();
let overlay = null;
let onChange = null;
function message(text) {
  const el=document.getElementById('accountMessage');
  if(el)el.textContent=text;
}
function render(mode='signup') {
  if(!overlay)return;
  const user=current();
  const panel=document.getElementById('accountPanel');
  if(!panel)return;
  if(mode==='profile' && user) {
    panel.innerHTML=`<h2>👤 내 계정</h2><p>이름: <b id="currentName"></b></p>
      <p>시나리오 무료 다운로드: <b id="trialRemain"></b></p>
      <p class="account-warning">이름만으로 사용하는 이 브라우저의 로컬 프로필이야. 다른 기기와 동기화되지 않고 비밀번호 인증도 아니야.</p>
      <button id="accountPurchases">🛒 구매목록</button>
      <div class="account-lock"><b>In Premium 🔒</b><p>프로필 이미지 업로드 및 이름 변경은 실제 프리미엄 결제 서버가 연결되면 이용할 수 있어.</p>
      <input type="file" disabled accept="image/*" aria-label="프리미엄 전용 프로필 이미지 업로드">
      <button disabled>이름 바꾸기</button></div>
      <button id="accountLogout">로그아웃</button><button id="accountClose">닫기</button>`;
    document.getElementById('currentName').textContent=user.name;
    document.getElementById('trialRemain').textContent=user.trialUsed?'사용 완료':'1회 남음';
    document.getElementById('accountPurchases').onclick=()=>render('purchases');
    document.getElementById('accountLogout').onclick=()=>{state.current=null;save();onChange?.(null);render('login');};
    document.getElementById('accountClose').onclick=close;
    return;
  }
  if(mode==='purchases'&&user) {
    panel.innerHTML=`<h2>🛒 구매목록</h2>
      <div class="account-lock"><h3>시나리오 에디터 다운로드</h3><p>무료 체험: <b id="purchaseTrial"></b></p>
      <p>추가 다운로드 구매는 결제 서버와 가격 정보가 등록되지 않아 아직 이용할 수 없어. 결제된 것처럼 처리하지 않아.</p>
      <button disabled>구매 준비 중 🔒</button></div>
      <p class="account-warning">관리자 권한과 Premium 등급은 반드시 서버에서 검증해야 하며, 이 페이지에서는 유료 권한을 판매하거나 부여하지 않아.</p>
      <button id="purchaseBack">← 내 계정</button><button id="accountClose">닫기</button>`;
    document.getElementById('purchaseTrial').textContent=user.trialUsed?'사용 완료':'1회 이용 가능';
    document.getElementById('purchaseBack').onclick=()=>render('profile');
    document.getElementById('accountClose').onclick=close;
    return;
  }
  panel.innerHTML=`<h2>♟️ JIHO CHESS LAB</h2>
    <p>게임을 이용하려면 이 기기에서 먼저 이름을 등록해 줘.</p>
    <nav class="account-tabs"><button id="tabSignup">회원 가입</button><button id="tabLogin">로그인</button></nav>
    <label for="accountName">이름</label>
    <input id="accountName" maxlength="24" autocomplete="nickname" placeholder="이름을 입력해 줘">
    <button id="accountSubmit"></button>
    <p class="account-warning">이름만 사용하는 로컬 프로필이야. 본인 확인이 되지 않으므로 다른 사람도 같은 이름으로 접근할 수 있어. 개인정보나 진짜 비밀번호는 쓰지 마.</p>
    <p id="accountMessage" role="status"></p>`;
  const submit=document.getElementById('accountSubmit');
  submit.textContent=mode==='login'?'로그인':'회원 가입';
  document.getElementById('tabSignup').onclick=()=>render('signup');
  document.getElementById('tabLogin').onclick=()=>render('login');
  submit.onclick=()=>{
    const name=safeText(document.getElementById('accountName').value);
    if(name.length<2||name.length>24){message('이름을 2~24자로 입력해 줘.');return;}
    if(mode==='signup'){
      if(state.users.some(u=>u.name===name)){message('이미 등록된 이름이야. 로그인을 눌러 줘.');return;}
      const id='local-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      state.users.push({id,name,trialUsed:false});state.current=id;
    }else{
      const user=state.users.find(u=>u.name===name);
      if(!user){message('등록된 이름이 없어. 회원 가입부터 해 줘.');return;}
      state.current=user.id;
    }
    if(!save()){message('이 브라우저에 계정을 저장할 수 없어. Safari 저장공간을 확인해 줘.');return;}
    onChange?.(current());close();
  };
}
function close() {
  if(!current()){render('signup');return;}
  overlay.style.display='none';
}
export function initAccount(handler) {
  onChange=handler;
  const css=document.createElement('style');
  css.textContent=`.account-overlay{position:fixed;z-index:999999;inset:0;display:flex;align-items:center;justify-content:center;background:#020916e8;padding:14px}
    .account-panel{background:#182638;color:#f3f9fc;border:1px solid #4a5e77;border-radius:17px;padding:22px;width:min(100%,460px);max-height:88dvh;overflow-y:auto;box-shadow:0 14px 60px #0008}
    .account-panel h2{margin:0 0 15px;font-size:21px}.account-panel p{font-size:13px;color:#b5c6d7;line-height:1.65}
    .account-panel label{font-size:13px}.account-panel input:not([type=file]){display:block;width:100%;padding:12px;border:1px solid #54667c;border-radius:9px;background:#0d1a29;color:#f4faff;margin:8px 0 14px}
    .account-panel button{padding:11px 13px;margin:4px;border:1px solid #58728c;border-radius:10px;color:#eefbf6;background:#285640;cursor:pointer;font-weight:700}
    .account-panel button:disabled{opacity:.45;cursor:default}.account-tabs{display:flex;gap:8px;margin:10px 0}.account-warning{padding:12px;border:1px solid #83643f;border-radius:10px;background:#433425;color:#f3dbbd!important}
    .account-lock{padding:13px;margin:13px 0;border:1px solid #43566a;border-radius:10px;background:#223348}
    #accountMessage{color:#ffd79d}`;
  document.head.append(css);
  overlay=document.createElement('div');
  overlay.className='account-overlay';
  overlay.innerHTML='<section class="account-panel" id="accountPanel" role="dialog" aria-modal="true" aria-label="계정 등록 및 로그인"></section>';
  document.body.append(overlay);
  render(current()?'profile':'signup');
  if(current())overlay.style.display='none';
  handler?.(current());
  return {open:openAccount,current:()=>current(),isRegistered:()=>!!current()};
}
export function openAccount(view='profile') {
  if(!overlay)return;
  overlay.style.display='flex';
  render(current()?view:'signup');
}
export function hasTrial(){const u=current();return !!u&&!u.trialUsed;}
export function consumeTrial(){
  const u=current();
  if(!u)return {ok:false,message:'회원 가입이나 로그인이 필요해.'};
  if(u.trialUsed)return {ok:false,message:'무료 다운로드 1회를 이미 사용했어. 설정 → 구매목록을 확인해 줘.'};
  u.trialUsed=true;
  if(!save()){u.trialUsed=false;return {ok:false,message:'다운로드 사용 기록 저장 실패'};}
  onChange?.(u);
  return {ok:true};
}
export function member(){return current();}
