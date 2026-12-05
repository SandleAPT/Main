// Per-account language preferences. Browser-local, no backend.
import {LOCALE_ROWS} from './full-locales.js?v=global-ui-6';
import {EXTRA_LOCALE_ROWS} from './locale-extra.js?v=full-language-1';
import {DYNAMIC_LOCALE_ROWS} from './locale-dynamic.js?v=locale-dynamic-1';
import {AUDIT_LOCALE_ROWS} from './locale-audit.js?v=scenario-studio-20261205-1';
const PREFIX='jiho-chess-language-v1:';
export const LANGUAGES=[
 {code:'en',label:'En · English',html:'en'},
 {code:'es',label:'Sp(anish) · Español',html:'es'},
 {code:'ja',label:'Jp · 日本語',html:'ja'},
 {code:'ko',label:'South Korea · 한국어',html:'ko'},
 {code:'de',label:'Br(anch) · Deutsch (German)',html:'de'}
];
const ids=Object.fromEntries(LANGUAGES.map(l=>[l.code,l]));
const messages={
 ko:{language:'🌍 사용자 언어',account:'👤 계정',settings:'⚙️ 설정',profile:'👤 내 계정 / 로그아웃',shop:'🛒 구매목록',logout:'로그아웃',close:'닫기',start:'▶ 대국 시작',stop:'■ 대국 종료',resign:'🏳️ 기권 · 패배 인정',previous:'◀ 이전',next:'다음 ▶',flip:'⇅ 판 뒤집기',reset:'↻ 새 대국',normal:'🤖 일반 대국',coach:'🎓 Coach · Elo 평가',open:'♟️ 체스 대국',analysis:'Stockfish 분석',languageNote:'언어 설정은 이 기기의 현재 계정에 저장돼.'},
 en:{language:'🌍 User language',account:'👤 Account',settings:'⚙️ Settings',profile:'👤 My account / Log out',shop:'🛒 Shop',logout:'Log out',close:'Close',start:'▶ Start game',stop:'■ End game',resign:'🏳️ Resign',previous:'◀ Back',next:'Next ▶',flip:'⇅ Flip board',reset:'↻ New game',normal:'🤖 Normal game',coach:'🎓 Coach · Elo evaluation',open:'♟️ Chess game',analysis:'Stockfish analysis',languageNote:'Saved locally for this account on this device.'},
 es:{language:'🌍 Idioma del usuario',account:'👤 Cuenta',settings:'⚙️ Ajustes',profile:'👤 Mi cuenta / Salir',shop:'🛒 Tienda',logout:'Cerrar sesión',close:'Cerrar',start:'▶ Iniciar partida',stop:'■ Terminar partida',resign:'🏳️ Rendirse',previous:'◀ Atrás',next:'Siguiente ▶',flip:'⇅ Girar tablero',reset:'↻ Nueva partida',normal:'🤖 Partida normal',coach:'🎓 Coach · Evaluación Elo',open:'♟️ Partida de ajedrez',analysis:'Análisis Stockfish',languageNote:'Este idioma se guarda para esta cuenta en este dispositivo.'},
 ja:{language:'🌍 ユーザー言語',account:'👤 アカウント',settings:'⚙️ 設定',profile:'👤 マイアカウント / ログアウト',shop:'🛒 ショップ',logout:'ログアウト',close:'閉じる',start:'▶ 対局開始',stop:'■ 対局終了',resign:'🏳️ 投了',previous:'◀ 戻る',next:'次へ ▶',flip:'⇅ 盤を反転',reset:'↻ 新しい対局',normal:'🤖 通常対局',coach:'🎓 Coach · Elo評価',open:'♟️ チェス対局',analysis:'Stockfish解析',languageNote:'この端末のアカウントごとに保存されます。'},
 de:{language:'🌍 Benutzersprache',account:'👤 Konto',settings:'⚙️ Einstellungen',profile:'👤 Mein Konto / Abmelden',shop:'🛒 Shop',logout:'Abmelden',close:'Schließen',start:'▶ Partie starten',stop:'■ Partie beenden',resign:'🏳️ Aufgeben',previous:'◀ Zurück',next:'Weiter ▶',flip:'⇅ Brett drehen',reset:'↻ Neue Partie',normal:'🤖 Normale Partie',coach:'🎓 Coach · Elo-Bewertung',open:'♟️ Schachpartie',analysis:'Stockfish-Analyse',languageNote:'Die Sprache wird für dieses Konto auf diesem Gerät gespeichert.'}
};
export function languageFor(id){
 if(!id)return 'ko';
 try{const value=localStorage.getItem(PREFIX+id);return value==='br'?'de':ids[value]?value:'ko';}catch{return 'ko';}
}
export function setLanguage(id,code){
 if(!id||!(ids[code]||code==='br'))return false;
 const normalized=code==='br'?'de':code;
 try{localStorage.setItem(PREFIX+id,normalized);}catch{return false;}
 window.dispatchEvent(new CustomEvent('jiho-language-changed',{detail:{id,code:normalized}}));
 return true;
}
export function translate(code,key){return (messages[code]||messages.en)[key]||messages.en[key]||messages.ko[key]||key;}
export function optionsInto(select,code){
 select.replaceChildren();
 for(const language of LANGUAGES){
  const option=document.createElement('option');
  option.value=language.code;option.textContent=language.label;
  select.append(option);
 }
 select.value=code;
}
// Native per-language text substitutions for the rest of the game UI.
// Only original Korean interface strings are matched; moves, piece symbols,
// player-entered content, and account IDs remain untouched.
const LOCALE_COLUMN={en:1,es:2,ja:3,de:4};
const ALL_LOCALE_ROWS=[...LOCALE_ROWS,...EXTRA_LOCALE_ROWS,...DYNAMIC_LOCALE_ROWS,...AUDIT_LOCALE_ROWS];
const LOCALE_EXACT=new Map(ALL_LOCALE_ROWS.map(row=>[row[0],row]));
const LOCALE_PHRASES=[...LOCALE_EXACT.values()].filter(row=>row[0].length>=4).sort((a,b)=>b[0].length-a[0].length);
const SINGLE_UI_WORDS=new Set(['백','흑','불','빵','팥','킹','퀸','룩','폰','총']);
const LOCALE_SHORT=[...LOCALE_EXACT.values()].filter(row=>(row[0].length>=2||SINGLE_UI_WORDS.has(row[0]))&&row[0].length<4&&/^[가-힣]+$/.test(row[0])).sort((a,b)=>b[0].length-a[0].length);
export function translateGameText(text,code){
 if(code==='ko'||!LOCALE_COLUMN[code]||typeof text!=='string'||!/[가-힣]/.test(text))return text;
 const match=text.match(/^(\s*)([\s\S]*?)(\s*)$/);
 const original=match?.[2]??text;
 // Opening names commonly contain an English title followed by a Korean
 // pronunciation in parentheses. Keep the international chess title when
 // another locale is selected; do not alter SAN, custom user text or code.
 if(/^[A-Za-zÀ-ž][^\n]{0,95}\([^\n]*[가-힣][^\n]*\)$/.test(original)&&
    /(Gambit|Defense|Defence|Opening|Attack|Variation|Game|System|Countergambit|King|Queen|Four Knights|Three Knights|Bongcloud|Lion|Indian|Sicilian|Italian|Scandinavian|French|Caro-Kann|Budapest|Vienna|Petrov|London|Grünfeld)/i.test(original)){
   return (match?.[1]||'')+original.replace(/\s*\([^()]*[가-힣][^()]*\)$/, '')+(match?.[3]||'');
 }
 const single=LOCALE_EXACT.get(original);
 if(single)return (match?.[1]||'')+single[LOCALE_COLUMN[code]]+(match?.[3]||'');
 // Many interface labels begin with an icon, while the dictionary stores the
 // short label without that icon (for example "⚙️ 설정" or "👤 계정").
 const iconLabel=original.match(/^([^\p{L}\p{N}]+)([\p{L}\p{N}][\s\S]*)$/u);
 if(iconLabel){
  const row=LOCALE_EXACT.get(iconLabel[2]);
  if(row)return (match?.[1]||'')+iconLabel[1]+row[LOCALE_COLUMN[code]]+(match?.[3]||'');
 }
 let next=original;
 // Replace longer phrases first; only strings likely to be UI prose. This
 // avoids changing chess SAN, and short fragments never match inside words.
 for(const row of LOCALE_PHRASES){
  if(next.includes(row[0]))next=next.split(row[0]).join(row[LOCALE_COLUMN[code]]);
 }
 // Isolated two- or three-syllable Korean UI labels should also be translated.
 // Only replace at Korean word boundaries, never inside a player's name.
 for(const row of LOCALE_SHORT){
  const token=new RegExp('(^|[^가-힣])'+row[0]+'(?=$|[^가-힣])','g');
  next=next.replace(token,(_match,prefix)=>prefix+row[LOCALE_COLUMN[code]]);
 }
 // Dynamic counters such as "2개" and "3수" are assembled at runtime.
 // Translate their unit as well so inventories and move counts do not remain
 // half Korean after a language change.
 const units={
  개:[' items',' unidades','個',' Stück'],
  수:[' moves',' jugadas','手',' Züge'],
  번:[' times',' veces','回',' Mal'],
  판:[' games',' partidas','局',' Partien'],
  분:[' minutes',' minutos','分',' Minuten'],
  초:[' seconds',' segundos','秒',' Sekunden']
 };
 const column=LOCALE_COLUMN[code]-1;
 next=next.replace(/(\d+)\s*(개|수|번|판|분|초)(?![가-힣])/g,(_full,num,unit)=>num+units[unit][column]);
 if(code==='en')next=next.replace(/\b1 (items|moves|times|games|minutes|seconds|Active tabs)\b/g,(_,unit)=>'1 '+unit.slice(0,-1));
 return (match?.[1]||'')+next+(match?.[3]||'');
}
const SKIP_LOCALIZATION='script,style,code,pre,textarea,[data-no-translate]';
function installDynamicTranslations(getLanguage){
 const textRecords=new WeakMap(),attrRecords=new WeakMap();
 function skipped(element){
  return !!element?.closest?.(SKIP_LOCALIZATION);
 }
 function translateOne(node,code){
  if(!node||node.nodeType!==3||skipped(node.parentElement))return;
  const current=node.nodeValue??'';
  const old=textRecords.get(node);
  const original=old&&old.rendered===current?old.original:current;
  const rendered=translateGameText(original,code);
  textRecords.set(node,{original,rendered});
  if(rendered!==current)node.nodeValue=rendered;
 }
 function translateAttribute(el,attribute,code){
  if(!el?.hasAttribute?.(attribute)||skipped(el))return;
  const current=el.getAttribute(attribute)||'';
  let state=attrRecords.get(el);
  if(!state){state=new Map();attrRecords.set(el,state);}
  const previous=state.get(attribute);
  const original=previous&&previous.rendered===current?previous.original:current;
  const rendered=translateGameText(original,code);
  state.set(attribute,{original,rendered});
  if(rendered!==current)el.setAttribute(attribute,rendered);
 }
 function translateTree(root,code){
  if(!root)return;
  if(root.nodeType===3){translateOne(root,code);return;}
  if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
  if(root.nodeType===1&&skipped(root))return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  let node;
  while((node=walker.nextNode()))translateOne(node,code);
  const elements=root.nodeType===1?[root,...root.querySelectorAll('[placeholder],[title],[aria-label]')]:
   [...root.querySelectorAll('[placeholder],[title],[aria-label]')];
  for(const el of elements)for(const name of ['placeholder','title','aria-label'])translateAttribute(el,name,code);
 }
 const full=()=>translateTree(document.body,getLanguage());
 let queued=false;
 let changed=new Set();
 const observer=new MutationObserver(mutations=>{
  for(const record of mutations){
   if(record.type==='characterData'||record.type==='attributes')changed.add(record.target);
   else for(const node of record.addedNodes)changed.add(node);
  }
  if(queued)return;queued=true;
  queueMicrotask(()=>{
   queued=false;
   const roots=changed;changed=new Set();
   const code=getLanguage();
   for(const root of roots)translateTree(root,code);
  });
 });
 if(document.body)observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','title','aria-label']});
 full();
 return {applyAll:full,disconnect:()=>observer.disconnect()};
}
export function installLanguageUI(getMember){
 const holder=document.getElementById('settingsBody');
 const getId=()=>getMember()?.id;
 const lang=()=>languageFor(getId());
 let busy=false;
 const idsOnPage={
  settingsButton:'settings',openProfile:'profile',openPurchases:'shop',
  accountShop:'shop',accountLogout:'logout',accountClose:'close',
  battleStart:'start',battleStop:'stop',battleResign:'resign',
  back:'previous',next:'next',flip:'flip',reset:'reset',
  battleNormal:'normal',battleCoach:'coach',battleClose:'close'
 };
 function apply(){
  if(busy)return;busy=true;
  try{
   const code=lang(),dictCode=code;
   document.documentElement.lang=(ids[code]||ids.ko).html;
   for(const [id,key] of Object.entries(idsOnPage)){
    const el=document.getElementById(id);
    if(!el)continue;
    if(id==='settingsButton' && el.textContent.trim()!=='⚙️ 설정'&&!el.dataset.jihoLanguage)el.dataset.jihoLanguage='1';
    if(['battleResign'].includes(id)&&el.hidden)continue;
    el.textContent=translate(dictCode,key);
   }
   const title=document.getElementById('settingsTitle');
   if(title&&holder&&!holder.querySelector('#adminToolsPanel')&&holder.querySelector('#openProfile'))title.textContent=translate(dictCode,'settings');
   if(holder){
    const profile=document.getElementById('openProfile');
    const section=profile?.closest('.settings-section');
    if(section){
     let box=section.querySelector('#settingsUserLanguageBox');
     if(!box){
      box=document.createElement('div');box.id='settingsUserLanguageBox';
      box.className='settings-language-box';
      const label=document.createElement('label');label.htmlFor='settingsUserLanguage';
      label.id='settingsUserLanguageLabel';
      const select=document.createElement('select');select.id='settingsUserLanguage';
      select.style.cssText='width:100%;max-width:350px;padding:10px;margin-top:7px;background:#182638;color:#fff;border:1px solid #54726d;border-radius:9px';
      const note=document.createElement('p');note.id='settingsLanguageNote';note.className='settings-note';
      box.append(label,select,note);
      profile.closest('.settings-row')?.before(box);
      select.onchange=()=>{
       const id=getId();if(!id){select.value='ko';return;}
       if(!setLanguage(id,select.value))select.value=lang();
      };
     }
     const select=box.querySelector('#settingsUserLanguage');
     if(select){optionsInto(select,code);select.disabled=!getId();}
     const label=box.querySelector('#settingsUserLanguageLabel');
     if(label)label.textContent=translate(dictCode,'language');
     const note=box.querySelector('#settingsLanguageNote');
     if(note)note.textContent=getId()?translate(dictCode,'languageNote'):'Log in to select a language / 로그인 후 선택 가능';
    }
   }
  }finally{busy=false;}
 }
 const localized=installDynamicTranslations(lang);
 const observer=new MutationObserver(()=>{if(!busy)queueMicrotask(apply);});
 if(holder)observer.observe(holder,{childList:true,subtree:false});
 window.addEventListener('jiho-language-changed',()=>{apply();localized.applyAll();});
 window.addEventListener('jiho-account-change',()=>{apply();localized.applyAll();});
 apply();localized.applyAll();
 return {apply,language:lang};
}

// Install locale switching on pages without the main game settings toolbar,
// such as the standalone scenario editor.
export function installGlobalTranslations(getMember){
 const lang=()=>languageFor(getMember()?.id);
 const localized=installDynamicTranslations(lang);
 const apply=()=>{
  document.documentElement.lang=(ids[lang()]||ids.ko).html;
  localized.applyAll();
 };
 window.addEventListener('jiho-language-changed',apply);
 window.addEventListener('jiho-account-change',apply);
 apply();
 return localized;
}
