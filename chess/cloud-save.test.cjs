// Run: node chess/cloud-save.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'cloud-save.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const user={id:'test-account',name:'Test'};
const moves=['d2d4','d7d5','c2c4'];
function harness(initial=false){
 const storage=new Map(),events=[];
 const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const window={dispatchEvent:e=>events.push(e.type)};
 const api=new Function('localStorage','window','Event',source.replace(/export /g,'')+'\nreturn {createChessBackup,validateChessBackup,importChessBackup};')(localStorage,window,class {constructor(type){this.type=type;}});
 let flipped=initial,restored=[],calls=0,profileCalls=0;
 const restoreMoves=(m,options={})=>{calls++;if(m.includes('e2e5'))return false;restored=m.slice();if(typeof options.flipped==='boolean')flipped=options.flipped;return true;};
 const restoreProfile=()=>{profileCalls++;return true;};
 return {api,storage,events,restoreMoves,restoreProfile,state:()=>({flipped,restored,calls,profileCalls})};
}
for(const flipped of [true,false])test('round trip explicit orientation '+flipped,()=>{
 const h=harness(!flipped);const b=h.api.createChessBackup(user,moves,{flipped});const data=JSON.parse(b.content);
 assert.equal(data.version,1);assert.equal(data.game.flipped,flipped);
 h.api.importChessBackup(b.content,user,h);
 assert.deepEqual(h.state(),{flipped,restored:moves,calls:1,profileCalls:1});
});
for(const initial of [true,false])test('legacy v1 preserves current orientation '+initial,()=>{
 const h=harness(initial);const b=h.api.createChessBackup(user,moves);
 assert.equal(Object.hasOwn(JSON.parse(b.content).game,'flipped'),false);
 h.api.importChessBackup(b.content,user,h);
 assert.equal(h.state().flipped,initial);assert.deepEqual(h.state().restored,moves);
});
for(const value of ['false',0,null,{},[]])test('reject malformed orientation '+JSON.stringify(value),()=>{
 const h=harness(true);const b=JSON.parse(h.api.createChessBackup(user,moves).content);b.game.flipped=value;
 assert.throws(()=>h.api.importChessBackup(JSON.stringify(b),user,h));
 assert.deepEqual(h.state(),{flipped:true,restored:[],calls:0,profileCalls:0});assert.equal(h.events.length,0);
});
test('empty game keeps explicit orientation',()=>{const h=harness(false);h.api.importChessBackup(h.api.createChessBackup(user,[],{flipped:true}).content,user,h);assert.equal(h.state().flipped,true);assert.deepEqual(h.state().restored,[]);});
test('other account rejected before restore',()=>{const h=harness();assert.throws(()=>h.api.importChessBackup(h.api.createChessBackup(user,moves,{flipped:true}).content,{id:'other'},h));assert.equal(h.state().calls,0);});
test('illegal move callback prevents profile and orientation change',()=>{const h=harness(false);const b=h.api.createChessBackup(user,['e2e5'],{flipped:true});assert.throws(()=>h.api.importChessBackup(b.content,user,h));assert.deepEqual(h.state(),{flipped:false,restored:[],calls:1,profileCalls:0});});
test('manual save inside backup preserves its own direction',()=>{const h=harness();const key='jiho-chess-saved-game-v1-'+user.id;h.storage.set(key,JSON.stringify({moves,flipped:false}));const b=h.api.createChessBackup(user,moves,{flipped:true});h.storage.delete(key);h.api.importChessBackup(b.content,user,h);assert.equal(JSON.parse(h.storage.get(key)).flipped,false);assert.equal(h.state().flipped,true);});
test('live entry passes direction and restore only applies after validation',()=>{assert.match(html,/createChessBackup\(u,moves\.map\(m=>m\.uci\),\{flipped\}\)/);const fn=html.slice(html.indexOf('function restoreGame('),html.indexOf('function setupShareMenu('));assert.ok(fn.indexOf('}catch{return false;}')<fn.indexOf('battle?.stop()'));assert.match(fn,/if\(typeof options\.flipped==='boolean'\)flipped=options\.flipped/);});

const chessSource=fs.readFileSync(path.join(__dirname,'chess-lib.js'),'utf8');
const Chess=new Function(chessSource.replace(/export\s*\{[^}]*\};/,'')+'\nreturn Chess;')();
function realRestoreHarness(initial){
 const fn=html.slice(html.indexOf('function restoreGame('),html.indexOf('function setupShareMenu('));
 return new Function('Chess','initial',`
 let flipped=initial,moves=[],cursor=0,selected=null,scores={},customFen=null,lastReviewMeta=null,rvcReviewReady=false,stopped=0;
 const battle={stop(){stopped++}},rvcSheetController={reset(){}},settingsController={resetBack(){}};
 const closePromotion=()=>{},$=()=>({textContent:''}),draw=()=>{},schedule=()=>{};
 `+fn+`
 return {restoreMoves:restoreGame,state:()=>({flipped,moves:moves.map(m=>m.uci),fen:moves.at(-1)?.fen||new Chess().fen(),stopped})};
 `)(Chess,initial);
}
for(const flipped of [true,false])test('real chess restore: '+flipped,()=>{
 const h=harness(),live=realRestoreHarness(!flipped);
 const b=h.api.createChessBackup(user,moves,{flipped});
 h.api.importChessBackup(b.content,user,{restoreMoves:live.restoreMoves,restoreProfile:h.restoreProfile});
 const expected=new Chess();for(const m of moves)expected.move({from:m.slice(0,2),to:m.slice(2,4)});
 assert.deepEqual(live.state(),{flipped,moves,fen:expected.fen(),stopped:1});
});
test('real chess rejects illegal move without changing board or stopping battle',()=>{
 const h=harness(),live=realRestoreHarness(true);
 assert.equal(live.restoreMoves(moves,{flipped:true}),true);
 const before=live.state();
 const b=h.api.createChessBackup(user,['e2e5'],{flipped:false});
 assert.throws(()=>h.api.importChessBackup(b.content,user,{restoreMoves:live.restoreMoves,restoreProfile:h.restoreProfile}));
 assert.deepEqual(live.state(),before);assert.equal(h.state().profileCalls,0);
});
test('real chess legacy backup preserves board direction',()=>{
 const h=harness(),live=realRestoreHarness(true);
 h.api.importChessBackup(h.api.createChessBackup(user,moves).content,user,{restoreMoves:live.restoreMoves,restoreProfile:h.restoreProfile});
 assert.equal(live.state().flipped,true);assert.deepEqual(live.state().moves,moves);
});
