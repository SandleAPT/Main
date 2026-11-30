// Stockfish 19 ASM-JS browser worker, with alternate trusted CDN fallback.
// The upstream engine is GPL-3.0 (https://github.com/nmrugg/stockfish.js).
// Loading failures must be reported to the parent instead of silently crashing.
const sources=[
 'https://cdn.jsdelivr.net/npm/stockfish@19.0.1/bin/stockfish-19-asm.js',
 'https://unpkg.com/stockfish@19.0.1/bin/stockfish-19-asm.js',
 'https://cdn.jsdelivr.net/gh/nmrugg/stockfish.js@v19.0.1/bin/stockfish-19-asm.js'
];
let success=false,errors=[];
for(const source of sources){
 try{
  importScripts(source);
  success=true;
  break;
 }catch(error){
  errors.push((error&&error.message)||String(error));
 }
}
if(!success){
 self.postMessage('jiho-engine-error CDN 다운로드 실패: '+errors.join(' | ').slice(0,600));
}
