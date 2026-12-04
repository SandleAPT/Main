// Device-local open-tab presence for JIHO CHESS LAB.
// This does not represent worldwide players; a real backend is needed for that.
export function initPresence(getMember) {
  const STORE='jiho-chess-open-tabs-v1';
  const TAB_ID='jiho-chess-tab-id-v1';
  const TTL=30000;
  const id=sessionStorage.getItem(TAB_ID)||('tab-'+Date.now()+'-'+Math.random().toString(36).slice(2));
  sessionStorage.setItem(TAB_ID,id);
  let channel=null;
  try { channel=new BroadcastChannel('jiho-chess-presence'); } catch {}
  const current=()=>getMember?.()||null;
  function all(){
    try{
      const result=JSON.parse(localStorage.getItem(STORE)||'{}');
      return result&&typeof result==='object'?result:{};
    }catch{return {};}
  }
  function save(data){
    try{localStorage.setItem(STORE,JSON.stringify(data));}catch{}
  }
  const host=document.querySelector('header');
  if(!host)return;
  const trigger=document.createElement('button');
  trigger.type='button';trigger.className='presence-trigger';
  trigger.innerHTML='🟢 <b id="presenceCount">0</b> 접속 탭';
  host.append(trigger);
  const panel=document.createElement('section');
  panel.className='presence-panel';
  panel.hidden=true;
  panel.innerHTML='<div class="presence-head"><strong>👥 지금 접속 중</strong><button id="presenceClose" type="button">✕</button></div><p>같은 Safari 브라우저 저장공간에서 열린 게임 탭만 확인할 수 있어. 전체 온라인 플레이어 수는 아니야.</p><div id="presenceList"></div><button id="presenceRefresh" type="button">↻ 새로고침</button><p><a class="presence-online" href="./online.html">♟️ 온라인 플레이어 · 대국실 열기</a></p>';
  document.body.append(panel);
  const css=document.createElement('style');
  css.textContent=`.presence-trigger{background:#1c4938;color:#c4f6dc;border:1px solid #49aa7e;border-radius:10px;padding:9px 11px;font-size:12px;cursor:pointer}
  .presence-panel[hidden]{display:none}
  .presence-panel{position:fixed;z-index:900;right:14px;top:75px;background:#142333;color:#f6fbff;box-shadow:0 15px 50px #0009;border:1px solid #476179;border-radius:15px;padding:17px;width:min(370px,calc(100vw - 28px))}
  .presence-panel p{font-size:12px;color:#b9c9d7;line-height:1.6}
  .presence-panel button{background:#2e4b5d;border:1px solid #547284;border-radius:8px;padding:8px;color:#fff}
  .presence-online{display:block;text-align:center;text-decoration:none;background:#285b49;color:#e8fff7;border:1px solid #78bfaa;border-radius:10px;padding:10px;font-weight:700}.presence-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
  .presence-entry{display:flex;justify-content:space-between;gap:8px;align-items:center;background:#22354a;border-radius:9px;padding:10px;margin:7px 0;font-size:13px}
  @media(max-width:600px){.presence-panel{top:84px}.presence-trigger{font-size:11px;padding:7px}}`;
  document.head.append(css);
  function liveData(){
    const now=Date.now();
    const data=all();
    for(const [key,val] of Object.entries(data)){
      if(!val||now-Number(val.last||0)>TTL)delete data[key];
    }
    return data;
  }
  function render(){
    const data=liveData();
    const entries=Object.entries(data).sort((a,b)=>Number(b[1].last)-Number(a[1].last));
    document.getElementById('presenceCount').textContent=String(entries.length);
    const list=document.getElementById('presenceList');
    list.replaceChildren();
    if(!entries.length){list.textContent='이 브라우저에서 활성화된 게임 탭이 없어.';return;}
    for(const [key,entry] of entries){
      const row=document.createElement('div');row.className='presence-entry';
      const name=document.createElement('span');
      // Show only a nickname supplied within this browser, no GitHub or personal identifiers.
      name.textContent='♟️ '+String(entry.name||'게스트').slice(0,24)+(key===id?' (현재 탭)':'');
      const label=document.createElement('small');label.textContent='🟢 최근 활동';
      row.append(name,label);list.append(row);
    }
  }
  function heartbeat(){
    const data=liveData(),user=current();
    if(user && document.visibilityState!=='hidden'){
      data[id]={name:user.name||'플레이어',last:Date.now()};
    }else delete data[id];
    save(data);
    channel?.postMessage('updated');
    render();
  }
  function leave(){
    const data=all();
    delete data[id];
    save(data);
    channel?.postMessage('updated');
  }
  trigger.onclick=()=>{panel.hidden=!panel.hidden;render();};
  panel.querySelector('#presenceClose').onclick=()=>{panel.hidden=true;};
  panel.querySelector('#presenceRefresh').onclick=render;
  window.addEventListener('storage',e=>{if(e.key===STORE)render();});
  channel && (channel.onmessage=render);
  window.addEventListener('jiho-account-change',heartbeat);
  document.addEventListener('visibilitychange',heartbeat);
  window.addEventListener('pagehide',leave);
  heartbeat();
  setInterval(heartbeat,10000);
}
