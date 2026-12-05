import {ALIENS,aliensSeason,aliensAccess,isAliens,aliensSearchCommand,chooseAliensMove} from './aliens-event.js?v=20261205-2';
// Dedicated Stockfish opponent. Elo below 1320 is simulated by mixing legal
// random moves with an engine configured to its lowest supported UCI_Elo.
export function initBattle({ getFen, getTurn, getLegalMoves, isGameOver, getOutcome, getAssessmentElo, getPlyCount, getCoachCheckpoint, hasPlayerAccount, canUseStockfish, bots = [], eventBots = [], isEventOpen, canChallengeEventBot, hasPremium, isAdmin=()=>false, onNeedAccount, onNeedPurchase, makeMove, onStart, onStop, onBossCheckmate, isCheckmate, onEventGameFinished, onFinished, onAssessmentFinished, onRegularDefeat, onReviewReady, showMessage }) {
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
  const coachBtn = document.getElementById('battleCoach');
  const regularBtn = document.getElementById('battleNormal');
  const botsBtn=document.getElementById('battleBots');
  const eventBtn=document.getElementById('battleWinter');
  const aliensBtn=document.getElementById('battleAliens');
  const aliensOpen=document.getElementById('aliensOpen');
  const aliensStatus=document.getElementById('aliensSeasonStatus');
  const eventChooser=document.getElementById('winterBotChooser');
  const eventInput=document.getElementById('winterBotSelect');
  const eventInfo=document.getElementById('winterBotInfo');
  const botChooser=document.getElementById('chessBotChooser');
  const botInput=document.getElementById('chessBotSelect');
  const botInfo=document.getElementById('chessBotInfo');
  const customRating=document.getElementById('battleCustomRating');
  const modeLabel = document.getElementById('battleModeLabel');
  const coachNotice = document.getElementById('coachOpponentNotice');
  const boardCoachLabel = document.getElementById('coachBoardOpponent');
  const resignButton = document.getElementById('battleResign');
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
  let startupTimer = null;
  let practiceFallback = false;
  let assessmentMode = false;
  let botMode = false;
  let eventMode = false;
  let selectedEventBot=eventBots[0]||null;
  let selectedBot = bots[0] || null;
  let activeBot = null;
  let searchTimer=null;
  let aliensMode=false;
  let aliensPreviewMatch=false;
  const currentAliensAccess=()=>aliensAccess(new Date(),isAdmin()===true);
  const selectedAliens=()=>aliensMode&&botMode;
  let electroMoveCount=0;
  let assessmentOpponent = null;
  let lastCoachCheckpoint = 0;
  let coachCheckpointText = '';
  function refreshEventChoices(){
    if(!eventInput)return;
    const current=eventInput.value;
    eventInput.replaceChildren();
    for(const bot of eventBots){
      // The December Coach only appears after the coupon has been redeemed.
      if(bot.id==='winter-coach'&&!canChallengeEventBot?.(bot.id))continue;
      const option=document.createElement('option');
      option.value=bot.id;option.textContent=bot.icon+' '+bot.name+' · '+bot.elo+' Elo';
      eventInput.append(option);
    }
    const chosen=eventBots.find(bot=>bot.id===current&&canChallengeEventBot?.(bot.id));
    selectedEventBot=chosen||eventBots.find(bot=>bot.id===eventInput.children[0]?.value)||null;
    if(selectedEventBot)eventInput.value=selectedEventBot.id;
  }
  refreshEventChoices();
  for(const bot of bots){
    if(!botInput)break;
    const option=document.createElement('option');
    option.value=bot.id;
    option.textContent=bot.icon+' '+bot.name+' · '+(bot.premium?bot.elo+' Elo · Premium':bot.elo+' Elo');
    botInput.append(option);
  }

  function label(value) { status.textContent = value; }
  function rating() { return targetRating; }
  function ratingSet(value) {
    const number = Number(value);
    const clamped = Math.max(250, Math.min(botMode ? 3995 : 2950, Number.isFinite(number) ? number : 1200));
    // Slider uses 50-point steps; numeric input may accept any integer rating.
    targetRating = Math.round(clamped);
    ratingInput.value = String(Math.round(clamped / 50) * 50);
    ratingNumber.value = String(Math.round(clamped));
    ratingText.textContent = Math.round(clamped) + ' Elo';
  }
  function currentBot(){return selectedAliens()?ALIENS:eventMode?selectedEventBot:botMode?selectedBot:null;}
  function updateAliensSeason(){
    const season=aliensSeason(),access=currentAliensAccess();
    if(aliensStatus)aliensStatus.textContent=access==='preview'?'관리자 전용 미리보기':season==='active'?'2월 한정 이벤트 진행 중':season==='upcoming'?'2027년 2월 1일 등장 예정':'2월 한정 이벤트 종료';
    if(aliensOpen)aliensOpen.disabled=access==='locked';
    if(aliensBtn){aliensBtn.disabled=access==='locked'||active;aliensBtn.setAttribute('aria-pressed',String(selectedAliens()));}
    return access;
  }
  function updateBotInfo(){
    if(!botInfo||!selectedBot)return;
    botInfo.textContent=selectedBot.premium
      ?'💎 Premium 보스 · 설정 레이팅 3995 · 제한 없는 Stockfish 19 Lite로 도전해!'
      :selectedBot.elo>=3000
        ?'🤖 3000 Elo 목표 · 엔진 제한을 해제한 강력한 봇이야. 실제 측정 Elo는 아니야.'
        :'🎯 목표 난이도 '+selectedBot.elo+' Elo · Stockfish 기반 게임 봇이야.';
    if(selectedBot.premium&&!hasPremium())botInfo.textContent+=' 🔒 구매목록에서 In Premium을 해금해 줘.';
  }
  function chooseMode(coach,botsMode=false,eventBotsMode=false,eliteMode=false){
    if(active)return;
    assessmentMode=!!coach;
    botMode=!!botsMode;
    eventMode=!!eventBotsMode;
    aliensMode=!!eliteMode;
    if(eventMode&&selectedEventBot)ratingSet(selectedEventBot.elo);
    if(botMode&&selectedBot&&!selectedBot.premium)ratingSet(selectedBot.elo);
    if(assessmentMode){
      ratingSet(getAssessmentElo());
      ratingInput.disabled=true;
      ratingNumber.disabled=true;
    }else{
      ratingInput.disabled=botMode;
      ratingNumber.disabled=botMode;
    }
    if(eventMode)refreshEventChoices();
    if(eventChooser)eventChooser.hidden=!eventMode;
    if(eventInput)eventInput.value=selectedEventBot?.id||'';
    if(eventInfo&&eventMode){
      eventInfo.textContent=selectedEventBot?.id==='electro'?'⚡ 처음은 1000 Elo, 매번 생각할 때마다 레이팅이 무작위로 변경! 체크메이트하면 행운의 보따리 지급.':selectedEventBot?.id==='winter-coach'
        ?canChallengeEventBot?.('winter-coach')
          ?'🧑‍🏫 12월의 Coach 등장! 대국에서 이기면 구운 고기를 전달할 수 있어.'
          :'🔒 쿠폰 Event.com12_2026을 먼저 입력해야 12월의 Coach가 등장해.'
        :'❄️ 이벤트 봇을 이겨 재료를 모아 봐!';
    }
    if(botChooser)botChooser.hidden=!botMode||selectedAliens();
    if(customRating)customRating.hidden=botMode||eventMode;
    if(botInput&&selectedBot)botInput.value=selectedBot.id;
    if(botMode&&!selectedAliens())updateBotInfo();
    if(coachNotice)coachNotice.hidden=!assessmentMode;
    if(modeLabel)modeLabel.textContent=selectedAliens()?'🛸 Aliens · 최선수 전용':assessmentMode?'Coach · Elo 평가':eventMode?'❄️ 12월 한정 체스봇':botMode?'체스봇 챌린지':'일반 Stockfish 대국';
    if(coachBtn)coachBtn.setAttribute('aria-pressed',String(assessmentMode));
    if(regularBtn)regularBtn.setAttribute('aria-pressed',String(!assessmentMode&&!botMode));
    if(botsBtn)botsBtn.setAttribute('aria-pressed',String(botMode&&!selectedAliens()));
    updateAliensSeason();
    if(eventBtn)eventBtn.setAttribute('aria-pressed',String(eventMode));
    updateAssessmentBadge();
  }
  function updateAssessmentBadge(){
    if(!boardCoachLabel)return;
    boardCoachLabel.hidden=!active||!assessmentMode;
    if(!boardCoachLabel.hidden){
      boardCoachLabel.textContent='🎯 평가 상대 목표 '+assessmentOpponent+' Elo'
        +' · '+(coachCheckpointText||'내 수 3번마다 중간 Elo 확인');
    }
  }
  function showDialog(open,initialMode) {
    if(open&&!active&&initialMode==='winter')chooseMode(false,false,true);
    if(open&&!active&&initialMode==='aliens')chooseMode(false,true,false,true);
    if(open)updateAliensSeason();
    dialog.hidden = !open;
    if(open) { closeButton.focus(); }
    else openButton.focus();
  }
  function destroyWorker() {
    if(startupTimer)clearTimeout(startupTimer);
    if(searchTimer)clearTimeout(searchTimer);
    searchTimer=null;startupTimer=null;
    generation++;
    if(worker) { try { worker.postMessage('stop'); } catch {} worker.terminate(); }
    worker = null; ready = false; thinking = false; requestedFen = null; practiceFallback = false;
  }
  function refresh() {
    panel.dataset.active = active ? 'true' : 'false';
    openButton.textContent = active&&isAliens(activeBot)?'🛸 Aliens 대국 진행 중':active ? '🤖 진행 중인 체스 대국' : '♟️ 체스 대국';
    startButton.disabled = active;
    if(resignButton){resignButton.hidden=!active||resultRecorded;resignButton.disabled=!active||resultRecorded;}
    stopButton.disabled = !active;
    colorInput.disabled = active;
    ratingInput.disabled = active;
    ratingNumber.disabled = active || assessmentMode || botMode || eventMode;
    if(!active)ratingInput.disabled=assessmentMode || botMode || eventMode;
    if(eventInput)eventInput.disabled=active;
    if(botInput)botInput.disabled=active;
    updateAssessmentBadge();updateAliensSeason();
  }
  function getChosenMove(engineMove) {
    if(isAliens(activeBot))return chooseAliensMove(engineMove,getLegalMoves());
    const elo = rating();
    if(activeBot?.premium||elo>=1320) return engineMove;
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
    const wasPractice=practiceFallback;
    if(!practiceFallback&&!isAliens(activeBot)){
      if(activeBot?.id==='brilliant-iromeris-jerry'&&result===player&&isCheckmate?.()){
        onBossCheckmate?.({gameId,botId:activeBot.id,elo:activeBot.elo,player,result});
      }
      const data={gameId,elo:rating(),player,result};
      if(eventMode&&activeBot)onEventGameFinished?.({...data,botId:activeBot.id,practice:false,resigned:false,checkmate:!!isCheckmate?.()});
      else onFinished?.(data);
      if(assessmentMode)onAssessmentFinished?.({...data,elo:assessmentOpponent});
      else if(!eventMode&&result!=='draw'&&result!==player)onRegularDefeat?.(data);
    }
    refresh();
    label(result==='draw'?'🤝 무승부 · 대국 완료':result===player?'🎉 승리! · 대국 완료':activeBot?activeBot.name+' 승리 · 대국 완료':'🤖 Stockfish 승리 · 대국 완료');
    // Free the battle Stockfish worker before starting the review analyser.
    // The game itself remains finished; no moves can be entered after mate/draw.
    destroyWorker();
    // Hand the finished match to the dedicated review UI, including immutable
    // event metadata. Training fallback results never receive event rewards.
    onReviewReady?.({gameId,botId:activeBot?.id||null,elo:isAliens(activeBot)?null:rating(),player,result,
      event:eventMode,practice:wasPractice||aliensPreviewMatch,resigned:false,official:!wasPractice&&!aliensPreviewMatch});
    return true;
  }
  function fallbackToPracticeBot(reason) {
    if(!active)return;
    if(isAliens(activeBot)){
      destroyWorker();
      label('⚠️ Aliens 엔진 연결 실패 · 대국 종료 후 다시 도전해 줘.');
      return;
    }
    if(startupTimer)clearTimeout(startupTimer);
    startupTimer=null;
    if(worker)worker.terminate();
    worker=null;ready=true;thinking=false;requestedFen=null;practiceFallback=true;
    label('⚠️ Stockfish 연결 불가 · 연습용 AI 대국');
    showMessage?.('Stockfish를 불러오지 못해서 연습용 AI로 전환했어. '+reason);
    tryPlay();
  }
  function playPracticeMove() {
    if(!active || !practiceFallback || thinking || isGameOver() || getTurn()===player)return;
    const fen=getFen(),id=generation;
    thinking=true;
    label('🤖 연습용 AI가 생각 중… (Stockfish 아님)');
    setTimeout(()=>{
      if(!active || !practiceFallback || id!==generation || getFen()!==fen){thinking=false;return;}
      const options=getLegalMoves();thinking=false;
      if(!options.length)return;
      makeMove(options[Math.floor(Math.random()*options.length)]);
    },400);
  }
  function tryPlay() {
    if(!active || !ready || thinking) return;
    if(practiceFallback){if(checkFinish())return;playPracticeMove();return;}
    if(!worker)return;
    if(checkFinish())return;
    if(getTurn() === player) {label('지호 차례야!');return;}
    const fen = getFen();
    if(!fen) return;
    thinking = true;
    requestedFen = fen;
    if(activeBot?.id==='electro'){
      // Electro starts at 1000 and switches target strength before each of its moves.
      if(electroMoveCount>0){
        const next=250+Math.floor(Math.random()*55)*50;
        ratingSet(next);
        worker.postMessage('setoption name UCI_Elo value '+Math.max(1320,next));
      }
      electroMoveCount++;
    }
    label(activeBot?.id==='electro'?'⚡ 일렉트로 '+rating()+' Elo · '+electroMoveCount+'번째 수 생각 중…':activeBot?'🤖 '+activeBot.name+' 생각 중…':'🤖 Stockfish가 생각 중… (' + rating() + ' Elo 목표)');
    worker.postMessage('position fen ' + fen);
    if(isAliens(activeBot)){
      if(aliensPreviewMatch&&!isAdmin()){stop();return;}
      worker.postMessage(aliensSearchCommand);
      const id=generation;
      searchTimer=setTimeout(()=>{if(id===generation&&thinking)fallbackToPracticeBot('엔진 응답 시간 초과');},45000);
      return;
    }
    worker.postMessage('go movetime ' + (activeBot?.premium ? 1700 : rating() >= 3000 ? 1200 : rating() < 1320 ? 350 : 650));
  }
  function start() {
    if(active)return;
    if(selectedAliens()&&updateAliensSeason()==='locked'){label('🛸 Aliens는 2027년 2월에만 도전할 수 있어.');return;}
    if(eventMode&&!isEventOpen?.()){label('❄️ 이 이벤트는 2026년 12월에만 참여할 수 있어.');showDialog(false);return;}
    if(eventMode&&selectedEventBot&&!canChallengeEventBot?.(selectedEventBot.id)){
      label('🔒 쿠폰 Event.com12_2026으로 12월의 Coach를 먼저 등장시켜 줘.');
      return;
    }
    if(botMode&&!selectedAliens()&&selectedBot?.premium&&!hasPremium()){
      label('💎 이 체스봇은 In Premium 전용이야.');
      showDialog(false);
      onNeedPurchase?.();
      return;
    }
    if(!(selectedAliens()&&currentAliensAccess()==='preview')&&!canUseStockfish()){
      label('🔒 구매목록에서 Stockfish를 먼저 해금해야 해.');
      showDialog(false);
      onNeedPurchase?.();
      return;
    }
    if(assessmentMode&&!hasPlayerAccount()){
      label('Coach Elo 평가는 로그인이 필요해.');
      showDialog(false);
      onNeedAccount?.();
      return;
    }
    destroyWorker();
    active = true;
    gameId = 'battle-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
    resultRecorded = false;
    player = colorInput.value;
    if(assessmentMode)ratingSet(getAssessmentElo());
    lastCoachCheckpoint=0;coachCheckpointText='';
    activeBot=currentBot();
    aliensPreviewMatch=isAliens(activeBot)&&currentAliensAccess()==='preview';
    electroMoveCount=0;
    if(activeBot&&!isAliens(activeBot))ratingSet(activeBot.elo);
    const elo = rating();
    assessmentOpponent=elo;
    onStart(player);
    label(activeBot?'🤖 '+activeBot.name+' 상대 준비 중…':(assessmentMode?'🎯 Coach 평가 · ':'🤖 ')+elo+' Elo 상대 준비 중…');
    refresh();
    showDialog(false);
    const id = ++generation;
    try {
      worker = new Worker('./stockfish-19-lite-single.js?v=installed-19-lite-1');
      startupTimer=setTimeout(()=>{
        if(id!==generation || ready || !active)return;
        fallbackToPracticeBot('엔진 응답 시간 초과');
      },30000);
      worker.onerror = event => {
        if(id !== generation) return;
        fallbackToPracticeBot(event.message||'브라우저 실행 실패');
      };
      worker.onmessage = event => {
        if(id !== generation || !active) return;
        for(const line of String(event.data).split('\n')) {
          if(line.startsWith('jiho-engine-error')){
            fallbackToPracticeBot('엔진 파일 다운로드 실패');
            return;
          }
          if(line.startsWith('uciok')) {
            const unrestricted=isAliens(activeBot)||!!activeBot&&(activeBot.premium||activeBot.elo>=3000);
            worker.postMessage('setoption name UCI_LimitStrength value '+(!unrestricted));
            if(!unrestricted)worker.postMessage('setoption name UCI_Elo value ' + Math.max(1320, elo));
            worker.postMessage('isready');
          }
          if(line.startsWith('readyok')) {if(startupTimer)clearTimeout(startupTimer);startupTimer=null;ready = true;tryPlay();}
          if(line.startsWith('bestmove ') && thinking) {
            if(searchTimer)clearTimeout(searchTimer);searchTimer=null;
            thinking = false;
            const original = requestedFen;
            requestedFen = null;
            const engineMove = line.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/)?.[1];
            if(original !== getFen() || getTurn() === player) return;
            if(!engineMove&&!isAliens(activeBot))return;
            const chosen = getChosenMove(engineMove);
            if(!chosen){if(isAliens(activeBot))fallbackToPracticeBot('Invalid bestmove');return;}
            const success = makeMove(chosen);
            if(!success) {if(isAliens(activeBot))fallbackToPracticeBot('Illegal bestmove');else label('엔진이 합법적인 수를 두지 못했어.');return;}
            tryPlay();
          }
        }
      };
      worker.postMessage('uci');
    } catch(e) {
      active = false;destroyWorker();refresh();label('엔진 실행 실패: ' + String(e));
    }
  }
  function resign(){
    if(!active||resultRecorded)return;
    if(!window.confirm('정말 기권할까? 기권하면 패배로 기록되고 Elo가 조금 내려갈 수 있어.'))return;
    // A never-started match cannot be used to farm completed-game achievements.
    const played=Number(getPlyCount?.()||0)>0;
    const official=!practiceFallback&&ready&&played;
    const result=player==='w'?'b':'w';
    resultRecorded=true;
    if(official&&!isAliens(activeBot)){
      const data={gameId,elo:rating(),player,result,resigned:true};
      if(!eventMode)onFinished?.(data);
      if(assessmentMode)onAssessmentFinished?.({...data,elo:assessmentOpponent});
      else if(!eventMode)onRegularDefeat?.(data);
    }
    active=false;
    destroyWorker();
    refresh();
    onStop?.();
    if(played)onReviewReady?.({gameId,botId:activeBot?.id||null,elo:isAliens(activeBot)?null:rating(),player,result,
      event:eventMode,practice:practiceFallback||aliensPreviewMatch,resigned:true,official:official&&!aliensPreviewMatch});
    label(official?'🏳️ 기권 · 패배로 기록됐어.':'🏳️ 기권 · 대국을 종료했어. (평가 기록 없음)');
    assessmentOpponent=null;
    lastCoachCheckpoint=0;coachCheckpointText='';
    activeBot=null;
    assessmentMode=false;
    chooseMode(false);
    showDialog(false);
  }
  function stop() {
    const wasActive = active;
    active = false;
    destroyWorker();
    refresh();
    label('자유 대국 · 엔진 대결 종료');
    if(wasActive) onStop?.();
    assessmentOpponent=null;
    lastCoachCheckpoint=0;coachCheckpointText='';
    activeBot=null;
    assessmentMode=false;
    chooseMode(false);
    showDialog(false);
  }
  function updateCoachCheckpoint(){
    if(!active||!assessmentMode||resultRecorded||practiceFallback)return;
    const snapshot=getCoachCheckpoint?.(player);
    if(!snapshot||!Number.isFinite(snapshot.playerMoves))return;
    const count=Math.floor(snapshot.playerMoves);
    if(count<3||count%3!==0||count<=lastCoachCheckpoint)return;
    lastCoachCheckpoint=count;
    // Material-only, provisional game estimate; not the persisted Elo rating.
    const advantage=Number(snapshot.materialAdvantage)||0;
    const estimate=Math.max(100,Math.min(3500,Math.round(Number(snapshot.baseElo||1250)+Math.max(-60,Math.min(60,advantage*8)))));
    coachCheckpointText='내 '+count+'수째 · 잠정 Elo '+estimate+' (기물 손익 참고)';
    updateAssessmentBadge();
  }
  function afterMove() {if(active){if(!checkFinish()){updateCoachCheckpoint();tryPlay();}}}
  function isLocked() {return active && (thinking || !ready || getTurn() !== player);}
  function isActive() {return active;}
  openButton.onclick = () => showDialog(true);
  if(coachBtn)coachBtn.onclick=()=>chooseMode(true);
  if(regularBtn)regularBtn.onclick=()=>chooseMode(false);
  if(botsBtn)botsBtn.onclick=()=>chooseMode(false,true);
  if(eventBtn)eventBtn.onclick=()=>chooseMode(false,false,true);
  if(aliensBtn)aliensBtn.onclick=()=>{if(updateAliensSeason()!=='locked')chooseMode(false,true,false,true);};
  if(aliensOpen)aliensOpen.onclick=()=>{if(updateAliensSeason()!=='locked')showDialog(true,'aliens');};
  window.addEventListener('jiho-account-change',()=>{
    if(active&&aliensPreviewMatch&&!isAdmin()){stop();}
    if(!active&&selectedAliens()&&currentAliensAccess()==='locked')chooseMode(false);
    updateAliensSeason();
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateAliensSeason();});
  window.addEventListener('jiho-winter-event-updated',()=>{if(!active)refreshEventChoices();});
  if(eventInput)eventInput.onchange=()=>{
    if(active)return;
    selectedEventBot=eventBots.find(bot=>bot.id===eventInput.value)||eventBots[0]||null;
    if(selectedEventBot)ratingSet(selectedEventBot.elo);
    if(eventInfo&&selectedEventBot?.id==='electro')eventInfo.textContent='⚡ 매 수마다 레이팅 무작위 변경 · 체크메이트 보상: 행운의 보따리';
    else if(eventInfo&&selectedEventBot?.id==='winter-coach')
      eventInfo.textContent=canChallengeEventBot?.('winter-coach')
        ?'🧑‍🏫 대국에서 이기면 구운 고기를 전달할 수 있어!'
        :'🔒 쿠폰 Event.com12_2026 입력 후 대국 가능';
    else if(eventInfo)eventInfo.textContent='❄️ 대국에서 이기면 재료를 얻어!';
  };
  if(botInput)botInput.onchange=()=>{
    if(active)return;
    selectedBot=bots.find(bot=>bot.id===botInput.value)||bots[0]||null;
    if(selectedBot&&!selectedBot.premium)ratingSet(selectedBot.elo);
    updateBotInfo();
  };
  closeButton.onclick = () => showDialog(false);
  dialog.addEventListener('click',e => {if(e.target === dialog)showDialog(false);});
  dialog.addEventListener('keydown',e => {if(e.key === 'Escape')showDialog(false);});
  ratingInput.oninput = () => ratingSet(ratingInput.value);
  ratingNumber.onchange = () => ratingSet(ratingNumber.value);
  startButton.onclick = start;
  stopButton.onclick = stop;
  if(resignButton)resignButton.onclick=resign;
  ratingSet(1200);
  chooseMode(false);
  refresh();
  return {start,stop,resign,afterMove,isLocked,isActive,showDialog};
}
