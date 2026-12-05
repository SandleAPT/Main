import {Chess,validateFen} from './chess-lib.js';
import {member,openAccount,premiumTierName} from './account.js?v=account-full-language-20261203-6';
import {mountAppearanceSettings,makePiece,applyAppearance,glitchAllowed} from './appearance.js';
import {PRESETS,availablePresets,repetitionKey,presetFen,parseStudioFen,legalPosition,normalizePrefs,DEFAULT_PREFS,SLOT_COUNT,validSlot} from './scenario-studio-core.js?v=20261205-1';
const $=id=>document.getElementById(id),studio=window.scenarioStudio;
const PREF='jiho-scenario-studio-prefs-v2',SLOTS='jiho-scenario-studio-slots-v2';
const glyph={K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟︎'};
let prefs=normalizePrefs(),slots=[],promotionFen='';
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key)||'null')??fallback;}catch{return fallback;}}
function write(key,data){try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{studio.notify('기기 저장 공간을 확인해 줘. 저장하지 못했어.');return false;}}
prefs=normalizePrefs(read(PREF,{}));
const stored=read(SLOTS,[]);
slots=Array.from({length:SLOT_COUNT},(_,i)=>Array.isArray(stored)&&validSlot(stored[i])?stored[i]:null);
function savePrefs(){write(PREF,prefs);}
function legalGame(){
 const fen=studio.get().fen;
 const reason=legalPosition(fen,Chess,validateFen);
 if(reason)return null;
 return new Chess(fen);
}
function repeated(g){const trail=studio.get().positionTrail;const key=repetitionKey(g.fen(),Chess);return trail.filter(f=>repetitionKey(f,Chess)===key).length>=3;}
function ended(g){return g.isGameOver()||repeated(g);}
function legalStatus(){
 const g=legalGame();if(!g)return '정식 규칙으로 플레이할 수 없는 배치야.';
 if(g.isCheckmate())return '체크메이트!';
 if(g.isStalemate())return '스테일메이트 · 무승부';
 if(repeated(g))return '삼중 반복 · 무승부';
 if(g.isDraw())return '무승부';
 return (g.turn()==='w'?'백 차례':'흑 차례')+(g.isCheck()?' · 체크!':'');
}
function closePromotion(){$('studioPromotion').hidden=true;$('studioPromotion').replaceChildren();promotionFen='';}
function applyLegal(uci,expected){
 if(expected&&studio.get().fen!==expected)return false;
 const g=legalGame();if(!g||ended(g))return false;
 const move=g.moves({verbose:true}).find(m=>m.from+m.to+(m.promotion||'')===uci);
 if(!move)return false;
 g.move({from:move.from,to:move.to,promotion:move.promotion});
 closePromotion();studio.play(parseStudioFen(g.fen()),move.san);studio.notify(legalStatus());return true;
}
function legalTap(sq){
 const g=legalGame(),state=studio.get();if(!g||ended(g))return;
 if(promotionFen)return;
 const piece=g.get(sq);
 if(piece?.color===g.turn()){studio.select(state.selection===sq?null:sq);return;}
 const choices=g.moves({verbose:true}).filter(m=>m.from===state.selection&&m.to===sq);
 if(choices.length===1){const m=choices[0];applyLegal(m.from+m.to+(m.promotion||''),state.fen);}
 else if(choices.length>1){
  promotionFen=state.fen;const box=$('studioPromotion');box.hidden=false;box.replaceChildren();
  for(const m of choices){const b=document.createElement('button');b.type='button';b.textContent=glyph[g.turn()==='w'?m.promotion.toUpperCase():m.promotion];b.onclick=()=>applyLegal(m.from+m.to+m.promotion,state.fen);box.append(b);}
  const cancel=document.createElement('button');cancel.textContent='취소';cancel.onclick=closePromotion;box.append(cancel);
 }else studio.notify('선택한 기물을 합법적으로 이동할 수 없는 칸이야.');
}
let targetCache={key:'',squares:new Set()};
function target(sq){
 const st=studio.get();
 if(!prefs.targets||st.mode!=='legal'||!st.selection)return false;
 const key=st.fen+':'+st.selection;
 if(key!==targetCache.key){const g=legalGame();targetCache={key,squares:new Set(g&&!ended(g)?g.moves({verbose:true}).filter(m=>m.from===st.selection).map(m=>m.to):[])};}
 return targetCache.squares.has(sq);
}
studio.hooks({
 autosave:()=>prefs.autosave,flip:value=>{prefs.flipped=value;savePrefs();},
 validateFen:value=>{try{parseStudioFen(value);return true;}catch{return false;}},
 piece:p=>makePiece({color:p===p.toUpperCase()?'w':'b',type:p.toLowerCase()},glyph[p]),
 targets:target,legalTap,legalStatus
});
$('legalMode').onclick=()=>{
 const problem=legalPosition(studio.get().fen,Chess,validateFen);
 if(problem){studio.notify('⚠️ '+problem);return;}
 closePromotion();studio.setMode('legal');studio.notify(legalStatus());
};
window.addEventListener('jiho-scenario-position-changed',()=>{if(promotionFen&&(studio.get().fen!==promotionFen||studio.get().mode!=='legal'))closePromotion();});
window.scenarioApplyLegalMove=applyLegal;
function applyPrefs(){
 document.documentElement.dataset.studioTheme=prefs.theme;
 document.documentElement.dataset.studioCoordinates=prefs.coordinates?'on':'off';
 document.documentElement.dataset.studioTargets=prefs.targets?'on':'off';
 $('studioPageTheme').value=prefs.theme;$('studioCoordinates').checked=prefs.coordinates;
 $('studioTargets').checked=prefs.targets;$('studioAutosave').checked=prefs.autosave;
 studio.orient(prefs.flipped);
}
$('studioPageTheme').onchange=e=>{prefs.theme=normalizePrefs({theme:e.target.value}).theme;savePrefs();applyPrefs();};
for(const [id,key] of [['studioCoordinates','coordinates'],['studioTargets','targets'],['studioAutosave','autosave']]){
 $(id).onchange=e=>{prefs[key]=e.target.checked;savePrefs();applyPrefs();};
}
$('studioResetPrefs').onclick=()=>{prefs=normalizePrefs(DEFAULT_PREFS);savePrefs();applyPrefs();};
const dlg=$('studioSettingsDialog');
$('studioSettings').onclick=()=>{if(typeof dlg.showModal==='function')dlg.showModal();else dlg.setAttribute('open','');};
$('studioSettingsClose').onclick=()=>{if(typeof dlg.close==='function')dlg.close();else dlg.removeAttribute('open');};
mountAppearanceSettings($('studioAppearance'));
window.addEventListener('jiho-appearance-changed',()=>{applyAppearance();studio.render();});
function accountUI(){
 const u=member();
 $('studioAccountStatus').textContent=u?u.name+' · '+premiumTierName():'로그인하지 않았어.';
 $('studioAccount').hidden=!u;$('studioSignup').hidden=!!u;$('studioLogin').hidden=!!u;
 applyAppearance();studio.render();
}
$('studioAccount').onclick=()=>openAccount('profile');
$('studioSignup').onclick=()=>openAccount('signup');
$('studioLogin').onclick=()=>{openAccount('login');document.getElementById('tabLogin')?.click();};
$('studioShop').onclick=()=>openAccount(member()?'purchases':'signup');
window.addEventListener('jiho-account-change',accountUI);
const groups=[...new Set(availablePresets().map(p=>p.group))];
$('studioPresetCount').textContent=String(availablePresets().length);
for(const group of groups){const o=document.createElement('option');o.value=group;o.textContent=group;$('studioPresetGroup').append(o);}
function refreshPresets(){
 const group=$('studioPresetGroup').value,select=$('studioPreset');select.replaceChildren();
 for(const p of availablePresets().filter(p=>group==='all'||p.group===group)){const o=document.createElement('option');o.value=p.id;o.textContent=p.name;select.append(o);}
 presetHint();
}
function presetHint(){const p=PRESETS.find(x=>x.id===$('studioPreset').value);$('studioPresetHint').textContent=p?p.group+' · '+(p.moves?p.moves.join(' '):p.fen.split(' ')[0]):'';}
$('studioPresetGroup').onchange=refreshPresets;$('studioPreset').onchange=presetHint;
function loadPreset(id){
 const p=availablePresets().find(x=>x.id===id);if(!p)return;
 try{closePromotion();studio.load(parseStudioFen(presetFen(p,Chess)),p.name);studio.notify(p.name+' 프리셋 적용 완료!');}catch(e){studio.notify('프리셋 불러오기 실패: '+e.message);}
}
$('studioLoadPreset').onclick=()=>loadPreset($('studioPreset').value);
for(const [id,p] of [['standard','start'],['empty','empty'],['horde','horde'],['chaos','queens']])$(id).onclick=()=>loadPreset(p);
$('studioFenLoad').onclick=()=>{try{closePromotion();studio.load(parseStudioFen($('studioFenInput').value));studio.notify('FEN 불러오기 완료!');}catch(e){studio.notify('⚠️ '+e.message);}};
function refreshSlots(){
 const select=$('studioSlot'),current=select.value;select.replaceChildren();
 slots.forEach((slot,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=(i+1)+' · '+(slot?.title||'빈 슬롯');select.append(o);});
 select.value=current||'0';
}
function saveSlots(next){if(!write(SLOTS,next))return false;slots=next;refreshSlots();return true;}
$('studioSlotSave').onclick=()=>{
 const i=Number($('studioSlot').value),st=studio.get();if(slots[i]&&!confirm('이 슬롯을 덮어쓸까?'))return;
 const next=slots.slice();next[i]={title:st.title||'새 시나리오',fen:st.fen,savedAt:Date.now()};
 if(saveSlots(next))studio.notify('슬롯 '+(i+1)+' 저장 완료!');
};
$('studioSlotLoad').onclick=()=>{const slot=slots[Number($('studioSlot').value)];if(!slot){studio.notify('빈 슬롯이야.');return;}closePromotion();studio.load(parseStudioFen(slot.fen),slot.title);studio.notify('시나리오를 불러왔어.');};
$('studioSlotDelete').onclick=()=>{const i=Number($('studioSlot').value);if(!slots[i]||!confirm('이 슬롯을 삭제할까?'))return;const next=slots.slice();next[i]=null;if(saveSlots(next))studio.notify('슬롯 삭제 완료');};
refreshPresets();refreshSlots();applyPrefs();accountUI();
