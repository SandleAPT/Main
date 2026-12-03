// JIHO CHESS LAB settings & original procedural soundtrack.
// Static GitHub Pages implementation: saved games and feedback are device-local.
// External GitHub issue submission is separate and requires a GitHub account.
import { member, openAccount, isAdmin as accountIsAdmin, setAdmin as accountSetAdmin, switchToAdminProfile, leaveAdminProfile } from './account.js?v=account-cloudsave-20261203-5';
const STORAGE = 'jiho-chess-settings-v1';
const GAME = 'jiho-chess-saved-game-v1';
const AUTOSAVE = 'jiho-chess-autosave-v1-';
const AUTO_PERIOD = 5*60*1000;
const FEEDBACK = 'jiho-chess-feedback-local-v1';
const ISSUE_URL = 'https://github.com/SandleAPT/sandleapt.github.io/issues/new';
const $ = id => document.getElementById(id);
const read = (name, fallback) => {
  try { return JSON.parse(localStorage.getItem(name)) ?? fallback; } catch { return fallback; }
};
const put = (name, value) => {
  try { localStorage.setItem(name, JSON.stringify(value)); return true; } catch { return false; }
};
const safe = text => String(text || '').replace(/[&<>"']/g, ch => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[ch]);
const clampSound = n => Math.min(100, Math.max(1, Number(n) || 1));

export function initSettings({ getMoves, getFlipped, restoreMoves, cursorAtStart, resetView, onAdmin }) {
  const settings = {...{ bgm: false, trackDownload: false, sound: 1 }, ...read(STORAGE, {})};
  let isAdmin = accountIsAdmin();
  let backCount = 0;
  let audioContext = null;
  let currentNodes = [];
  let repeatTimer = null;
  let active = false;
  let view = 'settings';
  let selectedIssue = null;
  // The autosave has its own device-only slot; manual saves remain untouched.
  function autosave(){
    const id=member()?.id;
    if(!id)return false;
    const moves=getMoves();
    if(!Array.isArray(moves)||!moves.length||moves.length>5000)return false;
    const flipped=!!getFlipped?.();
    const key=AUTOSAVE+id,signature=moves.join(' ')+'|'+(flipped?'b':'w');
    if(read(key,null)?.signature===signature)return false;
    const time=new Date();
    return put(key,{moves:[...moves],flipped,signature,date:time.toLocaleString('ko-KR'),savedAt:time.toISOString()});
  }
  setInterval(autosave,AUTO_PERIOD);
  document.addEventListener('visibilitychange',()=>{
    if(document.visibilityState==='hidden')autosave();
  });
  window.addEventListener('pagehide',autosave);

  const top = document.querySelector('header');
  if (!top) return { atStartBack: () => false, resetBack: () => {} };
  const btn = document.createElement('button');
  btn.id = 'settingsButton';
  btn.className = 'settings-trigger';
  btn.type = 'button';
  btn.textContent = '⚙️ 설정';
  top.append(btn);

  const adminFlag = document.createElement('span');
  adminFlag.className = 'admin-flag';
  adminFlag.hidden = true;
  adminFlag.textContent = '👑 관리자 모드 · 기기 내 체험';
  top.append(adminFlag);

  const styles = document.createElement('style');
  styles.textContent = `
  .settings-trigger{color:#f7fff8;background:#254e44;border:1px solid #65c5a3;
    border-radius:11px;padding:10px 15px;font-size:13px;font-weight:800;cursor:pointer}
  .settings-trigger:focus-visible,.settings-dialog button:focus-visible{outline:3px solid #f4d370}
  .admin-flag{border:1px solid #b9a063;color:#f4dda3;background:#403521;
    border-radius:30px;padding:8px 12px;font-size:11px;font-weight:700}
  .admin-flag[hidden]{display:none}
  .settings-overlay{position:fixed;inset:0;background:#020914c9;z-index:99999;
    padding:15px;display:none;align-items:center;justify-content:center}
  .settings-overlay.open{display:flex}
  .settings-dialog{background:#172337;border:1px solid #415469;border-radius:19px;
    color:#eff8ff;width:min(100%,540px);max-height:90dvh;overflow-y:auto;padding:20px;
    box-shadow:0 22px 65px #0009}
  .settings-head{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:15px}
  .settings-dialog h2{font-size:20px;margin:0}.settings-dialog h3{font-size:16px;margin:12px 0}
  .settings-dialog p{color:#aebed0;font-size:12px;line-height:1.65}
  .settings-dialog label{font-size:13px;font-weight:650}
  .settings-dialog button{border:1px solid #4f6177;border-radius:10px;background:#283950;
    color:#f4faff;padding:10px 12px;font-weight:700;cursor:pointer}
  .settings-dialog button.primary{background:#217d5d;border-color:#6bd1a6}
  .settings-dialog button:disabled{opacity:.35;cursor:default}
  .settings-dialog input,.settings-dialog select,.settings-dialog textarea{width:100%;
    border-radius:9px;border:1px solid #4b5f79;background:#0f1a2b;color:#f8fbff;
    padding:11px;margin:6px 0 11px;font:inherit}
  .settings-dialog textarea{min-height:100px;resize:vertical}
  .settings-line{display:flex;justify-content:space-between;gap:8px;align-items:center;
    border-bottom:1px solid #334358;padding:13px 0}
  .settings-line input[type=checkbox]{width:22px;height:22px;accent-color:#54c395;margin:0}
  .settings-section{background:#1e2d41;padding:13px;border-radius:12px;margin:12px 0}
  .settings-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
  .settings-row button{flex:1}
  .settings-note{background:#4c392a;color:#f5d9b9!important;border:1px solid #7c5a37;
    padding:10px;border-radius:9px}
  .settings-success{color:#97ebbc!important}
  .settings-inbox-item{padding:12px;border-radius:10px;border:1px solid #3f536b;
    background:#122032;margin-bottom:9px}
  .settings-dialog .settings-inbox-item p{white-space:pre-wrap;color:#e0e9f4}
  .settings-close{flex-shrink:0}
  @media(max-width:650px){.settings-dialog{padding:15px}.settings-overlay{padding:8px}
    .settings-trigger{padding:9px 11px} }
  `;
  document.head.append(styles);

  const overlay = document.createElement('div');
  overlay.className = 'settings-overlay';
  overlay.innerHTML = '<section class="settings-dialog" role="dialog" aria-modal="true" aria-label="체스 게임 설정">' +
    '<div class="settings-head"><h2 id="settingsTitle">⚙️ 설정</h2><button id="settingsClose" class="settings-close" type="button">✕ 닫기</button></div>' +
    '<div id="settingsBody"></div><p id="settingsMessage" role="status"></p></section>';
  document.body.append(overlay);
  const body = $('settingsBody');
  const message = $('settingsMessage');
  const say = (t, ok = true) => {
    message.className = ok ? 'settings-success' : 'settings-note';
    message.textContent = t;
  };
  function stopAudio() {
    active = false;
    if (repeatTimer) clearInterval(repeatTimer);
    repeatTimer = null;
    for (const node of currentNodes) { try { node.stop(); } catch {} }
    currentNodes = [];
  }
  function noteFrequency(midi) { return 440 * Math.pow(2, (midi - 69) / 12); }
  function soundSequence(sound) {
    // 100 distinct original patterns, deterministic by track number.
    const scale = [0, 2, 3, 5, 7, 8, 10];
    const root = 48 + sound % 12;
    const pattern = [];
    for (let step = 0; step < 16; step++) {
      const index = (step * (sound % 5 + 1) + sound * 3 + Math.floor(step / 4)) % scale.length;
      pattern.push(root + scale[index] + (step % 8 === 7 ? 12 : 0));
    }
    return pattern;
  }
  function startAudio() {
    stopAudio();
    if (!settings.bgm) return;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) { say('이 브라우저에서는 BGM을 지원하지 않아.', false); return; }
    try {
      audioContext = audioContext || new Ctx();
      audioContext.resume().catch(() => {});
      active = true;
      const playBar = () => {
        if (!active || !audioContext) return;
        const seq = soundSequence(clampSound(settings.sound));
        const start = audioContext.currentTime + 0.04;
        const interval = 0.24;
        for (let i = 0; i < seq.length; i++) {
          const oscillator = audioContext.createOscillator();
          const envelope = audioContext.createGain();
          oscillator.type = settings.sound % 3 === 0 ? 'sine' : settings.sound % 3 === 1 ? 'triangle' : 'square';
          oscillator.frequency.value = noteFrequency(seq[i]);
          envelope.gain.setValueAtTime(0.0001, start + i * interval);
          envelope.gain.exponentialRampToValueAtTime(0.045, start + i * interval + 0.018);
          envelope.gain.exponentialRampToValueAtTime(0.0001, start + i * interval + 0.20);
          oscillator.connect(envelope).connect(audioContext.destination);
          oscillator.start(start + i * interval);
          oscillator.stop(start + i * interval + 0.22);
          currentNodes.push(oscillator);
        }
        if (currentNodes.length > 100) currentNodes.splice(0, 70);
      };
      playBar();
      repeatTimer = setInterval(playBar, 16 * 240);
    } catch { say('BGM 재생을 시작하지 못했어.', false); }
  }
  function wavBytes(sound) {
    // 3.84 s original synthesized melody encoded to standard PCM WAV (mono).
    const sampleRate = 22050;
    const seq = soundSequence(sound);
    const secs = 3.84;
    const samples = Math.ceil(sampleRate * secs);
    const buffer = new ArrayBuffer(44 + samples * 2);
    const d = new DataView(buffer);
    function word(offset, str) { for (let i=0;i<str.length;i++) d.setUint8(offset+i,str.charCodeAt(i)); }
    word(0, 'RIFF');d.setUint32(4,36+samples*2,true);word(8,'WAVE');word(12,'fmt ');
    d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);
    d.setUint32(24,sampleRate,true);d.setUint32(28,sampleRate*2,true);
    d.setUint16(32,2,true);d.setUint16(34,16,true);word(36,'data');
    d.setUint32(40,samples*2,true);
    for(let i=0;i<samples;i++){
      const t=i/sampleRate,beat=Math.min(15,Math.floor(t/0.24));
      const local=t-beat*0.24,frequency=noteFrequency(seq[beat]);
      const envelope=Math.min(1,local/0.018)*Math.exp(-local*11);
      const wave=Math.sin(2*Math.PI*frequency*t)+0.24*Math.sin(4*Math.PI*frequency*t);
      const value=Math.max(-1,Math.min(1,wave*envelope*0.19));
      d.setInt16(44+i*2,Math.round(value*32767),true);
    }
    return new Blob([buffer], {type:'audio/wav'});
  }
  function downloadSound() {
    if (!settings.trackDownload) { say('Sound Track을 ON으로 바꿔 줘.', false); return; }
    const sound = clampSound(settings.sound);
    const blob = wavBytes(sound),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='JIHO-Sound-'+String(sound).padStart(3,'0')+'.wav';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
    say('Sound '+sound+' 원본 생성 멜로디를 WAV 파일로 내려받았어.');
  }
  function open() { isAdmin=accountIsAdmin();adminFlag.hidden=!isAdmin;overlay.classList.add('open');view='settings';message.textContent='';render(); }
  function close() { overlay.classList.remove('open'); }
  function nav(viewName) { view=viewName;message.textContent='';render(); }
  function resetBack() { backCount=0; }
  function setAdmin(value) {
    if(value){if(!switchToAdminProfile())return;}else leaveAdminProfile();
    accountSetAdmin(value);
    isAdmin=accountIsAdmin();
    adminFlag.hidden=!isAdmin;
    backCount=0;
    onAdmin?.(isAdmin);
  }
  function atStartBack() {
    if (!isAdmin || !cursorAtStart()) return false;
    backCount++;
    if (backCount >= 2) {
      setAdmin(false);
      resetView();
      say('일반 체스판으로 돌아왔어!');
    } else {
      say('관리자 기믹! 시작 위치에서 이전 버튼을 한 번 더 누르면 일반 모드로 돌아가.');
    }
    return true;
  }
  function issueList() { return read(FEEDBACK+'-'+(member()?.id||'guest'),[]).filter(x=>x&&typeof x.text==='string'); }
  function saveIssues(items) {return put(FEEDBACK+'-'+(member()?.id||'guest'),items);}
  function submitIssue() {
    const type=$('issueType')?.value || '버그 제보';
    const text=String($('issueText')?.value || '').trim();
    if(text.length<5){say('내용을 5글자 이상 적어 줘.',false);return;}
    // A public GitHub Pages site cannot create issues anonymously with a secure credential.
    // Opening the authenticated GitHub form is the real submission path.
    const title=encodeURIComponent('[Jiho Chess] '+type+' · '+text.slice(0,55));
    const body=encodeURIComponent('종류: '+type+'\n\n'+text+'\n\n---\nJIHO CHESS LAB에서 작성됨. 개인정보는 입력하지 마세요.');
    const url=ISSUE_URL+'?title='+title+'&body='+body;
    const opened=window.open(url,'_blank','noopener,noreferrer');
    if(!opened)window.location.href=url;
    say('GitHub에서 로그인한 뒤 Submit new issue를 눌러야 전송이 완료돼. 작성 내용은 공개돼.');
  }
  function saveLocalIssue() {
    const type=$('issueType')?.value || '버그 제보';
    const text=String($('issueText')?.value || '').trim();
    if(text.length<5){say('내용을 5글자 이상 적어 줘.',false);return;}
    const list=issueList();
    list.unshift({id:Date.now()+'-'+Math.floor(Math.random()*100000),type,text,created:new Date().toLocaleString('ko-KR'),reply:'',read:false});
    if(!saveIssues(list)){say('로컬 임시 보관에 실패했어.',false);return;}
    say('이 브라우저에 임시 보관했어. 관리자에게 보내려면 GitHub 제보를 눌러 제출해야 해.');
  }
  const GH_API='https://api.github.com/repos/SandleAPT/sandleapt.github.io/issues';
  function issueCard(issue, mount, showReplies=true) {
    const card=document.createElement('article');
    card.className='settings-inbox-item';
    const heading=document.createElement('strong');
    heading.textContent='#'+issue.number+' · '+issue.title;
    card.append(heading);
    const info=document.createElement('p');
    info.textContent='작성자 '+(issue.user?.login||'GitHub 사용자')+' · '+new Date(issue.created_at).toLocaleString('ko-KR')+' · '+(issue.state==='closed'?'처리 완료':'진행 중');
    card.append(info);
    const content=document.createElement('p');
    content.textContent=issue.body||'(내용 없음)';
    card.append(content);
    const actions=document.createElement('div');
    actions.className='settings-row';
    const open=document.createElement('button');
    open.textContent='↗ GitHub 로그인 후 답장 작성';
    open.onclick=()=>window.open(issue.html_url,'_blank','noopener,noreferrer');
    actions.append(open);
    const replyInput=document.createElement('textarea');
    replyInput.placeholder='답장을 적고 복사한 뒤 GitHub에서 댓글로 등록해 줘.';
    replyInput.maxLength=3000;
    card.append(replyInput);
    const copyReply=document.createElement('button');
    copyReply.textContent='답장 복사';
    copyReply.onclick=async()=>{
      if(!replyInput.value.trim()){say('답장을 먼저 입력해 줘.',false);return;}
      try{await navigator.clipboard.writeText(replyInput.value.trim());say('답장 복사 완료. GitHub에서 댓글로 게시해 줘.');}
      catch{say('복사에 실패했어. 답장 글을 길게 눌러 복사해 줘.',false);}
    };
    actions.append(copyReply);
    if(showReplies){
      const replies=document.createElement('button');
      replies.textContent='💬 답장 보기 ('+(issue.comments||0)+')';
      replies.onclick=async()=>{
        const previous=card.querySelector('.issue-replies');
        if(previous){previous.remove();return;}
        const list=document.createElement('div');list.className='issue-replies settings-section';list.textContent='댓글을 불러오는 중…';card.append(list);
        try{
          const res=await fetch(GH_API+'/'+issue.number+'/comments?per_page=30',{headers:{Accept:'application/vnd.github+json'}});
          if(!res.ok)throw Error('HTTP '+res.status);
          const comments=await res.json();list.replaceChildren();
          if(!comments.length)list.textContent='아직 답장이 없어.';
          for(const x of comments){
            const p=document.createElement('p');
            p.textContent='💬 '+(x.user?.login||'사용자')+': '+(x.body||'');
            list.append(p);
          }
        }catch(e){list.textContent='댓글을 읽을 수 없어: '+e.message;}
      };
      actions.append(replies);
    }
    card.append(actions);mount.append(card);
  }
  async function loadGitHubIssues(container, reload=false) {
    if(!container)return;
    container.replaceChildren();
    const loading=document.createElement('p');
    loading.textContent='GitHub Issues와 연결 중…';
    container.append(loading);
    try{
      const res=await fetch(GH_API+'?state=all&per_page=60'+(reload?'&t='+Date.now():''),{headers:{Accept:'application/vnd.github+json'}});
      if(!res.ok)throw Error('HTTP '+res.status+(res.status===403?' (조회 제한일 수 있어)':''));
      const all=await res.json();
      const issues=all.filter(x=>!x.pull_request&&x.title?.startsWith('[Jiho Chess]'));
      container.replaceChildren();
      const title=document.createElement('p');
      title.textContent='GitHub에서 확인된 제보 '+issues.length+'건 · 공개 저장소';
      container.append(title);
      if(!issues.length){
        const empty=document.createElement('p');
        empty.textContent='아직 공개 GitHub 제보가 없어. GitHub에서 실제로 제출한 제보만 여기에 표시돼.';
        container.append(empty);
      }
      for(const issue of issues)issueCard(issue,container);
    }catch(e){
      loading.textContent='GitHub 제보를 가져오지 못했어: '+e.message;
      const retry=document.createElement('button');retry.textContent='다시 시도';retry.onclick=()=>loadGitHubIssues(container,true);container.append(retry);
    }
  }
  function render() {
    $('settingsTitle').textContent=view==='settings'?'⚙️ 설정':
      view==='feedback'?'💌 버그 제보 / 아이디어':
      view==='admin'?'👑 관리자 제보함':'💾 저장된 대국';
    if(view==='feedback'){
      body.innerHTML=`<div class="settings-section"><label for="issueType">제보 종류</label>
      <select id="issueType"><option>버그 제보</option><option>아이디어</option></select>
      <label for="issueText">내용</label>
      <textarea id="issueText" maxlength="3000" placeholder="버그나 아이디어를 적어 줘. 이름, 연락처 등 개인정보는 쓰지 마!"></textarea>
      <div class="settings-row"><button class="primary" id="issueSubmit">📨 GitHub에 제보</button>
      <button id="issueSaveLocal">💾 이 기기에 임시 저장</button></div>
      <p class="settings-note">GitHub에서 로그인한 뒤 'Submit new issue'를 눌러야 실제로 접수돼. 제보와 답장은 공개되므로 개인정보는 입력하지 마.</p></div>
      <h3>📨 공개 제보 및 답장</h3><div id="publicIssueList"></div>
      <button id="issueRefresh">↻ 제보 새로고침</button>
      <button id="returnSettings">← 설정으로 돌아가기</button>`;
      $('issueSubmit').onclick=submitIssue;
      $('issueSaveLocal').onclick=saveLocalIssue;
      $('issueRefresh').onclick=()=>loadGitHubIssues($('publicIssueList'),true);
      $('returnSettings').onclick=()=>nav('settings');
      loadGitHubIssues($('publicIssueList'));
      return;
    }
    if(view==='admin'){
      const issues=issueList();
      body.innerHTML='<p class="settings-note">GitHub Issues와 연결된 공개 제보함이야. 글을 읽고 답장하려면 GitHub에서 로그인해야 해. 이 화면의 관리자 코드는 GitHub 계정 권한을 주지 않아.</p><h3>🌐 GitHub 제보함</h3><div id="githubAdminIssues"></div><div class="settings-row"><button id="refreshAdminIssues">↻ 최신 제보 확인</button><button id="openGitHubIssues">↗ GitHub 전체 제보함</button></div><h3>📱 이 기기에 임시 저장된 제보</h3><div id="localIssueList"></div><button id="adminReturn">← 설정으로 돌아가기</button>';
      $('refreshAdminIssues').onclick=()=>loadGitHubIssues($('githubAdminIssues'),true);
      $('openGitHubIssues').onclick=()=>window.open('https://github.com/SandleAPT/sandleapt.github.io/issues','_blank','noopener,noreferrer');
      $('adminReturn').onclick=()=>nav('settings');
      loadGitHubIssues($('githubAdminIssues'));
      const local=$('localIssueList');
      if(!issues.length){const empty=document.createElement('p');empty.textContent='이 기기의 임시 보관 제보는 없어.';local.append(empty);}
      issues.forEach(issue=>{
        const card=document.createElement('div');card.className='settings-inbox-item';
        const heading=document.createElement('strong');heading.textContent=(issue.read?'📖 ':'✉️ ')+issue.type+' · '+issue.created;card.append(heading);
        const p=document.createElement('p');p.textContent=issue.text;card.append(p);
        const reply=document.createElement('textarea');reply.value=issue.reply||'';reply.placeholder='이 기기에만 남는 메모';card.append(reply);
        const row=document.createElement('div');row.className='settings-row';
        const save=document.createElement('button');save.textContent='로컬 메모 저장';
        save.onclick=()=>{saveIssues(issueList().map(x=>x.id===issue.id?{...x,reply:reply.value.slice(0,3000),read:true}:x));say('이 기기에만 저장했어.');};
        row.append(save);card.append(row);local.append(card);
      });
      return;
    }
    if(view==='saved'){
      const id=member()?.id||'guest';
      const saved=read(GAME+'-'+id,null),automatic=read(AUTOSAVE+id,null);
      const description=data=>data&&Array.isArray(data.moves)?'저장된 수: '+data.moves.length+'개 · '+safe(data.date||''):'저장된 기보가 없어.';
      body.innerHTML='<div class="settings-section"><h3>💾 수동 저장 기록</h3><p>'+description(saved)+
        '</p><div class="settings-row"><button id="loadGame">수동 저장 불러오기</button><button id="removeGame">수동 저장 삭제</button></div></div>'+
        '<div class="settings-section"><h3>⏱️ 자동 저장 · 5분 간격</h3><p>'+description(automatic)+
        '</p><div class="settings-row"><button id="loadAutoGame">자동 저장 불러오기</button><button id="removeAutoGame">자동 저장 삭제</button></div>'+
        '<p>현재 계정의 대국을 기기에만 저장해. 브라우저 데이터를 지우면 기록이 사라질 수 있어.</p></div>'+
        '<button id="returnSettings">← 설정으로 돌아가기</button>';
      const load=(data,label)=>{
        if(!data||!Array.isArray(data.moves)){say('불러올 '+label+' 기록이 없어.',false);return;}
        if(!confirm(label+' 기록을 현재 체스판으로 복구할까?'))return;
        if(restoreMoves(data.moves,{flipped:data.flipped})){say(label+' 기록 복구 완료!');close();}
        else say('저장된 기보가 올바르지 않아.',false);
      };
      $('loadGame').onclick=()=>load(saved,'수동 저장');
      $('loadAutoGame').onclick=()=>load(automatic,'자동 저장');
      $('removeGame').onclick=()=>{
        if(confirm('수동 저장 기록을 삭제할까?')){localStorage.removeItem(GAME+'-'+id);render();}
      };
      $('removeAutoGame').onclick=()=>{
        if(confirm('자동 저장 기록을 삭제할까?')){localStorage.removeItem(AUTOSAVE+id);render();}
      };
      $('returnSettings').onclick=()=>nav('settings');
      return;
    }
    const options=Array.from({length:100},(_,i)=>'<option value="'+(i+1)+'"'+(clampSound(settings.sound)===i+1?' selected':'')+'>Sound '+(i+1)+'</option>').join('');
    body.innerHTML=`
    <div class="settings-section"><div class="settings-line"><label for="bgmToggle">🎵 BGM On / Off</label>
      <input type="checkbox" id="bgmToggle" ${settings.bgm?'checked':''}></div>
      ${settings.bgm?'<label for="soundSelect">음악 선택 (Sound 1~100)</label><select id="soundSelect">'+options+'</select><p>100가지 번호의 오리지널 신시사이저 루프야. 아이폰은 음악 재생을 시작하려면 직접 화면을 터치해야 해.</p>':''}
      <div class="settings-line"><label for="trackToggle">🎼 Sound Track On / Off</label>
      <input type="checkbox" id="trackToggle" ${settings.trackDownload?'checked':''}></div>
      ${settings.trackDownload?'<button class="primary" id="trackDownload">⬇ Sound Track Download (WAV)</button><p>현재 Sound '+clampSound(settings.sound)+'의 생성 멜로디를 다운로드해.</p>':''}
    </div>
    <div class="settings-section"><h3>👤 계정</h3>
      <p>접속 중: ${safe(member()?.name||"로그인 필요")}</p><div class="settings-row"><button id="openProfile">👤 내 계정 / 로그아웃</button><button id="openPurchases">🛒 구매목록</button></div>
      <div class="settings-row"><button id="saveGame">💾 기보 저장</button><button id="savedGame">📁 저장 기록 · 자동 저장</button></div>
      <p>⏱️ 5분마다 현재 대국을 이 기기에 자동 저장해. 화면을 떠날 때도 저장을 시도해. 수동 저장·CloudSave와는 별개이고 다른 기기로 자동 동기화되지는 않아.</p>
      <label for="adminPassword">관리자 모드</label><input id="adminPassword" type="password" placeholder="관리자 코드" autocomplete="off">
      <button id="adminLogin">👑 관리자 모드로 전환</button>
      ${isAdmin?'<div class="settings-row" style="margin-top:8px"><button class="primary" id="adminInbox">✉️ 관리자 제보함</button><button id="adminLogout">일반 모드로 전환</button></div>':''}
      <p class="settings-note">JT13은 이 기기에서만 작동하는 관리자 코드야. 공개 정적 웹사이트라 실제 접근 보안을 보장하지 않아.</p>
    </div>
    <button id="feedbackOpen" class="primary" style="width:100%">💌 버그 제보 / 아이디어</button>
    `;
    $('bgmToggle').onchange=e=>{
      settings.bgm=e.target.checked;put(STORAGE,settings);
      if(settings.bgm)startAudio();else stopAudio();render();
    };
    if($('soundSelect'))$('soundSelect').onchange=e=>{
      settings.sound=clampSound(e.target.value);put(STORAGE,settings);if(settings.bgm)startAudio();render();
    };
    $('trackToggle').onchange=e=>{settings.trackDownload=e.target.checked;put(STORAGE,settings);render();};
    if($('trackDownload'))$('trackDownload').onclick=downloadSound;
    $('openProfile').onclick=()=>{close();openAccount('profile');};
    $('openPurchases').onclick=()=>{close();openAccount('purchases');};
    $('saveGame').onclick=()=>{
      const current=getMoves();
      if(!put(GAME+'-'+(member()?.id||'guest'),{moves:current,flipped:!!getFlipped?.(),date:new Date().toLocaleString('ko-KR')})){say('기보 저장에 실패했어.',false);return;}
      say('기보 '+current.length+'수를 이 기기에 저장했어!');
    };
    $('savedGame').onclick=()=>nav('saved');
    $('adminLogin').onclick=()=>{
      const password=$('adminPassword').value;
      if(password==='JT13'){setAdmin(true);nav('admin');say('지호-프리미엄 관리자 계정으로 전환했어!');}
      else say('관리자 코드가 일치하지 않아.',false);
    };
    if($('adminInbox'))$('adminInbox').onclick=()=>nav('admin');
    if($('adminLogout'))$('adminLogout').onclick=()=>{setAdmin(false);render();say('일반 모드로 전환했어.');};
    $('feedbackOpen').onclick=()=>nav('feedback');
  }
  window.addEventListener('jiho-account-change',()=>{isAdmin=accountIsAdmin();adminFlag.hidden=!isAdmin;if(overlay.classList.contains('open'))render();});
  window.addEventListener('jiho-open-purchases',()=>{close();openAccount('purchases');});
  btn.onclick=open;
  $('settingsClose').onclick=close;
  overlay.onclick=e=>{if(e.target===overlay)close();};
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});
  adminFlag.hidden=!isAdmin;
  return { atStartBack, resetBack, open, openPurchases:()=>{close();openAccount('purchases');} };
}
