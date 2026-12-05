// Stockfish best-move inspector for custom scenario positions.
// This never alters the sandbox placement or awards rated-match achievements.
import { Chess, validateFen } from './chess-lib.js';
import { useScenarioReview, hasScenarioReviewUnlimited, openAccount, member } from './account.js?v=account-full-language-20261203-6';

const $=id=>document.getElementById(id);
const runButton=$('scenarioAnalyze');
const stopButton=$('scenarioAnalyzeStop');
const detail=$('scenarioAnalysisResult');
const info=$('scenarioAnalysisStatus');
const depthInput=$('scenarioAnalyzeTime');
const stage=$('board');
const applyButton=$('scenarioApplyBest'),multiInput=$('scenarioMultiPV');
let variants=new Map(),chosenMove=null,reviewMemberId=null,reviewCharged=false,observedFen=$('fen').textContent.trim();
let engine=null;
let timer=null;
let serial=0;
let analysedFen='';
let currentChess=null;
let bestPv='';
let evaluatedScore=null;
let achievedDepth=0;

function status(text,error=false) {
 info.textContent=text;
 info.classList.toggle('error',error);
}
function dismissArrow(){
 const previous=stage.querySelector('.scenario-bestmove-arrow');
 if(previous)previous.remove();
}
function closeEngine(){
 if(timer!==null){clearTimeout(timer);timer=null;}
 if(engine){engine.terminate();engine=null;}
 stopButton.disabled=true;
}
function resetAnalysis(){
 serial++;
 closeEngine();
 dismissArrow();
 currentChess=null;
 analysedFen='';
 bestPv='';
 evaluatedScore=null;
 achievedDepth=0;variants.clear();chosenMove=null;reviewMemberId=null;reviewCharged=false;applyButton.disabled=true;
 detail.textContent='배치를 완료한 뒤 분석 버튼을 눌러 줘.';
 status('아직 분석하지 않았어.');
 runButton.disabled=false;
}
function getFen(){return $('fen').textContent.trim();}
function validScenario(fen){
 const placement=fen.split(' ')[0];
 const pieces=placement.replace(/[1-8/]/g,'');
 const counts={};
 for(const p of pieces)counts[p]=(counts[p]||0)+1;
 if(counts.K!==1||counts.k!==1)return '백과 흑에 킹이 정확히 하나씩 있어야 분석할 수 있어.';
 if((counts.P||0)>8||(counts.p||0)>8)return '일반 체스 엔진은 한쪽 폰이 8개보다 많은 호드 배치를 지원하지 않아.';
 if([...pieces].filter(p=>p===p.toUpperCase()).length>16||
    [...pieces].filter(p=>p===p.toLowerCase()).length>16)
    return '일반 체스 엔진은 한쪽에 기물이 16개를 초과하는 특수 배치를 지원하지 않아.';
 const checked=validateFen(fen);
 if(!checked.ok)return '정식 체스 배치가 아니야: '+checked.error;
 try{
  const chess=new Chess(fen);
  if(chess.isGameOver())return '현재 위치는 이미 종료된 대국이야. 추천할 다음 수가 없어.';
  if(!chess.moves().length)return '이 위치에서는 합법적인 수가 없어.';
  // Ensure the side that just moved is not illegally still in check.
  const opponent=new Chess(fen.replace(/ (w|b) /,(whole,color)=>color==='w'?' b ':' w ').replace(/ [a-h][36] /,' - '));
  if(opponent.isCheck())return '마지막으로 둔 쪽의 킹이 체크 상태라 정식 분석을 할 수 없어.';
  return null;
 }catch(error){return '정식 분석이 불가능한 배치야: '+error.message;}
}
function findMove(chess,uci){
 if(!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci||''))return null;
 return chess.moves({verbose:true}).find(move=>move.from===uci.slice(0,2)&&move.to===uci.slice(2,4)&&(move.promotion||'')===(uci[4]||''))||null;
}
function arrowSquare(sq){
 const cells=[...stage.querySelectorAll('.cell')];
 const i=cells.findIndex(cell=>cell.getAttribute('aria-label')?.startsWith(sq));
 if(i<0)return null;
 return {x:(i%8)*100+50,y:Math.floor(i/8)*100+50};
}
function drawArrow(move){
 dismissArrow();
 const from=arrowSquare(move.from),to=arrowSquare(move.to);
 if(!from||!to)return;
 const ns='http://www.w3.org/2000/svg';
 const el=tag=>document.createElementNS(ns,tag);
 const svg=el('svg');
 svg.classList.add('scenario-bestmove-arrow');
 svg.setAttribute('viewBox','0 0 800 800');
 svg.setAttribute('aria-hidden','true');
 svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;';
 const defs=el('defs'),marker=el('marker'),arrow=el('path');
 marker.id='jiho-scenario-arrowhead';
 marker.setAttribute('markerWidth','6');
 marker.setAttribute('markerHeight','6');
 marker.setAttribute('refX','5');
 marker.setAttribute('refY','3');
 marker.setAttribute('orient','auto');
 arrow.setAttribute('d','M 0 0 L 6 3 L 0 6 Z');
 arrow.setAttribute('fill','#f9c846');
 marker.append(arrow);defs.append(marker);svg.append(defs);
 const line=el('line');
 line.setAttribute('x1',String(from.x));
 line.setAttribute('y1',String(from.y));
 line.setAttribute('x2',String(from.x+(to.x-from.x)*.82));
 line.setAttribute('y2',String(from.y+(to.y-from.y)*.82));
 line.setAttribute('stroke','#f9c846');
 line.setAttribute('stroke-width','18');
 line.setAttribute('stroke-linecap','round');
 line.setAttribute('marker-end','url(#jiho-scenario-arrowhead)');
 svg.append(line);stage.append(svg);
}
function displayBest(move,analysis){
 chosenMove=move;applyButton.disabled=false;drawArrow(move);
 const who=analysedFen.split(' ')[1]==='w'?'백':'흑';
 const score=evaluatedScore===null?'평가점수 준비 중':evaluatedScore.type==='mate'?'메이트 '+evaluatedScore.value:
  (evaluatedScore.value>=0?'+':'')+(evaluatedScore.value/100).toFixed(2)+' 폰 (현재 차례 기준)';
 detail.replaceChildren();
 const heading=document.createElement('strong');
 heading.textContent='🏹 '+who+' 최선의 수: '+move.san;
 const explanation=document.createElement('p');
 explanation.textContent=move.from+' → '+move.to+' · 엔진 분석 깊이 '+achievedDepth+' · '+score;
 const note=document.createElement('p');
 note.textContent='노란 화살표가 추천 이동을 가리켜. 이는 정식 체스 규칙에 따른 분석이고, 자유 플레이 이동 규칙에는 적용되지 않아.';
 detail.append(heading,explanation,note);
 const candidates=[...variants.entries()].sort((a,b)=>a[0]-b[0]);
 for(const [rank,v] of candidates){
  const candidate=findMove(currentChess,v.pv[0]);if(!candidate)continue;
  const replay=new Chess(analysedFen),sans=[];
  for(const u of v.pv.slice(0,8)){const m=findMove(replay,u);if(!m)break;sans.push(m.san);replay.move({from:m.from,to:m.to,promotion:m.promotion});}
  const row=document.createElement('div');row.className='pv-row';const label=document.createElement('span');label.textContent='#'+rank+' · '+candidate.san+' · '+(v.type==='mate'?'M'+v.value:(v.value/100).toFixed(2))+' · D'+v.depth+' · '+sans.join(' ');
  const pick=document.createElement('button');pick.type='button';pick.textContent='보기';pick.onclick=()=>{chosenMove=candidate;drawArrow(candidate);applyButton.disabled=false;};row.append(label,pick);detail.append(row);
 }
 status('✅ Stockfish가 최선의 수를 찾았어!');
}
function analyze(){
 resetAnalysis();
 const fen=getFen();
 const problem=validScenario(fen);
 if(problem){status('⚠️ '+problem,true);detail.textContent='먼저 기물 배치를 수정한 뒤 다시 분석해 줘.';return;}
 const user=member();
 if(!user||(!hasScenarioReviewUnlimited()&&user.scenarioReviewUsed)){
  status('🔒 '+(!user?'먼저 로그인해 줘.':'시나리오 RVC 1회 체험을 사용했어.'),true);
  detail.replaceChildren();
  const button=document.createElement('button');button.textContent='🛒 구매목록 → 시나리오 리뷰 무제한';
  button.onclick=()=>openAccount(user?'purchases':'signup');detail.append(button);
  return;
 }
 currentChess=new Chess(fen);
 analysedFen=fen;reviewMemberId=user.id;
 const id=++serial;
 runButton.disabled=true;
 stopButton.disabled=false;
 status('🤖 Stockfish 19 Lite 엔진 준비 중…');
 const milliseconds=Math.min(5000,Math.max(650,Number(depthInput.value)||1000));
 const multipv=[1,3,5].includes(Number(multiInput.value))?Number(multiInput.value):3;
 try{
  engine=new Worker('./stockfish-19-lite-single.js?v=scenario-bestmove-1');
  timer=setTimeout(()=>{
   if(id!==serial)return;
   closeEngine();runButton.disabled=false;
   status('⚠️ 분석이 오래 걸려 중단했어. 빠른 분석으로 다시 시도해 봐.',true);
  },Math.max(30000,milliseconds+20000));
  engine.onerror=()=>{
   if(id!==serial)return;
   closeEngine();runButton.disabled=false;
   status('⚠️ Stockfish 엔진을 불러오지 못했어. 연결을 확인해 줘.',true);
  };
  engine.onmessage=event=>{
   if(id!==serial||getFen()!==analysedFen||member()?.id!==reviewMemberId)return;
   if(typeof event.data!=='string')return;
   for(const line of event.data.split('\n')){
    if(line.startsWith('jiho-engine-error')){closeEngine();runButton.disabled=false;status('⚠️ Stockfish 엔진 파일 다운로드 실패.',true);return;}
    if(line.startsWith('uciok')){engine?.postMessage('setoption name MultiPV value '+multipv);engine?.postMessage('isready');}
    else if(line.startsWith('readyok')){
     status('🔍 최선의 수를 계산하는 중…');
     engine?.postMessage('position fen '+analysedFen);
     engine?.postMessage('go movetime '+milliseconds);
    }else if(line.startsWith('info ')){
     const depth=line.match(/\bdepth (\d+)/);
     const score=line.match(/\bscore (cp|mate) (-?\d+)/);
     const pv=line.match(/\bpv ((?:[a-h][1-8][a-h][1-8][qrbn]?\s*)+)/);
     const rank=Number(line.match(/\bmultipv (\d+)/)?.[1]||1);
     if(depth&&score&&pv&&!/\b(?:lowerbound|upperbound)\b/.test(line)){
      const v={depth:Number(depth[1]),type:score[1],value:Number(score[2]),pv:pv[1].trim().split(/\s+/)};
      if(!variants.has(rank)||v.depth>=variants.get(rank).depth)variants.set(rank,v);
      if(rank===1&&v.depth>=achievedDepth){achievedDepth=v.depth;evaluatedScore={type:v.type,value:v.value};bestPv=v.pv[0];}
     }
    }else if(line.startsWith('bestmove ')){
     const match=line.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/);
     const move=findMove(currentChess,match?.[1]||bestPv)||findMove(currentChess,bestPv);
     closeEngine();runButton.disabled=false;
     if(move){
      const access=useScenarioReview();if(!access.ok){status('🔒 '+access.message,true);return;}
      reviewCharged=true;displayBest(move);
     }else status('⚠️ 엔진이 합법적인 최선 수를 반환하지 않았어.',true);
     return;
    }
   }
  };
  engine.postMessage('uci');
 }catch(error){
  closeEngine();runButton.disabled=false;
  status('⚠️ 엔진 실행 오류: '+error.message,true);
 }
}
runButton.onclick=analyze;
stopButton.onclick=()=>{
 resetAnalysis();
 status('분석을 중단했어.');
};
applyButton.onclick=()=>{if(!chosenMove||!reviewCharged||getFen()!==analysedFen||member()?.id!==reviewMemberId)return;const u=chosenMove.from+chosenMove.to+(chosenMove.promotion||'');if(!window.scenarioApplyLegalMove?.(u,analysedFen))status('⚠️ 추천 수를 적용할 수 없어.',true);};
window.addEventListener('jiho-scenario-position-changed',()=>{const fen=getFen();if(fen!==observedFen){observedFen=fen;resetAnalysis();}else if(chosenMove)drawArrow(chosenMove);});
window.addEventListener('jiho-account-change',()=>{if(reviewMemberId&&member()?.id!==reviewMemberId)resetAnalysis();});
window.addEventListener('pagehide',()=>{serial++;closeEngine();});
