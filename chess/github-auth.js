// GitHub OAuth client for JIHO CHESS LAB.
// This module never receives a GitHub password or GitHub access token.
// The short-lived opaque session is kept in sessionStorage, not localStorage.
const API_BASE=''; // Set this to your deployed Cloudflare Worker URL, e.g. https://jiho-auth.example.workers.dev
const STORAGE_KEY='jiho-chess-github-session';
const NONCE_KEY='jiho-chess-github-oauth-nonce';
let identity=null;
export function githubAuthEnabled(){return /^https:\/\/[^/]+$/.test(API_BASE);}
export function githubIdentity(){return identity;}
export function githubLogout(){
  identity=null;
  try{sessionStorage.removeItem(STORAGE_KEY);sessionStorage.removeItem(NONCE_KEY);}catch{}
}
export function githubStartLogin(){
  if(!githubAuthEnabled())return false;
  const nonce=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');
  try{sessionStorage.setItem(NONCE_KEY,nonce);}catch{return false;}
  location.assign(API_BASE+'/auth/start?nonce='+encodeURIComponent(nonce));
  return true;
}
function extractCallback(){
 const fragment=new URLSearchParams(location.hash.replace(/^#/,''));
 if(!fragment.has('gh_session')&&!fragment.has('gh_error'))return '';
 const session=fragment.get('gh_session')||'';
 const nonce=fragment.get('gh_nonce')||'';
 const error=fragment.get('gh_error')||'';
 // Immediately clear the fragment so it does not linger in the address bar.
 history.replaceState(null,'',location.pathname+location.search);
 const expected=sessionStorage.getItem(NONCE_KEY);
 sessionStorage.removeItem(NONCE_KEY);
 if(error)throw Error('GitHub 로그인 취소 또는 실패 ('+error+').');
 if(!nonce||!expected||nonce!==expected||!session)throw Error('GitHub 인증 확인값이 일치하지 않아. 다시 로그인해 줘.');
 sessionStorage.setItem(STORAGE_KEY,session);
 return session;
}
export async function githubRestoreSession(){
 if(!githubAuthEnabled())return null;
 let session='';
 try{session=extractCallback()||sessionStorage.getItem(STORAGE_KEY)||'';}catch(e){githubLogout();throw e;}
 if(!session){identity=null;return null;}
 try{
  const response=await fetch(API_BASE+'/auth/me',{headers:{Authorization:'Bearer '+session},cache:'no-store'});
  if(!response.ok)throw Error('GitHub 세션이 만료됐거나 인증 서버에 연결할 수 없어 ('+response.status+').');
  const data=await response.json();
  if(!Number.isSafeInteger(data.id)||typeof data.login!=='string'||!data.login)throw Error('GitHub 계정 정보를 확인할 수 없어.');
  identity={id:data.id,login:data.login,avatar_url:data.avatar_url||''};
  return identity;
 }catch(e){githubLogout();throw e;}
}
