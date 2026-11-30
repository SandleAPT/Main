// Dedicated Stockfish opponent. Elo below 1320 is simulated by mixing legal
// random moves with an engine configured to its lowest supported UCI_Elo.
export function initBattle({ getFen, getTurn, getLegalMoves, isGameOver, getOutcome, makeMove, onStart, onStop, onFinished, showMessage }) {
  const panel = document.getElementById('battleControls');
  const dialog = document.getElementById('battleDialog');
  const status = document.getElementById('battleStatus');
  const colorInput = document.getElementById('battleColor');
  const ratingInput = document.getElementById('battleRating');
  const ratingNumber = document.getElementById('battleRatingNumber');
  const ratingText = document.getElementById('battleRatingText');
  const startButton = document.getElementById('battleStart');
  const stopButton = document.getElementById('battleStop');
  const openButton = document.getElementById('battleOpen');
  const closeButton = document.getElementById('battleClose');
  let worker = null;
  let active = false;
  let ready = false;
  let thinking = false;
  let player = 'w';
  let requestedFen = null;
  let generation = 0;
  let gameId = null;
  let resultRecorded = false;
  let targetRating = 1200;

  function label(value) { status.textContent = value; }
  function rating() { return targetRating; }
  function ratingSet(value) {
    const number = Number(value);
    const clamped = Math.max(250, Math.min(2950, Number.isFinite(number) ? number : 1200));
    // Slider uses 50-point steps; numeric input may accept any integer rating.
    targetRating = Math.round(clamped);
    ratingInput.value = String(Math.round(clamped / 50) * 50);
    ratingNumber.value = String(Math.round(clamped));
    ratingText.textContent = Math.round(clamped) + ' Elo';
  }
  function showDialog(open) {
    dialog.hidden = !open;
    if(open) { closeButton.focus(); }
    else openButton.focus();
  }
  function destroyWorker() {
    generation++;
    if(worker) { try { worker.postMessage('stop'); } catch {} worker.terminate(); }
    worker = null; ready = false; thinking = false; requestedFen = null;
  }
  function refresh() {
    panel.dataset.active = active ? 'true' : 'false';
    openButton.textContent = active ? '🤖 진행 중인 체스 대국' : '♟️ 체스 대국';
    startButton.disabled = active;
    stopButton.disabled = !active;
    colorInput.disabled = active;
    ratingInput.disabled = active;
    ratingNumber.disabled = active;
  }
  function getChosenMove(engineMove) {
    const elo = rating();
    if(elo >= 1320) return engineMove;
    // Stockfish's native UCI_Elo does not support the 250–1319 range.
    // Simulate those weaker opponents with occasional random *legal* moves.
    const randomChance = 0.78 * (1320 - elo) / (1320 - 250);
    if(Math.random() >= randomChance) return engineMove;
    const legal = getLegalMoves();
    if(!legal.length) return engineMove;
    return legal[Math.floor(Math.random() * legal.length)];
  }
  function checkFinish(){
    if(!active || resultRecorded || !isGameOver())return false;
    const result=getOutcome();
    if(!['w','b','draw'].includes(result))return false;
    resultRecorded=true;
    onFinished?.({gameId,elo:rating(),player,result});
    label(result==='draw'?'🤝 무승부 · 대국 완료':result===player?'🎉 승리! · 대국 완료':'🤖 Stockfish 승리 · 대국 완료');
    return true;
  }
  function tryPlay() {
    if(!active || !ready || thinking || !worker) return;
    if(checkFinish())return;
    if(getTurn() === player) {label('지호 차례야!');return;}
    const fen = getFen();
    if(!fen) return;
    thinking = true;
    requestedFen = fen;
    label('🤖 Stockfish가 생각 중… (' + rating() + ' Elo 목표)');
    worker.postMessage('position fen ' + fen);
    worker.postMessage('go movetime ' + (rating() < 1320 ? 350 : 650));
  }
  function start() {
    if(active) return;
    destroyWorker();
    active = true;
    gameId = 'battle-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
    resultRecorded = false;
    player = colorInput.value;
    const elo = rating();
    onStart(player);
    label('🤖 ' + elo + ' Elo 상대 준비 중…');
    refresh();
    showDialog(false);
    const id = ++generation;
    try {
      worker = new Worker('./engine.js');
      worker.onerror = () => {
        if(id !== generation) return;
        label('엔진을 불러오지 못했어. 인터넷 연결을 확인해 줘.');
        showMessage?.('Stockfish 대국 엔진 연결 실패.');
        active = false;destroyWorker();refresh();
      };
      worker.onmessage = event => {
        if(id !== generation || !active) return;
        for(const line of String(event.data).split('\n')) {
          if(line.startsWith('uciok')) {
            worker.postMessage('setoption name UCI_LimitStrength value true');
            worker.postMessage('setoption name UCI_Elo value ' + Math.max(1320, elo));
            worker.postMessage('isready');
          }
          if(line.startsWith('readyok')) {ready = true;tryPlay();}
          if(line.startsWith('bestmove ') && thinking) {
            thinking = false;
            const original = requestedFen;
            requestedFen = null;
            const engineMove = line.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/)?.[1];
            if(!engineMove || original !== getFen() || getTurn() === player) return;
            const chosen = getChosenMove(engineMove);
            const success = makeMove(chosen);
            if(!success) {label('엔진이 합법적인 수를 두지 못했어.');return;}
            tryPlay();
          }
        }
      };
      worker.postMessage('uci');
    } catch(e) {
      active = false;destroyWorker();refresh();label('엔진 실행 실패: ' + String(e));
    }
  }
  function stop() {
    const wasActive = active;
    active = false;
    destroyWorker();
    refresh();
    label('자유 대국 · 엔진 대결 종료');
    if(wasActive) onStop?.();
    showDialog(false);
  }
  function afterMove() {if(active){if(!checkFinish())tryPlay();}}
  function isLocked() {return active && (thinking || !ready || getTurn() !== player);}
  function isActive() {return active;}
  openButton.onclick = () => showDialog(true);
  closeButton.onclick = () => showDialog(false);
  dialog.addEventListener('click',e => {if(e.target === dialog)showDialog(false);});
  dialog.addEventListener('keydown',e => {if(e.key === 'Escape')showDialog(false);});
  ratingInput.oninput = () => ratingSet(ratingInput.value);
  ratingNumber.onchange = () => ratingSet(ratingNumber.value);
  startButton.onclick = start;
  stopButton.onclick = stop;
  ratingSet(1200);
  refresh();
  return {start,stop,afterMove,isLocked,isActive,showDialog};
}
