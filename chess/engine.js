// JIHO CHESS LAB: Stockfish 19 browser Worker loader.
// Prefer the self-hosted lite single-threaded JS + WASM pair. No cross-origin
// isolation is needed; they must be in this worker's folder on GitHub Pages.
// If CI has not installed those assets yet, retry with ASM-JS mirrors.
const candidates=[
  './stockfish-19-lite-single.js',
  'https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/stockfish-19-asm.js',
  'https://unpkg.com/stockfish@19.0.1/bin/stockfish-19-asm.js'
];
let started=false;
const failures=[];
for(const source of candidates){
 try{
  importScripts(source);
  started=true;
  break;
 }catch(error){
  failures.push(source+': '+String(error&&error.message||error));
 }
}
if(!started){
 self.postMessage('jiho-engine-error '+failures.join(' | ').slice(0,900));
}
