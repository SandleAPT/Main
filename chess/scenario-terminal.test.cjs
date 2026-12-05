// Regression harness: real editor scripts, chess.js and account persistence;
// DOM and Stockfish Worker transport are deterministic test doubles.
// Run: node chess/scenario-terminal.test.cjs
// To reproduce against the original source, call run(sources, {baseline:true}).
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const names=['scenario.html','scenario-studio-core.js','scenario-studio.js','scenario-analysis.js','chess-lib.js','account.js'];
const withoutImports=s=>s.replace(/^import .*;\s*$/gm,'');
const withoutExports=s=>s.replace(/\bexport /g,'');
function makeFixture(sources){
 const h=sources['scenario.html'];
 const {Chess,validateFen}=new Function(sources['chess-lib.js'].replace(/export\s*\{[^}]*\};/,'')+'\nreturn {Chess,validateFen};')();
 const core=new Function(withoutExports(sources['scenario-studio-core.js'])+'\nreturn {PRESETS,availablePresets,repetitionKey,presetFen,parseStudioFen,legalPosition,normalizePrefs,DEFAULT_PREFS,SLOT_COUNT,validSlot,...(typeof scenarioOutcome==="function"?{scenarioOutcome}:{}),...(typeof scenarioPositionKey==="function"?{scenarioPositionKey}:{})};')();
 const nodes=new Map(),events=new Map(),storage=new Map(),workers=[],timers=new Map();
 let timerId=0;
 class Node{
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.dataset={};this.attrs={};this._value='';this.textContent='';this.hidden=false;this.disabled=false;this.checked=false;this.className='';this.classList={add:x=>{this.className+=' '+x;},toggle:()=>{},contains:x=>this.className.includes(x)};}
  get value(){return this._value||this.children.find(x=>x.tag==='option')?.value||'';}
  set value(v){this._value=String(v);}
  append(...x){this.children.push(...x);for(const e of x)e.parent=this;}
  replaceChildren(...x){this.children=[];this.append(...x);}
  setAttribute(k,v){this.attrs[k]=String(v);}
  getAttribute(k){return this.attrs[k];}
  querySelectorAll(s){return this.children.filter(x=>x.className?.includes(s.slice(1)));}
  querySelector(s){return this.querySelectorAll(s)[0]||null;}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}
  addEventListener(){}
  click(){if(!this.disabled)this.onclick?.();}
 }
 for(const m of h.matchAll(/\bid="([^"]+)"/g))nodes.set(m[1],new Node('div'));
 const $=id=>nodes.get(id);
 $('title').value='Test';$('turn').value='w';$('studioPresetGroup').value='all';$('scenarioAnalyzeTime').value='1200';$('scenarioMultiPV').value='3';
 const document={getElementById:id=>nodes.get(id)||null,createElement:t=>new Node(t),createElementNS:(_n,t)=>new Node(t),documentElement:new Node('html'),body:new Node('body'),head:new Node('head')};
 const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
 const window={addEventListener:(n,fn)=>events.set(n,[...(events.get(n)||[]),fn]),dispatchEvent:e=>{for(const fn of events.get(e.type)||[])fn(e);},location:{}};
 const Event=function(type){this.type=type;};
 const STORE='jiho-chess-local-accounts-v1';
 localStorage.setItem(STORE,JSON.stringify({users:[{id:'test',name:'Test',scenarioReviewUsed:false,trialUsed:false,premium:false}],current:'test'}));
 // Execute actual account.js entitlement and persistence code, with unrelated imports stubbed.
 const account=new Function('localStorage','window','Event','tokenOwns',withoutExports(withoutImports(sources['account.js']))+'\nreturn {member,useScenarioReview,hasScenarioReviewUnlimited,premiumTierName};')(localStorage,window,Event,()=>false);
 let charges=0;
 const useScenarioReview=()=>{charges++;return account.useScenarioReview();};
 class Worker{
  constructor(){this.commands=[];workers.push(this);}
  postMessage(s){this.commands.push(s);}
  terminate(){this.terminated=true;}
  emit(data){this.onmessage?.({data});}
 }
 const classic=h.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1];
 new Function('document','window','localStorage','Event',classic)(document,window,localStorage,Event);
 const dependencies={document,window,localStorage,Event,Chess,validateFen,...core,member:account.member,openAccount:()=>{},premiumTierName:account.premiumTierName,mountAppearanceSettings:()=>{},makePiece:(_p,g)=>{const n=new Node('span');n.textContent=g;return n;},applyAppearance:()=>{},glitchAllowed:()=>false,confirm:()=>true,useScenarioReview,hasScenarioReviewUnlimited:account.hasScenarioReviewUnlimited,Worker,setTimeout:fn=>{const id=++timerId;timers.set(id,fn);return id;},clearTimeout:id=>timers.delete(id)};
 const execute=src=>new Function(...Object.keys(dependencies),withoutImports(src))(...Object.values(dependencies));
 execute(sources['scenario-studio.js']);execute(sources['scenario-analysis.js']);
 const st=window.scenarioStudio;
 const cell=sq=>$('board').children.find(x=>x.getAttribute('aria-label')?.startsWith(sq+' '));
 const play=(from,to)=>{cell(from).click();cell(to).click();};
 const load=fen=>{st.load(core.parseStudioFen(fen));$('legalMode').click();};
 const start=()=>{$('standard').click();$('legalMode').click();};
 const cycle=()=>{for(const [from,to] of [['g1','f3'],['g8','f6'],['f3','g1'],['f6','g8']])play(from,to);};
 const analyze=()=>$('scenarioAnalyze').click();
 const deliver=(move,worker=workers.at(-1))=>{worker.emit('uciok');worker.emit('readyok');worker.emit('info depth 12 multipv 1 score cp 27 pv '+move+'\nbestmove '+move);};
 return {$,st,Chess,core,workers,account,play,load,start,cycle,analyze,deliver,charges:()=>charges,used:()=>JSON.parse(localStorage.getItem(STORE)).users[0].scenarioReviewUsed,downloadUsed:()=>JSON.parse(localStorage.getItem(STORE)).users[0].trialUsed};
}
function run(sources,{baseline=false}={}){
 const results=[];
 const test=(name,fn)=>{fn();results.push(name);};
 const repeated=()=>{const f=makeFixture(sources);f.start();f.cycle();f.cycle();assert.match(f.$('hint').textContent,/삼중 반복/);assert.equal(new f.Chess(f.st.get().fen).isGameOver(),false);return f;};
 if(baseline){
  const f=repeated();
  f.analyze();assert.equal(f.workers.length,1);assert.equal(f.used(),false);
  f.deliver('e2e4');
  assert.equal(f.used(),true);assert.equal(f.charges(),1);assert.equal(f.$('scenarioApplyBest').disabled,false);
  const before=f.st.get().fen;f.$('scenarioApplyBest').click();assert.equal(f.st.get().fen,before);
  return {reproduced:true,workerStarted:true,trialBeforeBestmove:false,trialAfterBestmove:true,recommendationEnabled:true,applyRejected:true};
 }
 const blocked=(f,reason)=>{
  const count=f.workers.length;
  f.analyze();assert.equal(f.workers.length,count);assert.equal(f.charges(),0);
  assert.equal(f.used(),false);assert.equal(f.downloadUsed(),false);
  assert.equal(f.$('scenarioApplyBest').disabled,true);assert.match(f.$('scenarioAnalysisStatus').textContent,reason);
 };
 test('threefold blocks analysis before Worker or trial consumption',()=>blocked(repeated(),/삼중 반복/));
 test('checkmate blocks analysis and preserves trial',()=>{const f=makeFixture(sources);f.start();for(const m of [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']])f.play(...m);assert.match(f.$('hint').textContent,/체크메이트/);blocked(f,/체크메이트/);});
 test('stalemate blocks analysis and preserves trial',()=>{const f=makeFixture(sources);f.load('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');assert.match(f.$('hint').textContent,/스테일메이트/);blocked(f,/스테일메이트/);});
 test('insufficient material blocks analysis and preserves trial',()=>{const f=makeFixture(sources);f.load('7k/8/8/8/8/8/8/K7 w - - 0 1');blocked(f,/무승부/);});
 test('50-move rule blocks analysis and preserves trial',()=>{const f=makeFixture(sources);f.load('7k/8/8/8/8/8/4R3/4K3 w - - 100 51');blocked(f,/무승부/);});
 test('undo threefold enables analysis; only successful result spends one trial',()=>{const f=repeated();blocked(f,/삼중 반복/);f.$('undo').click();assert.doesNotMatch(f.$('hint').textContent,/삼중 반복/);f.analyze();assert.equal(f.workers.length,1);assert.equal(f.used(),false);f.deliver('f6g8');assert.equal(f.charges(),1);assert.equal(f.used(),true);assert.equal(f.downloadUsed(),false);assert.equal(f.$('scenarioApplyBest').disabled,false);});
 test('undo then redo restores threefold guard and cancels in-flight analysis',()=>{const f=repeated();f.$('undo').click();f.analyze();const w=f.workers[0];f.$('redo').click();assert.equal(w.terminated,true);f.deliver('f6g8',w);blocked(f,/삼중 반복/);});
 test('undo checkmate allows analysis without an early charge',()=>{const f=makeFixture(sources);f.start();for(const m of [['f2','f3'],['e7','e5'],['g2','g4'],['d8','h4']])f.play(...m);blocked(f,/체크메이트/);f.$('undo').click();f.analyze();assert.equal(f.workers.length,1);assert.equal(f.used(),false);f.deliver('d8h4');assert.equal(f.charges(),1);assert.equal(f.used(),true);});
 test('loading identical FEN as a new scenario clears history and allows analysis',()=>{const f=repeated();const same=f.st.get().fen;f.load(same);assert.equal(f.st.get().positionTrail.length,0);f.analyze();assert.equal(f.workers.length,1);f.deliver('e2e4');assert.equal(f.used(),true);});
 test('same-FEN history change invalidates old Worker result',()=>{const f=repeated();const same=f.st.get().fen;f.load(same);f.analyze();const w=f.workers[0];f.$('undo').click();assert.equal(f.st.get().fen,same);assert.match(f.$('hint').textContent,/삼중 반복/);assert.equal(w.terminated,true);f.deliver('e2e4',w);blocked(f,/삼중 반복/);});
 test('cancelled analysis preserves trial',()=>{const f=makeFixture(sources);f.start();f.analyze();const w=f.workers[0];f.$('scenarioAnalyzeStop').click();f.deliver('e2e4',w);assert.equal(f.used(),false);assert.equal(f.charges(),0);});
 test('engine failure preserves trial even if a late message arrives',()=>{const f=makeFixture(sources);f.start();f.analyze();const w=f.workers[0];w.onerror();f.deliver('e2e4',w);assert.equal(f.used(),false);assert.equal(f.charges(),0);});
 test('invalid bestmove preserves trial',()=>{const f=makeFixture(sources);f.start();f.analyze();f.workers[0].emit('bestmove a1a8');assert.equal(f.used(),false);assert.equal(f.charges(),0);});
 test('invalid sandbox position preserves trial',()=>{const f=makeFixture(sources);f.$('empty').click();blocked(f,/킹/);});
 test('ordinary position consumes only once even on duplicate bestmove',()=>{const f=makeFixture(sources);f.start();f.analyze();const w=f.workers[0];f.deliver('e2e4',w);w.emit('bestmove e2e4');assert.equal(f.used(),true);assert.equal(f.charges(),1);assert.equal(f.downloadUsed(),false);});
 test('board flip keeps valid result and recommendation',()=>{const f=makeFixture(sources);f.start();f.analyze();f.deliver('e2e4');f.$('flip').click();assert.equal(f.$('scenarioApplyBest').disabled,false);f.$('scenarioApplyBest').click();assert.equal(f.st.get().board.e4,'P');});
 return {passed:results.length,tests:results};
}
module.exports={run,names};
if(require.main===module){const sources=Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(__dirname,n),'utf8')]));const result=run(sources,{baseline:process.argv.includes('--baseline')});console.log(JSON.stringify(result,null,2));}
