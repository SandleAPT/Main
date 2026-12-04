// Device-local account gate. This is not server authentication.
// Never store, return, export or log plaintext passwords.
const VERSION=1, ITERATIONS=600000;
const encoder=()=>new TextEncoder();
const secure=()=>{if(!globalThis.crypto?.subtle||!globalThis.crypto.getRandomValues)throw new Error('crypto-unavailable');return globalThis.crypto;};
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const unhex=value=>Uint8Array.from(value.match(/../g)||[],x=>parseInt(x,16));
const random=n=>hex(secure().getRandomValues(new Uint8Array(n)));
const matches=(a,b)=>{if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let diff=0;for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i);return diff===0;};
export const normalizeLoginId=value=>String(value??'').trim().normalize('NFKC').toLowerCase();
export const validLoginId=value=>/^[\p{L}\p{N}_.-]{3,24}$/u.test(normalizeLoginId(value));
export const validPassword=value=>typeof value==='string'&&value.length>=8&&value.length<=128;
export const isLocalProfile=u=>typeof u?.id==='string'&&u.id.startsWith('local-');
export const localLoginId=u=>normalizeLoginId(u?.auth?.loginId||u?.name||'');
const normalizeRecovery=value=>String(value??'').replace(/[\s-]/g,'').toLowerCase();
async function passwordVerifier(password,salt){
 const c=secure();
 const key=await c.subtle.importKey('raw',encoder().encode(password),'PBKDF2',false,['deriveBits']);
 const bits=await c.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(salt),iterations:ITERATIONS},key,256);
 return hex(new Uint8Array(bits));
}
async function recoveryVerifier(code,salt){
 const bits=await secure().subtle.digest('SHA-256',encoder().encode('jiho-recovery-v1:'+salt+':'+normalizeRecovery(code)));
 return hex(new Uint8Array(bits));
}
const shape=a=>a?.version===VERSION&&a.iterations===ITERATIONS&&/^[0-9a-f]{32}$/.test(a.passwordSalt)&&/^[0-9a-f]{64}$/.test(a.passwordHash)&&/^[0-9a-f]{32}$/.test(a.recoverySalt)&&/^[0-9a-f]{64}$/.test(a.recoveryHash);
export async function createLocalCredentials(loginId,password){
 loginId=normalizeLoginId(loginId);
 if(!validLoginId(loginId)||!validPassword(password))throw new Error('invalid-input');
 const passwordSalt=random(16),recoverySalt=random(16),raw=random(24);
 const [passwordHash,recoveryHash]=await Promise.all([passwordVerifier(password,passwordSalt),recoveryVerifier(raw,recoverySalt)]);
 return {auth:{version:VERSION,iterations:ITERATIONS,loginId,passwordSalt,passwordHash,recoverySalt,recoveryHash},recoveryCode:raw.match(/.{6}/g).join('-')};
}
export async function verifyLocalPassword(auth,password){
 if(!shape(auth)||!validPassword(password))return false;
 return matches(await passwordVerifier(password,auth.passwordSalt),auth.passwordHash);
}
export async function verifyLocalRecovery(auth,code){
 if(!shape(auth)||!/^[0-9a-f]{48}$/.test(normalizeRecovery(code)))return false;
 return matches(await recoveryVerifier(code,auth.recoverySalt),auth.recoveryHash);
}
export const newLocalProfileId=()=> 'local-'+random(16);
const UI={
ko:{signup:'회원가입',login:'로그인',reset:'비밀번호 찾기 / 재설정',setup:'내 계정 비밀번호 설정',change:'비밀번호 변경',id:'아이디',password:'비밀번호 (8~128자)',newPassword:'새 비밀번호 (8~128자)',confirm:'비밀번호 확인',current:'현재 비밀번호',recovery:'복구 코드',back:'돌아가기',github:'GitHub 공식 로그인',local:'이 기기에서 사용하는 게임 계정',note:'이 기기의 브라우저에만 저장되는 게임 계정이야. 다른 사이트 비밀번호를 재사용하지 마. 브라우저 데이터를 지우면 계정과 복구 정보가 사라질 수 있어.',resetNote:'가입할 때 받은 복구 코드로 새 비밀번호를 설정해. 기존 비밀번호는 표시하지 않아.',idError:'아이디는 3~24자의 문자, 숫자, 점, 밑줄, 하이픈으로 입력해 줘.',pwError:'비밀번호는 8~128자로 입력해 줘.',mismatch:'비밀번호 확인이 일치하지 않아.',duplicate:'이미 사용 중인 아이디야.',invalid:'아이디 또는 비밀번호를 확인해 줘.',invalidRecovery:'아이디 또는 복구 코드가 올바르지 않아.',legacy:'기존 비밀번호 없는 계정은 이미 로그인된 상태에서 비밀번호를 설정해야 해.',failed:'저장하거나 인증하는 데 실패했어. 다시 시도해 줘.',saving:'확인 중…',codeTitle:'복구 코드를 안전한 곳에 저장해 줘!',codeNote:'이 코드는 지금만 표시돼. 비밀번호를 잊었을 때 사용하고, 다른 사람에게 알려 주지 마. 재설정하면 이전 코드는 사용할 수 없어.',done:'저장했어 · 계속하기',unavailable:'이 브라우저에서는 안전한 비밀번호 저장을 지원하지 않아.'},
en:{signup:'Sign up',login:'Log in',reset:'Forgot password / Reset',setup:'Set account password',change:'Change password',id:'Login ID',password:'Password (8–128 characters)',newPassword:'New password (8–128 characters)',confirm:'Confirm password',current:'Current password',recovery:'Recovery code',back:'Back',github:'Official GitHub login',local:'Local game account',note:'This game account is stored only in this browser on this device. Do not reuse passwords from other sites. Clearing browser data can delete the account and recovery information.',resetNote:'Use the recovery code you received at signup to set a new password. Your old password is never displayed.',idError:'Use 3–24 letters, digits, dots, underscores or hyphens.',pwError:'Enter a password of 8–128 characters.',mismatch:'Passwords do not match.',duplicate:'This login ID is already in use.',invalid:'Check your login ID or password.',invalidRecovery:'Invalid login ID or recovery code.',legacy:'A legacy passwordless account must be signed in already to set a password.',failed:'Unable to save or authenticate. Try again.',saving:'Checking…',codeTitle:'Save your recovery code in a safe place!',codeNote:'This code is shown only now. Use it if you forget your password, and never share it. Resetting your password invalidates the old code.',done:'Saved · Continue',unavailable:'Secure password storage is unavailable in this browser.'},
es:{signup:'Registrarse',login:'Iniciar sesión',reset:'Olvidé mi contraseña / Restablecer',setup:'Configurar contraseña',change:'Cambiar contraseña',id:'ID de acceso',password:'Contraseña (8–128 caracteres)',newPassword:'Nueva contraseña (8–128 caracteres)',confirm:'Confirmar contraseña',current:'Contraseña actual',recovery:'Código de recuperación',back:'Volver',github:'Inicio de sesión oficial de GitHub',local:'Cuenta local del juego',note:'Esta cuenta se guarda solo en este navegador y dispositivo. No reutilices contraseñas de otros sitios. Borrar los datos del navegador puede eliminar la cuenta y la recuperación.',resetNote:'Usa el código de recuperación del registro para crear una contraseña nueva. La anterior nunca se muestra.',idError:'Usa 3–24 letras, números, puntos, guiones bajos o guiones.',pwError:'Introduce una contraseña de 8–128 caracteres.',mismatch:'Las contraseñas no coinciden.',duplicate:'Este ID ya está en uso.',invalid:'Comprueba el ID o la contraseña.',invalidRecovery:'ID o código de recuperación incorrecto.',legacy:'Para configurar una contraseña de una cuenta antigua, debes tener la sesión iniciada.',failed:'No se pudo guardar o autenticar. Inténtalo de nuevo.',saving:'Comprobando…',codeTitle:'¡Guarda el código en un lugar seguro!',codeNote:'Este código se muestra solo ahora. Úsalo si olvidas la contraseña y no lo compartas. Al restablecerla, el código anterior deja de servir.',done:'Guardado · Continuar',unavailable:'Este navegador no admite el almacenamiento seguro de contraseñas.'},
ja:{signup:'新規登録',login:'ログイン',reset:'パスワードを忘れた / 再設定',setup:'アカウントのパスワード設定',change:'パスワード変更',id:'ログインID',password:'パスワード（8〜128文字）',newPassword:'新しいパスワード（8〜128文字）',confirm:'パスワード確認',current:'現在のパスワード',recovery:'復旧コード',back:'戻る',github:'GitHub公式ログイン',local:'端末内ゲームアカウント',note:'このアカウントはこの端末のブラウザー内だけに保存されます。他のサイトのパスワードを使い回さないでください。ブラウザーデータを消すとアカウントや復旧情報が失われる場合があります。',resetNote:'登録時の復旧コードを使って新しいパスワードを設定します。以前のパスワードは表示されません。',idError:'IDは3〜24文字の文字・数字・ピリオド・下線・ハイフンを使用してください。',pwError:'8〜128文字のパスワードを入力してください。',mismatch:'パスワードが一致しません。',duplicate:'このIDは使用済みです。',invalid:'IDまたはパスワードを確認してください。',invalidRecovery:'IDまたは復旧コードが正しくありません。',legacy:'以前のパスワードなしアカウントでは、ログイン済みの状態でパスワードを設定してください。',failed:'保存または認証に失敗しました。再試行してください。',saving:'確認中…',codeTitle:'復旧コードを安全な場所に保存してください！',codeNote:'このコードは今回のみ表示されます。パスワードを忘れたときに使用し、他人に知らせないでください。再設定後は古いコードは無効です。',done:'保存しました · 続ける',unavailable:'このブラウザーでは安全なパスワード保存を利用できません。'},
de:{signup:'Registrieren',login:'Anmelden',reset:'Passwort vergessen / Zurücksetzen',setup:'Kontopasswort festlegen',change:'Passwort ändern',id:'Anmelde-ID',password:'Passwort (8–128 Zeichen)',newPassword:'Neues Passwort (8–128 Zeichen)',confirm:'Passwort bestätigen',current:'Aktuelles Passwort',recovery:'Wiederherstellungscode',back:'Zurück',github:'Offizielle GitHub-Anmeldung',local:'Lokales Spielkonto',note:'Dieses Konto wird nur in diesem Browser auf diesem Gerät gespeichert. Verwende keine Passwörter anderer Websites erneut. Beim Löschen der Browserdaten können Konto und Wiederherstellungsdaten verloren gehen.',resetNote:'Lege mit dem Wiederherstellungscode aus der Registrierung ein neues Passwort fest. Das alte Passwort wird nie angezeigt.',idError:'Verwende 3–24 Buchstaben, Zahlen, Punkte, Unterstriche oder Bindestriche.',pwError:'Gib ein Passwort mit 8–128 Zeichen ein.',mismatch:'Die Passwörter stimmen nicht überein.',duplicate:'Diese Anmelde-ID wird bereits verwendet.',invalid:'Überprüfe Anmelde-ID oder Passwort.',invalidRecovery:'Ungültige Anmelde-ID oder ungültiger Wiederherstellungscode.',legacy:'Ein altes passwortloses Konto muss bereits angemeldet sein, um ein Passwort festzulegen.',failed:'Speichern oder Authentifizieren fehlgeschlagen. Versuche es erneut.',saving:'Wird geprüft…',codeTitle:'Speichere den Wiederherstellungscode sicher!',codeNote:'Dieser Code wird nur jetzt angezeigt. Nutze ihn bei vergessenem Passwort und teile ihn nicht. Eine Zurücksetzung macht den alten Code ungültig.',done:'Gespeichert · Weiter',unavailable:'Dieser Browser unterstützt keine sichere Passwortspeicherung.'}
};
export function mountLocalAuth(panel,{mode='login',users,profile,commit,navigate,finish,githubStart,language='ko'}){
 const w=UI[language]||UI.ko;
 const setup=mode==='setup',reset=mode==='reset',signup=mode==='signup',login=mode==='login';
 if(setup&&!isLocalProfile(profile)){navigate('profile');return;}
 const change=setup&&!!profile.auth;
 panel.replaceChildren();
 const root=document.createElement('div');root.dataset.noTranslate='true';panel.append(root);
 const add=(tag,content,where=root)=>{const el=document.createElement(tag);if(content)el.textContent=content;where.append(el);return el;};
 const heading=setup?(change?w.change:w.setup):reset?w.reset:signup?w.signup:w.login;
 add('h2','♟️ JIHO CHESS LAB · '+heading);
 const nav=add('nav','');nav.className='account-tabs';
 function button(label,handler,where=nav){const b=add('button',label,where);b.type='button';b.onclick=handler;return b;}
 if(setup)button(w.back,()=>navigate('profile'));
 else{button(w.signup,()=>navigate('signup'));button(w.login,()=>navigate('login'));button(w.reset,()=>navigate('reset'));}
 if(!setup&&githubStart){button('🐙 '+w.github,()=>githubStart(),root);}
 add('p',w.note).className='account-warning';
 if(reset)add('p',w.resetNote);
 const form=add('form','');form.noValidate=true;
 function field(name,label,type,autocomplete,max){
  const l=add('label',label,form);l.htmlFor=name;
  const input=add('input','',form);input.id=name;input.name=name;input.type=type;input.autocomplete=autocomplete;input.maxLength=max;input.required=true;
  if(type==='text'){input.autocapitalize='none';input.spellcheck=false;}
  return input;
 }
 const id=field('localAuthId',w.id,'text','username',24);
 if(setup){id.value=localLoginId(profile);id.readOnly=change;}
 const current=change?field('localAuthCurrent',w.current,'password','current-password',128):null;
 const recovery=reset?field('localAuthRecovery',w.recovery,'text','off',64):null;
 const password=field('localAuthPassword',login?w.password:w.newPassword,'password',login?'current-password':'new-password',128);
 const confirm=login?null:field('localAuthConfirm',w.confirm,'password','new-password',128);
 const submit=add('button',heading,form);submit.type='submit';
 const message=add('p','');message.id='accountMessage';message.setAttribute('role','alert');
 const say=msg=>{message.textContent=msg;};
 const alive=()=>root.isConnected&&panel.contains(root);
 const find=id=>users().find(u=>isLocalProfile(u)&&localLoginId(u)===id);
 const presentCode=code=>{
  root.replaceChildren();
  add('h2',w.codeTitle);add('p',w.codeNote);
  const output=add('code',code);output.style.cssText='display:block;white-space:normal;overflow-wrap:anywhere;user-select:all;font-size:18px;line-height:1.8;padding:12px;background:#0d1a29;border:1px solid #58728c;border-radius:8px';
  button(w.done,()=>{root.replaceChildren();finish();},root);
 };
 let pending=false;
 form.onsubmit=async e=>{
  e.preventDefault();if(pending)return;
  const loginId=normalizeLoginId(id.value),secret=password.value;
  if(!validLoginId(loginId)){say(w.idError);return;}
  if(!validPassword(secret)){say(w.pwError);return;}
  if(confirm&&secret!==confirm.value){say(w.mismatch);return;}
  let target=find(loginId);
  if(signup&&target||setup&&target&&target.id!==profile.id){say(w.duplicate);return;}
  if(login&&target&&!target.auth){say(w.legacy);return;}
  if(!signup&&!setup&&!target){say(reset?w.invalidRecovery:w.invalid);return;}
  const expected=setup?profile.auth:target?.auth;
  pending=true;submit.disabled=true;say(w.saving);
  try{
   if(login){
    const ok=await verifyLocalPassword(expected,secret);
    if(!alive())return;
    if(!ok){say(w.invalid);return;}
    if(!commit({type:'login',target,expected})){say(w.failed);return;}
    root.replaceChildren();finish();return;
   }
   if(reset){
    const ok=await verifyLocalRecovery(expected,recovery.value);
    if(!alive())return;
    if(!ok){say(w.invalidRecovery);return;}
   }
   if(change){
    const ok=await verifyLocalPassword(expected,current.value);
    if(!alive())return;
    if(!ok){say(w.invalid);return;}
   }
   const next=await createLocalCredentials(loginId,secret);
   if(!alive())return;
   if(!commit({type:signup?'signup':setup?'setup':'reset',target:setup?profile:target,expected,auth:next.auth})){say(w.failed);return;}
   password.value='';if(confirm)confirm.value='';if(current)current.value='';if(recovery)recovery.value='';
   presentCode(next.recoveryCode);
  }catch(err){if(alive())say(err?.message==='crypto-unavailable'?w.unavailable:w.failed);}
  finally{pending=false;if(alive()&&submit.isConnected)submit.disabled=false;}
 };
}
