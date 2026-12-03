// JIHO CHESS LAB appearance settings — browser-local, independent of game rules.
import {member,isAdmin} from './account.js?v=account-full-language-20261203-6';
import {getGlitchEntitlement} from './glitch-mode.js';
// SVG piece assets: lichess-org/lila/public/piece (license notes in Lichess COPYING.md).
const STORAGE='jiho-chess-appearance-v2';
export const BOARD_THEMES=[
 {id:'classic',name:'🌿 Classic',light:'#eee3c9',dark:'#85a394'},
 {id:'walnut',name:'🪵 Walnut',light:'#ecd3ad',dark:'#876145'},
 {id:'ocean',name:'🌊 Ocean',light:'#d4eef9',dark:'#5d90b7'},
 {id:'space',name:'🌌 Space',light:'#7980a8',dark:'#313653'},
 {id:'gold',name:'👑 Golden',light:'#fff0bb',dark:'#b99143'},
 {id:'dark',name:'🌑 Midnight',light:'#a1a6b0',dark:'#3d4451'},
 {id:'pink',name:'💗 Rose',light:'#ffe9f0',dark:'#c785a4'},
 {id:'mono',name:'⚪ Monochrome',light:'#ededed',dark:'#8a8a8a'},
 {id:'forest',name:'🌲 Forest',light:'#d6e7cf',dark:'#59856c'},
 {id:'glitch',name:'👾 GLITCH Board',light:'#9986d7',dark:'#38205e',locked:true}
];
export const PIECE_THEMES=[
 {id:'unicode',name:'♟️ 기본 기물 (문자)'},
 {id:'chessnut',name:'♞ Chessnut SVG'},
 {id:'fantasy',name:'🪄 Fantasy SVG'},
 {id:'spatial',name:'✨ Spatial SVG'},
 {id:'rhosgfx',name:'🎮 RhosGFX SVG'},
 {id:'glitch',name:'👾 GLITCH Pieces',locked:true}
];
export function glitchAllowed(){
 const u=member();
 // Re-evaluate every time: the account can switch to the admin profile
 // while Settings is already open.
 return !!(u&&(isAdmin()||getGlitchEntitlement(u.id,false).pack));
}
const boardIds=new Set(BOARD_THEMES.map(x=>x.id));
const pieceIds=new Set(PIECE_THEMES.map(x=>x.id));
let theme={board:'classic',pieces:'unicode'};
try{
 const saved=JSON.parse(localStorage.getItem(STORAGE)||'null');
 if(saved && boardIds.has(saved.board) && pieceIds.has(saved.pieces))theme={board:saved.board,pieces:saved.pieces};
}catch{}
const css=`
/* Appearance theme variables only affect the board and chess pieces. */
#board{border-color:var(--chess-frame,#53606c)}
#board .square.light{background:var(--chess-light,#eee3c9)}
#board .square.dark{background:var(--chess-dark,#85a394)}
#board .square.selected{box-shadow:inset 0 0 0 100px var(--chess-selected,#f6e75c67)}
#board .square .piece-image{display:block;width:88%;height:88%;object-fit:contain;position:relative;z-index:1;pointer-events:none}
#board .square .piece-fallback{display:none}
#board .square .piece-fallback.is-visible{display:block}
#board .square .coord{color:var(--chess-label-light,#405146)}
#board .square.dark .coord{color:var(--chess-label-dark,#fff)}
#board .square .target{background:var(--chess-mark,#30564e8f)}
#board .square .target.capture{background:none;border-color:var(--chess-mark,#30564e8f)}
.chess-theme-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;margin:10px 0}
.chess-theme-choice{display:flex;flex-direction:column;align-items:stretch!important;gap:7px;background:#15253a!important;border:2px solid #45566d!important;color:#ecf7f2!important;padding:8px!important;min-width:0;border-radius:11px;cursor:pointer}
.chess-theme-choice.chosen{border-color:#83dcb3!important;background:#224b42!important}
.chess-theme-choice span{font-size:11px;font-weight:700;line-height:1.3}
.chess-theme-preview{height:43px;display:grid;grid-template-columns:repeat(4,1fr);overflow:hidden;border-radius:6px}
.chess-theme-preview i{display:block;min-width:0}
.chess-theme-preview-pieces{display:flex;align-items:center;justify-content:center;min-height:52px;gap:2px}
.chess-theme-preview-pieces img{width:34px;height:40px;object-fit:contain}
.chess-theme-preview-pieces span{font-size:29px}
.chess-theme-description{color:#a8bac9!important;font-size:11px!important}
body[data-chess-piece-theme="glitch"] #board .piece{filter:drop-shadow(3px -2px #00eeff) drop-shadow(-3px 2px #fc35c9);text-shadow:2px 0 #06ffff,-2px 0 #ff48da;font-family:monospace,serif}
body[data-chess-board-theme="glitch"] #board{border-color:#a363ff;box-shadow:0 0 18px #8c44ff99}
.chess-theme-choice:disabled{opacity:.45;cursor:not-allowed}

@media(max-width:400px){.chess-theme-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;
let ready=false;
function ensureCSS(){
 if(ready)return;
 const node=document.createElement('style');node.id='jiho-appearance-theme';node.textContent=css;
 document.head.append(node);ready=true;
}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(theme));}catch{}}
export function getAppearance(){return {...theme};}
export function setAppearance(part,value){
 if(value==='glitch'&&!glitchAllowed())return;
 if(part==='board'&&boardIds.has(value))theme.board=value;
 else if(part==='pieces'&&pieceIds.has(value))theme.pieces=value;
 else return;
 save();applyAppearance();
 window.dispatchEvent(new Event('jiho-appearance-changed'));
}
export function applyAppearance(){
 ensureCSS();
 const board=BOARD_THEMES.find(x=>x.id===(theme.board==='glitch'&&!glitchAllowed()?'classic':theme.board))||BOARD_THEMES[0];
 const root=document.documentElement;
 root.style.setProperty('--chess-light',board.light);
 root.style.setProperty('--chess-dark',board.dark);
 root.style.setProperty('--chess-frame',board.dark);
 root.style.setProperty('--chess-selected','#f6e75c67');
 root.style.setProperty('--chess-mark',board.id==='space'?'#f3c4719a':'#30564e8f');
 root.style.setProperty('--chess-label-light',board.id==='space'?'#161b35':'#3e5145');
 root.style.setProperty('--chess-label-dark','#ffffff');
 document.body.dataset.chessBoardTheme=board.id;
 document.body.dataset.chessPieceTheme=theme.pieces==='glitch'&&!glitchAllowed()?'unicode':theme.pieces;
}
const base='https://raw.githubusercontent.com/lichess-org/lila/master/public/piece/';
export function pieceImageUrl(piece){
 if(!piece||theme.pieces==='unicode'||theme.pieces==='glitch')return null;
 const name=(piece.color==='w'?'w':'b')+piece.type.toUpperCase()+'.svg';
 return base+theme.pieces+'/'+name;
}
export function makePiece(piece,glyph){
 const fallback=document.createElement('span');
 fallback.className='piece p'+piece.color;
 fallback.textContent=glyph;
 const url=pieceImageUrl(piece);
 if(!url)return fallback;
 const img=document.createElement('img');
 img.className='piece-image';
 img.src=url;
 img.alt=(piece.color==='w'?'백 ':'흑 ')+({k:'킹',q:'퀸',r:'룩',b:'비숍',n:'나이트',p:'폰'}[piece.type]||'기물');
 img.loading='eager';
 img.decoding='async';
 // A failed remote asset must leave a recognizable chess piece.
 img.onerror=()=>{
  img.remove();
  fallback.classList.add('is-visible','piece-fallback');
 };
 const wrap=document.createElement('span');
 wrap.style.cssText='display:grid;place-items:center;width:100%;height:100%;pointer-events:none';
 wrap.append(img,fallback);
 fallback.classList.add('piece-fallback');
 return wrap;
}
function boardPreview(item){
 const grid=document.createElement('div');grid.className='chess-theme-preview';
 for(let i=0;i<8;i++){
  const cell=document.createElement('i');
  cell.style.background=((Math.floor(i/4)+(i%4))%2===0?item.light:item.dark);
  grid.append(cell);
 }
 return grid;
}
function piecePreview(item){
 const el=document.createElement('div');el.className='chess-theme-preview-pieces';
 if(item.id==='unicode'||item.id==='glitch'){el.innerHTML='<span>'+(item.id==='glitch'?'👾 ♞ ✨':'♔ ♞ ♛')+'</span>';return el;}
 for(const file of ['wK.svg','wN.svg','bQ.svg']){
  const image=document.createElement('img');
  image.src=base+item.id+'/'+file;
  image.alt='기물 미리보기';
  image.onerror=()=>{image.replaceWith(document.createTextNode(file[0]==='w'?'♔':'♛'));};
  el.append(image);
 }
 return el;
}
export function mountAppearanceSettings(parent){
 applyAppearance();
 const section=document.createElement('section');
 section.className='settings-section';
 section.innerHTML='<h3>🎨 체스판 & 말 디자인</h3><p class="chess-theme-description">고른 테마는 즉시 적용되고, 아이폰 Safari에 저장돼.</p><strong>체스판 테마</strong>';
 const boardGrid=document.createElement('div');boardGrid.className='chess-theme-grid';
 const pieceTitle=document.createElement('strong');pieceTitle.textContent='기물 SVG 디자인';
 const pieceGrid=document.createElement('div');pieceGrid.className='chess-theme-grid';
 const info=document.createElement('p');info.className='chess-theme-description';
 info.textContent='👾 GLITCH Board와 GLITCH Pieces는 관리자 계정에서 기본 제공돼. 일반 계정은 보스 해금과 GodMyGL 쿠폰이 필요해. SVG 기물은 Lichess 오픈소스 세트에서 제공돼.';
 const create=(items,container,part)=>{
  for(const item of items){
   const btn=document.createElement('button');btn.type='button';
   const locked=!!item.locked&&!glitchAllowed();
   btn.dataset.themePart=part;
   btn.dataset.themeId=item.id;
   btn.dataset.themeName=item.name;
   btn.disabled=locked;
   btn.className='chess-theme-choice'+(theme[part]===item.id?' chosen':'');
   btn.append(part==='board'?boardPreview(item):piecePreview(item));
   const title=document.createElement('span');title.className='chess-theme-name';title.textContent=item.name+(locked?' 🔒':'');btn.append(title);
   btn.setAttribute('aria-pressed',String(theme[part]===item.id));
   btn.onclick=()=>{
    if(item.locked&&!glitchAllowed()){syncGlitchChoiceLocks();return;}
    setAppearance(part,item.id);
    for(const child of container.children){
     child.classList.toggle('chosen',child===btn);
     child.setAttribute('aria-pressed',String(child===btn));
    }
   };
   container.append(btn);
  }
 };
 create(BOARD_THEMES,boardGrid,'board');
 create(PIECE_THEMES,pieceGrid,'pieces');
 section.append(boardGrid,pieceTitle,pieceGrid,info);
 parent.prepend(section);
 syncGlitchChoiceLocks();
}
// Account changes can occur AFTER the settings theme tiles were rendered.
// Update existing tiles instead of leaving an obsolete locked button behind.
export function syncGlitchChoiceLocks(){
 const allowed=glitchAllowed();
 for(const button of document.querySelectorAll('.chess-theme-choice[data-theme-id="glitch"]')){
  button.disabled=!allowed;
  const label=button.querySelector('.chess-theme-name');
  if(label)label.textContent=button.dataset.themeName+(allowed?'':' 🔒');
 }
 applyAppearance();
}
// A settings panel can stay open while switching to the administrator profile.
window.addEventListener('jiho-account-change',syncGlitchChoiceLocks);
window.addEventListener('jiho-glitch-changed',syncGlitchChoiceLocks);
// Observe the existing settings dialog as it swaps views, without changing
// BGM, account, admin or feedback features.
export function connectAppearanceToSettings(){
 const target=document.getElementById('settingsBody');
 if(!target)return;
 const attach=()=>{
  if(!document.getElementById('bgmToggle'))return;
  if(target.querySelector('#jihoAppearanceSection'))return;
  mountAppearanceSettings(target);
  const section=target.querySelector('section.settings-section');
  if(section)section.id='jihoAppearanceSection';
 };
 const observer=new MutationObserver(attach);
 observer.observe(target,{childList:true});
 attach();
 return ()=>observer.disconnect();
}
applyAppearance();
