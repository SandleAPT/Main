// JIHO CHESS LAB settings & original procedural soundtrack.
// Static GitHub Pages implementation: saved games and feedback are device-local.
// External GitHub issue submission is separate and requires a GitHub account.
import { member, openAccount, isAdmin as accountIsAdmin, setAdmin as accountSetAdmin, switchToAdminProfile, leaveAdminProfile } from './account.js';
const STORAGE = 'jiho-chess-settings-v1';
const GAME = 'jiho-chess-saved-game-v1';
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

export function initSettings({ getMoves, restoreMoves, cursorAtStart, resetView, onAdmin }) {
  const settings = {...{ bgm: false, trackDownload: false, sound: 1 }, ...read(STORAGE, {})};
  let isAdmin = accountIsAdmin();
  let backCount = 0;
  let audioContext = null;
  let currentNodes = [];
  let repeatTimer = null;
  let active = false;
  let view = 'settings';
  let selectedIssue = null;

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
    if(text.length<5) {say('내용을 5글자 이상 적어 줘.',false);return;}
    const list=issueList();
    list.unshift({id:Date.now()+'-'+Math.floor(Math.random()*100000),type,text,created:new Date().toLocaleString('ko-KR'),reply:'',read:false});
    if(!saveIssues(list)){say('이 브라우저에 제보를 저장하지 못했어.',false);return;}
    $('issueText').value='';
    say('이 기기 제보함에 저장했어. 다른 기기의 관리자에게 보내려면 아래 GitHub 제보 버튼도 눌러야 해.');
    render();
  }
  function openGitHubIssue() {
    const type=$('issueType')?.value || '버그 제보';
    const text=String($('issueText')?.value || '').trim();
    const title=encodeURIComponent('[Jiho Chess] '+type);
    const body=encodeURIComponent(text || '(여기에 내용을 입력하세요)');
    window.open(ISSUE_URL+'?title='+title+'&body='+body,'_blank','noopener,noreferrer');
  }
  function render() {
    $('settingsTitle').textContent=view==='settings'?'⚙️ 설정':
      view==='feedback'?'💌 버그 제보 / 아이디어':
      view==='admin'?'👑 관리자 제보함':'💾 저장된 대국';
    if(view==='feedback'){
      body.innerHTML=`<div class="settings-section"><label for="issueType">제보 종류</label>
      <select id="issueType"><option>버그 제보</option><option>아이디어</option></select>
      <label for="issueText">내용</label><textarea id="issueText" maxlength="3000" placeholder="문제나 아이디어를 적어 줘! (개인정보는 쓰지 말아 줘)"></textarea>
      <div class="settings-row"><button class="primary" id="issueSubmit">📨 제보</button>
      <button id="issueGithub">🌐 GitHub에 제보 보내기</button></div>
      <p class="settings-note">‘제보’는 이 아이폰/브라우저 안에만 저장돼. 다른 기기의 관리자에게 실제로 전달하려면 GitHub에서 로그인하고 이슈 작성을 완료해야 해.</p></div>
      <button id="returnSettings">← 설정으로 돌아가기</button>`;
      $('issueSubmit').onclick=submitIssue;
      $('issueGithub').onclick=openGitHubIssue;
      $('returnSettings').onclick=()=>nav('settings');
      return;
    }
    if(view==='admin'){
      const issues=issueList();
      body.replaceChildren();
      const explanation=document.createElement('p');
      explanation.className='settings-note';
      explanation.textContent='관리자 체험 모드: 이 브라우저에 저장된 제보만 표시돼. 서버로 전송된 제보는 GitHub Issues에서 확인해야 해.';
      body.append(explanation);
      const link=document.createElement('a');link.href='https://github.com/SandleAPT/sandleapt.github.io/issues';link.target='_blank';link.rel='noopener noreferrer';link.textContent='🌐 GitHub의 실제 제보함 열기';link.style.color='#9ee4b9';body.append(link);
      const label=document.createElement('h3');label.textContent='이 기기의 메시지 '+issues.length+'건';body.append(label);
      if(!issues.length){const empty=document.createElement('p');empty.textContent='아직 이 기기에서 작성한 제보가 없어.';body.append(empty);}
      issues.forEach(issue=>{
        const card=document.createElement('div');card.className='settings-inbox-item';
        const title=document.createElement('strong');title.textContent=(issue.read?'📖 ':'✉️ ')+issue.type+' · '+issue.created;card.append(title);
        const text=document.createElement('p');text.textContent=issue.text;card.append(text);
        const reply=document.createElement('textarea');reply.placeholder='관리자 답장을 적어 줘';reply.value=issue.reply||'';card.append(reply);
        if(issue.reply){const old=document.createElement('p');old.textContent='기존 답장: '+issue.reply;card.append(old);}
        const row=document.createElement('div');row.className='settings-row';
        const mark=document.createElement('button');mark.textContent=issue.read?'읽음 ✓':'읽음 표시';
        mark.onclick=()=>{saveIssues(issueList().map(x=>x.id===issue.id?{...x,read:true}:x));render();};
        const send=document.createElement('button');send.textContent='↩ 답장 저장';send.className='primary';
        send.onclick=()=>{saveIssues(issueList().map(x=>x.id===issue.id?{...x,reply:reply.value.slice(0,3000),read:true}:x));say('이 기기에 답장을 저장했어.');render();};
        row.append(mark,send);card.append(row);body.append(card);
      });
      const back=document.createElement('button');back.textContent='← 설정으로 돌아가기';back.onclick=()=>nav('settings');body.append(back);
      return;
    }
    if(view==='saved'){
      const saved=read(GAME+'-'+(member()?.id||'guest'),null);
      body.innerHTML='<div class="settings-section"><h3>저장된 기보</h3><p>'+
        (saved&&Array.isArray(saved.moves)?'저장된 수: '+saved.moves.length+'개 · '+safe(saved.date||''):'저장된 기보가 없어.')+
        '</p><div class="settings-row"><button id="loadGame">기보 불러오기</button><button id="removeGame">저장 삭제</button></div></div><button id="returnSettings">← 설정으로 돌아가기</button>';
      $('loadGame').onclick=()=>{
        if(!saved||!Array.isArray(saved.moves)){say('불러올 기보가 없어.',false);return;}
        const ok=restoreMoves(saved.moves);
        if(ok){say('기보를 불러왔어!');close();}else say('저장된 기보가 올바르지 않아.',false);
      };
      $('removeGame').onclick=()=>{if(confirm('저장된 기보를 삭제할까?')){localStorage.removeItem(GAME+'-'+(member()?.id||'guest'));render();}};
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
      <div class="settings-row"><button id="saveGame">💾 기보 저장</button><button id="savedGame">📁 기보 불러오기</button></div>
      <p>저장 기능은 이 기기의 Safari에만 적용돼. 다른 기기로 자동 동기화되지는 않아.</p>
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
      if(!put(GAME+'-'+(member()?.id||'guest'),{moves:current,date:new Date().toLocaleString('ko-KR')})){say('기보 저장에 실패했어.',false);return;}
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
