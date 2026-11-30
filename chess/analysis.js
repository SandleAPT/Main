// Heuristic Stockfish move grades: independent from opening-book tags.
// The chess engine supplies scores; this module does NOT claim Chess.com classifications.
const values={p:1,n:3.2,b:3.3,r:5,q:9,k:0};
function sameMove(best,uci){return !!best&&best===uci;}
function lossScore(before,after,color){
  // White-relative centipawn scores from equal engine depth runs.
  const delta=color==='w'?before.cp-after.cp:after.cp-before.cp;
  if(before.mate!==undefined||after.mate!==undefined){
    // Mate transitions are decisive; avoid treating M2 versus M3 as a 100+ pawn swing.
    const beforeM=before.mate,afterM=after.mate;
    const own=c=>color==='w'?c:-c;
    if(beforeM!==undefined&&afterM!==undefined&&Math.sign(own(beforeM))===Math.sign(own(afterM))){
      return Math.max(0,Math.abs(afterM)-Math.abs(beforeM))*12;
    }
    if(beforeM!==undefined&&own(beforeM)>0&&!(afterM!==undefined&&own(afterM)>0))return 500;
    if(afterM!==undefined&&own(afterM)<0&&!(beforeM!==undefined&&own(beforeM)<0))return 500;
  }
  return Math.max(0,Math.min(800,delta));
}
function goodSacrificeCandidate(beforeBoard,afterBoard,m,loss,best){
  if(!best||loss>15||!m||!['n','b','r','q'].includes(afterBoard.get(m.to)?.type))return false;
  // Offering an important piece to a legal capture without worsening engine evaluation.
  const victim=afterBoard.get(m.to);
  const possible=afterBoard.moves({verbose:true});
  const canCapture=possible.some(move=>move.to===m.to&&!!move.captured&&values[move.piece]<=values[victim.type]);
  if(!canCapture)return false;
  const materialBefore=beforeBoard.board().flat().filter(Boolean).reduce((n,p)=>n+(p.color===m.color?values[p.type]:-values[p.type]),0);
  const materialAfter=afterBoard.board().flat().filter(Boolean).reduce((n,p)=>n+(p.color===m.color?values[p.type]:-values[p.type]),0);
  return materialAfter>=materialBefore-1.1;
}
export function moveReport(i,moves,scores,makeBoard){
  const m=moves[i],before=scores[i],after=scores[i+1];
  if(!before||!after||before.depth<6||after.depth<6){
    return {symbol:'…',title:'분석 대기',category:'pending',description:'해당 수의 전후 포지션 분석이 끝나면 평가해.',loss:null,best:null};
  }
  const loss=lossScore(before,after,m.color);
  let symbol='🟢',title='좋은 수',category='good';
  const exact=sameMove(before.best,m.uci);
  if(loss>=250){symbol='??';title='블런더';category='blunder';}
  else if(loss>=120){symbol='?';title='실수';category='mistake';}
  else if(loss>=60){symbol='?!';title='부정확';category='inaccuracy';}
  else if(exact&&loss<=15&&Math.min(before.depth,after.depth)>=8){
    const prev=makeBoard(i),next=makeBoard(i+1);
    if(goodSacrificeCandidate(prev,next,m,loss,true)){
      symbol='!!';title='탁월 후보';category='brilliant';
    }else if(m.san.includes('#')||m.san.includes('+')||m.san.includes('x')){
      symbol='!';title='멋진 수';category='great';
    }
  }
  let description='';
  if(category==='brilliant')description='상대가 잡을 수 있는 중요한 기물을 내주지만 엔진 평가는 유지되는 희생 후보야. 깊은 분석으로 재검증해 봐!';
  else if(category==='great')description='엔진의 최선 수와 일치하고, 체크나 기물 교환 등 구체적인 효과가 있어.';
  else if(category==='good')description=exact?'엔진이 추천한 최선의 수와 일치해.':'형세를 크게 잃지 않은 수야.';
  else if(category==='inaccuracy')description='다른 수를 두었다면 조금 더 좋은 형세를 유지할 수 있었어.';
  else if(category==='mistake')description='이 수로 형세가 눈에 띄게 나빠졌어. 이전 위치에서 다른 수를 찾아보자.';
  else description='큰 형세 손실이 발생했어. 체크와 기물 위협을 다시 살펴봐.';
  return {symbol,title,category,description,loss,best:before.best||null,depth:Math.min(before.depth,after.depth),exact};
}
export function accuracyFor(color,moves,scores,makeBoard){
 const reports=moves.map((m,i)=>m.color===color?moveReport(i,moves,scores,makeBoard):null).filter(Boolean);
 const valid=reports.filter(r=>r.loss!==null);
 if(!valid.length)return null;
 // Transparent custom metric, not the proprietary Chess.com accuracy formula.
 const average=valid.reduce((sum,r)=>sum+Math.exp(-Math.max(0,r.loss)/175)*100,0)/valid.length;
 return {percent:Math.round(average*10)/10,analyzed:valid.length,total:reports.length};
}
export function bestMoveSan(board,uci){
 if(!uci||uci.length<4)return null;
 try{
  const move=board.moves({verbose:true}).find(m=>m.from+m.to+(m.promotion||'')===uci);
  return move?.san||null;
 }catch{return null;}
}
