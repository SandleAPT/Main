// Stockfish battle controller — separate worker from the analysis engine.
// UCI_Elo is an approximate playing-strength target, not an online rating.
export function initBattle({ getFen, getTurn, isGameOver, makeMove, onStart, onStop, showMessage }) {
  const panel = document.getElementById('battleControls');
  const status = document.getElementById('battleStatus');
  const colorInput = document.getElementById('battleColor');
  const ratingInput = document.getElementById('battleRating');
  const ratingText = document.getElementById('battleRatingText');
  const startButton = document.getElementById('battleStart');
  const stopButton = document.getElementById('battleStop');
  let worker = null;
  let active = false;
  let ready = false;
  let thinking = false;
  let player = 'w';
  let requestedFen = null;
  let pending = false;
  let generation = 0;
  function label(text) { if(status) status.textContent = text; }
  function rating() { return Number(ratingInput?.value || 1600); }
  function humanTurn() { return !active || getTurn() === player; }
  function destroyWorker() {
    generation++;
    if(worker) { try { worker.postMessage('stop'); } catch {} worker.terminate(); }
    worker = null;ready = false;thinking = false;requestedFen = null;pending = false;
  }
  function refresh() {
    if(!panel) return;
    panel.dataset.active=active ? 'true' : 'false';
    startButton.disabled=active;
    stopButton.disabled=!active;
    colorInput.disabled=active;
    ratingInput.disabled=active;
  }
  function tryPlay() {
    if(!active || !ready || thinking || !worker) return;
    if(isGameOver()) {label('대국 종료 · 결과를 확인해 줘.');return;}
    if(getTurn() === player) {label('지호 차례야!');return;}
    const fen=getFen();
    if(!fen)return;
    thinking=true;
    requestedFen=fen;
    label('🤖 Stockfish가 생각 중… (목표 '+rating()+' Elo)');
    worker.postMessage('position fen '+fen);
    worker.postMessage('go movetime 700');
  }
  function start() {
    destroyWorker();
    active=true;
    player=colorInput.value;
    const elo=rating();
    onStart(player);
    label('🤖 Stockfish '+elo+' Elo 준비 중…');
    refresh();
    const id=++generation;
    try {
      worker=new Worker('./engine.js');
      worker.onerror=()=>{
        if(id!==generation)return;
        label('엔진을 불러오지 못했어. 인터넷 연결을 확인해 줘.');
        showMessage?.('Stockfish 대국 엔진 연결 실패.');
        active=false;destroyWorker();refresh();
      };
      worker.onmessage=event=>{
        if(id!==generation || !active)return;
        for(const line of String(event.data).split('\n')){
          if(line.startsWith('uciok')){
            worker.postMessage('setoption name UCI_LimitStrength value true');
            worker.postMessage('setoption name UCI_Elo value '+elo);
            worker.postMessage('isready');
          }
          if(line.startsWith('readyok')){ready=true;tryPlay();}
          if(line.startsWith('bestmove ') && thinking){
            thinking=false;
            const original=requestedFen;
            requestedFen=null;
            const move=line.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/)?.[1];
            if(!move || original!==getFen() || getTurn()===player)return;
            const success=makeMove(move);
            if(!success){label('엔진의 수를 둘 수 없어.');return;}
            tryPlay();
          }
        }
      };
      worker.postMessage('uci');
    }catch(e){
      active=false;destroyWorker();refresh();
      label('엔진 실행 실패: '+String(e));
    }
  }
  function stop() {
    const wasActive=active;
    active=false;
    destroyWorker();
    refresh();
    label('자유 대국 · 엔진 대결 종료');
    if(wasActive)onStop?.();
  }
  function afterMove(){if(active)tryPlay();}
  function isLocked(){return active && (thinking || !ready || getTurn()!==player);}
  function isActive(){return active;}
  ratingInput.oninput=()=>{
    ratingText.textContent=rating()+' Elo';
  };
  startButton.onclick=start;
  stopButton.onclick=stop;
  ratingText.textContent=rating()+' Elo';
  refresh();
  return {start, stop, afterMove, isLocked, isActive, humanTurn};
}
