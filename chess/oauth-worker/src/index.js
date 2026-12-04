export { ChessLobby } from './online-lobby.js';
// Cloudflare Worker: server-side GitHub OAuth for JIHO CHESS LAB.
// Requires secrets GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, SESSION_SECRET.
// SESSION_SECRET must be a random high-entropy value. Never publish secrets.
const FRONTEND='https://sandleapt.github.io';
const RETURN_URL=FRONTEND+'/chess/';
const encoder=new TextEncoder(),decoder=new TextDecoder();
const encode=x=>btoa(String.fromCharCode(...x)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
const decode=x=>Uint8Array.from(atob(x.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-x.length%4)%4)),c=>c.charCodeAt(0));
const json=(body,status=200,origin=FRONTEND)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':origin,'Vary':'Origin','X-Content-Type-Options':'nosniff'}});
async function keyFor(env,purpose){
 const data=await crypto.subtle.digest('SHA-256',encoder.encode(purpose+':'+env.SESSION_SECRET));
 return crypto.subtle.importKey('raw',data,{name:'AES-GCM'},false,['encrypt','decrypt']);
}
async function seal(env,purpose,data){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const cypher=await crypto.subtle.encrypt({name:'AES-GCM',iv},await keyFor(env,purpose),encoder.encode(JSON.stringify(data)));
 return encode(iv)+'.'+encode(new Uint8Array(cypher));
}
async function unseal(env,purpose,token){
 if(typeof token!=='string'||token.length>10000)throw Error('invalid token');
 const [iv,cypher,...rest]=token.split('.');
 if(rest.length||!iv||!cypher)throw Error('invalid token');
 const clear=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv)},await keyFor(env,purpose),decode(cypher));
 return JSON.parse(decoder.decode(clear));
}
function redirect(url){return new Response(null,{status:302,headers:{Location:url,'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});}
const fail=code=>redirect(RETURN_URL+'#gh_error='+encodeURIComponent(code));
const githubHeaders=token=>({Authorization:'Bearer '+token,Accept:'application/vnd.github+json','User-Agent':'JIHO-CHESS-LAB'});
async function getGithubProfile(token){
 const r=await fetch('https://api.github.com/user',{headers:githubHeaders(token),cf:{cacheTtl:0}});
 if(!r.ok)throw Error('github_identity_failed');
 const data=await r.json();
 if(!Number.isSafeInteger(data.id)||!data.login)throw Error('github_identity_invalid');
 return {id:data.id,login:String(data.login),avatar_url:String(data.avatar_url||'')};
}
export default {
 async fetch(req,env){
  try{
   if(!env.GITHUB_CLIENT_ID||!env.GITHUB_CLIENT_SECRET||!env.SESSION_SECRET) return json({error:'backend_not_configured'},503);
   const url=new URL(req.url);
   const path=url.pathname;
   const callback=url.origin+'/auth/callback';
   if(path==='/online/lobby'){
    if(req.headers.get('Origin')!==FRONTEND)return json({ok:false,error:'invalid_origin'},403);
    if(req.method==='OPTIONS')return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':FRONTEND,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'}});
    if(req.method!=='POST')return json({ok:false,error:'bad_request'},405);
    if(!env.CHESS_LOBBY)return json({ok:false,error:'online_not_configured'},503);
    const authorization=req.headers.get('Authorization')||'';
    if(!authorization.startsWith('Bearer '))return json({ok:false,error:'unauthorized'},401);
    let session;
    try{session=await unseal(env,'github-session',authorization.slice(7));}catch{return json({ok:false,error:'invalid_session'},401);}
    if(!session?.token||!Number.isSafeInteger(session.userId)||session.userId<=0||!Number.isFinite(session.expires)||Date.now()>=session.expires)return json({ok:false,error:'expired_session'},401);
    if(Number(req.headers.get('Content-Length')||0)>4096)return json({ok:false,error:'bad_request'},413);
    const raw=await req.text();
    if(raw.length>4096)return json({ok:false,error:'bad_request'},413);
    let body;try{body=JSON.parse(raw);}catch{return json({ok:false,error:'bad_request'},400);}
    const lobby=env.CHESS_LOBBY.get(env.CHESS_LOBBY.idFromName('global-v1'));
    const response=await lobby.fetch('https://internal/lobby',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({actor:String(session.userId),body})});
    return json(await response.json(),response.status);
   }
   if(req.method==='OPTIONS'&&path==='/auth/me'){
    if(req.headers.get('Origin')!==FRONTEND)return new Response(null,{status:403});
    return new Response(null,{status:204,headers:{'Access-Control-Allow-Origin':FRONTEND,'Access-Control-Allow-Methods':'GET, OPTIONS','Access-Control-Allow-Headers':'Authorization','Access-Control-Max-Age':'600','Vary':'Origin'}});
   }
   if(req.method==='GET'&&path==='/auth/start'){
    const nonce=url.searchParams.get('nonce')||'';
    if(!/^[0-9a-f]{48}$/.test(nonce))return json({error:'invalid_nonce'},400);
    const verifier=encode(crypto.getRandomValues(new Uint8Array(32)));
    const challenge=encode(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(verifier))));
    const state=await seal(env,'oauth-state',{nonce,verifier,expires:Date.now()+600000});
    const auth=new URL('https://github.com/login/oauth/authorize');
    auth.searchParams.set('client_id',env.GITHUB_CLIENT_ID);
    auth.searchParams.set('redirect_uri',callback);
    auth.searchParams.set('scope','read:user');
    auth.searchParams.set('state',state);
    auth.searchParams.set('code_challenge',challenge);
    auth.searchParams.set('code_challenge_method','S256');
    // GitHub OAuth allows signups by default; the UI provides a separate signup link.
    return redirect(auth.toString());
   }
   if(req.method==='GET'&&path==='/auth/callback'){
    if(url.searchParams.get('error'))return fail('denied');
    let state;
    try{state=await unseal(env,'oauth-state',url.searchParams.get('state')||'');}catch{return fail('invalid_state');}
    if(!state?.nonce||!Number.isFinite(state.expires)||Date.now()>state.expires)return fail('expired_state');
    const code=url.searchParams.get('code')||'';
    if(!code)return fail('no_code');
    const res=await fetch('https://github.com/login/oauth/access_token',{
      method:'POST',headers:{Accept:'application/json','Content-Type':'application/json','User-Agent':'JIHO-CHESS-LAB'},
      body:JSON.stringify({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:callback,code_verifier:state.verifier})
    });
    if(!res.ok)return fail('exchange_failed');
    const tokenData=await res.json();
    if(!tokenData.access_token)return fail('exchange_denied');
    const user=await getGithubProfile(tokenData.access_token);
    const session=await seal(env,'github-session',{
      token:tokenData.access_token,userId:user.id,login:user.login,expires:Date.now()+3600000
    });
    // Fragment is not sent in HTTP requests or referrers. The frontend clears it immediately.
    return redirect(RETURN_URL+'#gh_session='+encodeURIComponent(session)+'&gh_nonce='+encodeURIComponent(state.nonce));
   }
   if(req.method==='GET'&&path==='/auth/me'){
    if(req.headers.get('Origin')!==FRONTEND)return json({error:'invalid_origin'},403);
    const authorization=req.headers.get('Authorization')||'';
    if(!authorization.startsWith('Bearer '))return json({error:'unauthorized'},401);
    let session;
    try{session=await unseal(env,'github-session',authorization.slice(7));}
    catch{return json({error:'invalid_session'},401);}
    if(!session?.token||!Number.isFinite(session.expires)||Date.now()>session.expires)return json({error:'expired_session'},401);
    try{
      const profile=await getGithubProfile(session.token);
      if(profile.id!==session.userId)return json({error:'account_mismatch'},401);
      return json(profile);
    }catch{return json({error:'github_identity_unavailable'},401);}
   }
   return json({error:'not_found'},404);
  }catch{return json({error:'server_error'},500);}
 }
};
