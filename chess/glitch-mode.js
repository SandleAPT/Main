// JIHO CHESS LAB Glitch Mode — visual-only effects and optional Stockfish MultiPV
// worst-move candidate. Never changes real chess moves, Elo or achievements.
const PREFIX='jiho-glitch-v1:';
const empty=()=>({unlocked:false,pack:false,enabled:false,glitcher:false,bossGameIds:[]});
const ADMIN_PREFS='jiho-glitch-admin-options-v1';
function readAdminPrefs(){
 try{const raw=JSON.parse(localStorage.getItem(ADMIN_PREFS)||'null');return {enabled:raw?.enabled!==false,glitcher:raw?.glitcher===true};}
 catch{return {enabled:true,glitcher:false};}
}
export function adminGlitchState(){return {unlocked:true,pack:true,...readAdminPrefs(),bossGameIds:[],adminPreview:true};}
export function getGlitchEntitlement(id,isAdmin=false){
 const state=isAdmin?adminGlitchState():glitchState(id);
 return {unlocked:state.unlocked,pack:state.pack,enabled:state.enabled,glitcher:state.glitcher};
}
export function setAdminGlitchPreference(part,value){
 if(!context?.isAdmin?.()||!['enabled','glitcher'].includes(part))return false;
 const data=readAdminPrefs();data[part]=!!value;
 try{localStorage.setItem(ADMIN_PREFS,JSON.stringify(data));window.dispatchEvent(new Event('jiho-glitch-changed'));return true;}
 catch{return false;}
}
function activeGlitchState(){
 return context?.isAdmin?.()?adminGlitchState():glitchState(context?.getMember()?.id);
}
export function glitchState(id){
 if(!id)return empty();
 try{
  const raw=JSON.parse(localStorage.getItem(PREFIX+id)||'null');
  if(!raw||typeof raw!=='object')return empty();
  return {unlocked:raw.unlocked===true,pack:raw.pack===true,enabled:raw.enabled===true,glitcher:raw.glitcher===true,bossGameIds:Array.isArray(raw.bossGameIds)?raw.bossGameIds.slice(-50):[]};
 }catch{return empty();}
}
function save(id,data){
 if(!id)return false;
 try{localStorage.setItem(PREFIX+id,JSON.stringify(data));window.dispatchEvent(new Event('jiho-glitch-changed'));return true;}catch{return false;}
}
export function unlockGlitchByMate(id,gameId){
 if(!id||!/^battle-[0-9a-f]{32}$/.test(gameId||''))return false;
 const state=glitchState(id);
 if(state.bossGameIds.includes(gameId))return false;
 state.bossGameIds.push(gameId);
 state.unlocked=true;state.enabled=true;
 return save(id,state);
}
export function redeemGlitchPack(id){
 if(!id)return {ok:false,message:'먼저 로그인해 줘.'};
 const state=glitchState(id);
 if(!state.unlocked)return {ok:false,message:'🔒 이로메리스 제리를 체크메이트해야 GodMyGL을 사용할 수 있어.'};
 if(state.pack)return {ok:false,message:'이미 이 계정에서 글리치 꾸미기를 해금했어.'};
 state.pack=true;state.enabled=true;
 return save(id,state)?{ok:true,message:'👾 글리치 보드 · 글리치 기물 · 글리처 해금!'}:{ok:false,message:'저장에 실패했어.'};
}
export function setGlitchPreference(id,part,value){
 if(!['enabled','glitcher'].includes(part)||!id)return false;
 const state=glitchState(id);
 if(!state.unlocked||(part==='glitcher'&&!state.pack))return false;
 state[part]=!!value;
 return save(id,state);
}
const css=`
#board .square.coach-hint{outline:4px solid #3b82f6!important;outline-offset:-4px}
.admin-coach-advice{border-color:#60a5fa!important}
body.jiho-glitch-pack #board{border-color:#b266f5;box-shadow:0 0 17px #b35cff77}
body.jiho-glitch-pack #board .square.light{background:linear-gradient(140deg,#8e7cce,#b7a2e9)!important}
body.jiho-glitch-pack #board .square.dark{background:linear-gradient(140deg,#1d123f,#5e277b)!important}
body.jiho-glitch-pack #board .piece,
body.jiho-glitch-pack #board .piece-image{filter:drop-shadow(2px -1px #2bf0df) drop-shadow(-2px 2px #fd4ac1)}
#board .square.jiho-glitch-temporary .piece,
#board .square.jiho-glitch-temporary .piece-image{animation:jiho-glitch-pulse .15s steps(2,end) infinite;filter:drop-shadow(4px -2px #09ffff) drop-shadow(-4px 3px #f04afa);opacity:.9}
#board .square.jiho-glitch-worst{outline:5px solid #050505!important;outline-offset:-5px;box-shadow:inset 0 0 0 8px #fffb!important}
.jiho-glitch-worst::after{content:'?';position:absolute;bottom:0;left:3px;font-weight:900;color:#fff;background:#050505;z-index:3;padding:0 4px;border-radius:4px}
.jiho-glitch-info{font-size:12px;color:#e6d4f7;margin:8px 0;line-height:1.55}
.jiho-glitch-section{padding:12px;border:1px solid #8b56ac;border-radius:12px;margin:9px 0;background:#251b35}
@keyframes jiho-glitch-pulse{0%{transform:translate(-2px,1px) skew(1deg)}50%{transform:translate(2px,-1px) skew(-2deg)}100%{transform:translate(-1px,1px)}}
@media(prefers-reduced-motion:reduce){#board .square.jiho-glitch-temporary .piece,#board .square.jiho-glitch-temporary .piece-image{animation:none}}
`;
let context=null,flashSquare=null,flashUntil=0,flashTimer=null,flashInterval=null;
let worker=null,workerTimer=null,startTimer=null,requestFen='',lastRequested='',worstMove=null,worstLabel='',cached=new Map(),run=0;
function endWorker(){
 if(worker){worker.terminate();worker=null;}
 if(workerTimer!==null){clearTimeout(workerTimer);workerTimer=null;}
}
function resetAnalysis(){
 run++;lastRequested='';worstMove=null;worstLabel='';endWorker();
 if(startTimer!==null){clearTimeout(startTimer);startTimer=null;}
}
function markBoard(board){
 if(!board)return;
 const state=activeGlitchState();
 const active=state.unlocked&&state.enabled;
 document.body.classList.toggle('jiho-glitch-pack',active&&state.pack);
 const now=Date.now();
 for(const cell of board.querySelectorAll('.square')){
  const sq=cell.getAttribute('aria-label')?.slice(0,2);
  cell.classList.toggle('jiho-glitch-temporary',!!(active&&flashUntil>now&&sq===flashSquare));
  cell.classList.toggle('jiho-glitch-worst',!!(active&&state.pack&&state.glitcher&&sq===worstMove?.slice(2,4)));
 }
 const result=document.getElementById('jihoGlitcherResult');
 if(result)result.textContent=active&&state.pack&&state.glitcher
   ?context?.isBattleActive()?'🕳️ 글리처 ON · 봇 대국 중에는 추가 엔진 분석만 일시 정지해.':worstLabel||'🕳️ 글리처가 안 좋은 수를 조사하고 있어…'
   :'';
}
function startWorst(fen){
 if(!context||context.isBattleActive())return;
 const state=activeGlitchState();
 if(!state.unlocked||!state.enabled||!state.pack||!state.glitcher)return;
 const cachedHit=cached.get(fen);
 if(cachedHit){worstMove=cachedHit.move;worstLabel=cachedHit.label;markBoard(document.getElementById('board'));return;}
 requestFen=fen;const current=++run;
 const Chess=context.Chess;
 let moves;
 try{moves=new Chess(fen).moves({verbose:true});}catch{return;}
 if(moves.length<2){worstLabel='🕳️ 비교할 합법적인 수가 충분하지 않아.';return;}
 const maxVariations=Math.min(40,moves.length);
 const ranks=new Map();
 try{
  worker=new Worker('./stockfish-19-lite-single.js?v=glitcher-multipv-1');
  const thisWorker=worker;
  workerTimer=setTimeout(()=>{if(current!==run)return;endWorker();worstLabel='⚠️ 글리처 분석 시간 초과';markBoard(document.getElementById('board'));},9500);
  thisWorker.onerror=()=>{if(current!==run)return;endWorker();worstLabel='⚠️ 글리처 엔진 연결 실패';markBoard(document.getElementById('board'));};
  thisWorker.onmessage=e=>{
   if(current!==run||context.getFen()!==fen)return;
   for(const line of String(e.data).split('\n')){
    if(line.startsWith('uciok')){
     thisWorker.postMessage('setoption name UCI_LimitStrength value false');
     thisWorker.postMessage('setoption name MultiPV value '+maxVariations);
     thisWorker.postMessage('isready');
    }else if(line.startsWith('readyok')){
     thisWorker.postMessage('position fen '+fen);
     thisWorker.postMessage('go movetime 1050');
    }else if(line.startsWith('info ')){
     const rank=/\bmultipv (\d+)/.exec(line),pv=/\bpv ([a-h][1-8][a-h][1-8][qrbn]?)/.exec(line);
     const score=/\bscore (cp|mate) (-?\d+)/.exec(line);
     const depth=/\bdepth (\d+)/.exec(line);
     if(rank&&pv&&score&&depth){
      let val=score[1]==='mate'?(Number(score[2])>0?100000-Number(score[2])*100:-100000-Math.abs(Number(score[2]))*100):Number(score[2]);
      const key=Number(rank[1]),old=ranks.get(key);
      if(!old||Number(depth[1])>=old.depth)ranks.set(key,{uci:pv[1],value:val,depth:Number(depth[1])});
     }
    }else if(line.startsWith('bestmove ')){
     endWorker();
     if(current!==run||context.getFen()!==fen)return;
     const legal=new Set(moves.map(m=>m.from+m.to+(m.promotion||'')));
     const options=[...ranks.values()].filter(x=>legal.has(x.uci));
     options.sort((a,b)=>a.value-b.value);
     if(options.length>=2){
      const worst=options[0];
      worstMove=worst.uci;
      const full=options.length===moves.length?'합법 수 전체':'분석한 '+options.length+'개 수';
      worstLabel='🕳️ 글리처: '+full+' 중 가장 나쁜 수 후보는 '+worst.uci.slice(2,4)+' 칸! ('+worst.uci.slice(0,2)+' → '+worst.uci.slice(2,4)+', 깊이 '+worst.depth+')';
      cached.set(fen,{move:worstMove,label:worstLabel});
      if(cached.size>20)cached.delete(cached.keys().next().value);
     }else worstLabel='🕳️ 비교할 수가 부족해. 다시 분석해 봐.';
     markBoard(document.getElementById('board'));
     return;
    }
   }
  };
  thisWorker.postMessage('uci');
 }catch{endWorker();worstLabel='⚠️ 글리처 엔진을 시작할 수 없어.';}
}
export function installAdminGlitchControls(panel,isAdmin){
 if(!panel||!isAdmin||panel.querySelector('#adminGlitchOptions'))return;
 const row=document.createElement('section');
 row.id='adminGlitchOptions';
 row.className='jiho-glitch-section';
 row.innerHTML='<h3>👾 글리치 보드 · 글리치 기물 · 글리처</h3><p class="jiho-glitch-info">👑 관리자 계정 기본 제공 · 쿠폰이나 보스 해금 불필요</p><label for="adminGlitchSetToggle">🎨 글리치 세트 ON / OFF</label><input id="adminGlitchSetToggle" type="checkbox"><label for="adminGlitcherToggle">🕳️ 글리처 ON / OFF</label><input id="adminGlitcherToggle" type="checkbox"><p class="jiho-glitch-info">코치 = 파란색 최선 수 · 글리처 = 검은색 나쁜 수 후보</p>';
 const set=row.querySelector('#adminGlitchSetToggle');
 const worst=row.querySelector('#adminGlitcherToggle');
 const prefs=readAdminPrefs();
 set.checked=prefs.enabled;worst.checked=prefs.glitcher;
 set.onchange=()=>{setAdminGlitchPreference('enabled',set.checked);refreshGlitchView();};
 worst.onchange=()=>{setAdminGlitchPreference('glitcher',worst.checked);refreshGlitchView();};
 panel.querySelector('#adminToolClose')?.before(row);
 if(!row.isConnected)panel.append(row);
}
export function refreshGlitchView(){
 if(!context)return;
 const board=document.getElementById('board');
 markBoard(board);
 if(!board)return;
 const state=activeGlitchState();
 const active=state.unlocked&&state.enabled&&state.pack&&state.glitcher&&!context.isBattleActive();
 const fen=context.getFen();
 if(!active){if(worker||startTimer!==null)resetAnalysis();return;}
 if(fen===lastRequested)return;
 resetAnalysis();lastRequested=fen;
 startTimer=setTimeout(()=>{startTimer=null;startWorst(fen);},650);
}
export function installGlitchMode(config){
 context=config;
 const style=document.createElement('style');style.id='jiho-glitch-style';style.textContent=css;document.head.append(style);
 const holder=document.getElementById('settingsBody');
 let injecting=false;
 function attachAdminToggle(){
  const panel=document.getElementById('adminToolsPanel');
  installAdminGlitchControls(panel,config.isAdmin?.());
 }
 function attach(){
  if(injecting||!holder||!holder.querySelector('#bgmToggle'))return;
  if(holder.querySelector('#jihoGlitchSettings'))return;
  injecting=true;
  try{
   const id=config.getMember()?.id,state=activeGlitchState();
   const panel=document.createElement('section');panel.className='jiho-glitch-section';panel.id='jihoGlitchSettings';
   const title=document.createElement('h3');title.textContent='👾 GLITCH MODE';panel.append(title);
   const summary=document.createElement('p');summary.className='jiho-glitch-info';
   summary.textContent=state.adminPreview?'👑 관리자 기본 제공 · 글리치 보드·기물 세트 사용 가능 (쿠폰 불필요).':state.unlocked?'🏆 이로메리스 제리 체크메이트 달성! 글리치 모드가 해금됐어.':'🔒 레이팅 3995의 이로메리스 제리를 체크메이트하면 해금돼.';
   panel.append(summary);
   if(state.unlocked){
    const toggle=document.createElement('label');toggle.textContent='👾 글리치 모드 켜기 ';
    const check=document.createElement('input');check.type='checkbox';check.checked=state.enabled;
    check.onchange=()=>{if(state.adminPreview)setAdminGlitchPreference('enabled',check.checked);else setGlitchPreference(id,'enabled',check.checked);refreshGlitchView();};
    toggle.append(check);panel.append(toggle);
    const pack=document.createElement('p');pack.className='jiho-glitch-info';
    pack.textContent=state.adminPreview?'✅ 관리자 기본 글리치 세트 (보상 소비 없음)':state.pack?'✅ GodMyGL 쿠폰: 글리치 보드·기물·글리처 해금':'🎟️ GodMyGL 쿠폰을 사용하면 글리치 보드·글리치 기물·글리처를 받을 수 있어.';
    panel.append(pack);
    if(state.pack){
     const label=document.createElement('label');label.textContent='🕳️ 글리처 (가장 나쁜 수 후보) ';
     const hint=document.createElement('input');hint.type='checkbox';hint.checked=state.glitcher;
     hint.onchange=()=>{if(state.adminPreview)setAdminGlitchPreference('glitcher',hint.checked);else setGlitchPreference(id,'glitcher',hint.checked);refreshGlitchView();};
     label.append(hint);panel.append(label);
     const info=document.createElement('p');info.className='jiho-glitch-info';
     info.textContent='검은색=최악의 수 후보, 파란색=코치 최선 수. 글리처는 Stockfish MultiPV로 여러 수를 비교해. 미들게임에서는 잠시 느려질 수 있어.';
     panel.append(info);
    }
   }
   holder.prepend(panel);
  }finally{injecting=false;}
 }
 if(holder)new MutationObserver(()=>{if(!injecting)queueMicrotask(()=>{attach();attachAdminToggle();attachMainAdminControls();});}).observe(holder,{childList:true});
 attachAdminToggle();
 // Also show working controls directly in the main Settings screen for admins.
 function attachMainAdminControls(){
  if(!config.isAdmin?.()||!holder||!holder.querySelector('#bgmToggle'))return;
  const section=holder.querySelector('#jihoGlitchSettings');
  if(!section||section.querySelector('#mainAdminGlitcherToggle'))return;
  const defaults=readAdminPrefs();
  const controls=document.createElement('div');
  controls.id='mainAdminGlitchControls';
  controls.className='jiho-glitch-section';
  controls.innerHTML='<h3>👑 관리자 글리치 바로 설정</h3><p class="jiho-glitch-info">관리자는 제리와 대국 중에도 글리치 보드·기물을 사용할 수 있어.</p><label for="mainAdminGlitchSetToggle">👾 글리치 보드 + 기물 ON / OFF</label><input type="checkbox" id="mainAdminGlitchSetToggle"><label for="mainAdminGlitcherToggle">🕳️ 글리처 ON / OFF</label><input type="checkbox" id="mainAdminGlitcherToggle"><p class="jiho-glitch-info">글리처의 최악 수 분석은 봇 대국 중에만 일시 정지돼.</p>';
  const set=controls.querySelector('#mainAdminGlitchSetToggle');
  const hint=controls.querySelector('#mainAdminGlitcherToggle');
  set.checked=defaults.enabled;
  hint.checked=defaults.glitcher;
  set.onchange=()=>{setAdminGlitchPreference('enabled',set.checked);refreshGlitchView();};
  hint.onchange=()=>{setAdminGlitchPreference('glitcher',hint.checked);refreshGlitchView();};
  section.append(controls);
 }
 attachMainAdminControls();
 const refreshSettings=()=>{
  holder?.querySelector('#jihoGlitchSettings')?.remove();
  attach();attachAdminToggle();attachMainAdminControls();refreshGlitchView();
};
 window.addEventListener('jiho-glitch-changed',refreshSettings);
 window.addEventListener('jiho-account-change',refreshSettings);
 flashInterval=setInterval(()=>{
  if(!context)return;
  const state=activeGlitchState();
  if(!state.enabled||!state.unlocked)return;
  const cells=[...document.querySelectorAll('#board .square')].filter(cell=>cell.querySelector('.piece,.piece-image'));
  if(!cells.length)return;
  const square=cells[Math.floor(Math.random()*cells.length)];
  flashSquare=square.getAttribute('aria-label')?.slice(0,2)||null;
  flashUntil=Date.now()+5000;
  markBoard(document.getElementById('board'));
  if(flashTimer!==null)clearTimeout(flashTimer);
  flashTimer=setTimeout(()=>{flashUntil=0;flashSquare=null;markBoard(document.getElementById('board'));},5000);
 },12000);
 attach();refreshGlitchView();
}
