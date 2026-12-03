// Korean UI originals with native translations. Dynamic SAN, player names and
// chess piece glyphs are never translated. This is not a translation of user data.
export const LOCALE_ROWS=[
["기물 SVG 디자인","SVG piece design","Diseño SVG de piezas","SVG駒デザイン","SVG-Figurendesign"],
["첫 수를 두면 기보가 기록돼!","Your moves will be recorded after the first move!","¡Las jugadas se registrarán desde el primer movimiento!","最初の手から棋譜が記録されます！","Ab dem ersten Zug wird die Partie aufgezeichnet!"],
["체스 이동은 chess.js로 판정하고, Stockfish 19 ASM-JS 엔진을 브라우저의 Web Worker에서 실행해. 최초 로딩 시 인터넷 연결이 필요해. 엔진 소스:","Chess moves are validated by chess.js. Stockfish 19 ASM-JS runs in a browser Web Worker. Internet access is required for initial loading. Engine source:","chess.js valida las jugadas. Stockfish 19 ASM-JS se ejecuta en un Web Worker. La carga inicial requiere Internet. Código del motor:","合法手はchess.jsで判定し、Stockfish 19 ASM-JSはブラウザーのWeb Workerで動作します。初回読み込みにはインターネット接続が必要です。エンジンソース：","chess.js prüft die Züge. Stockfish 19 ASM-JS läuft in einem Web Worker. Beim ersten Laden ist Internet erforderlich. Engine-Quellcode:"],
["이 게임은 개인정보나 기보를 서버에 저장하지 않아.","This game does not store personal information or move records on its server.","Este juego no guarda datos personales ni partidas en su servidor.","このゲームは個人情報や棋譜をサーバーに保存しません。","Dieses Spiel speichert keine personenbezogenen Daten oder Partien auf seinem Server."],
["연결됨","Connected","Conectado","接続済み","Verbunden"],
["접속 탭","Active tabs","Pestañas activas","接続中のタブ","Aktive Tabs"],
["관리자 모드 · 기기 내 체험","Admin mode · Local preview","Modo administrador · Vista local","管理者モード · 端末内体験","Adminmodus · Lokale Vorschau"],
["접속 중:","Signed in:","Sesión iniciada:","ログイン中：","Angemeldet:"],
["불","Fire","Fuego","火","Feuer"],
["빵","Bread","Pan","パン","Brot"],
["팥","Red beans","Judías rojas","小豆","Rote Bohnen"],
["일렉트로: 처음 1000 Elo, 이후 매 수 무작위 난이도! 첫 승리나 패배 뒤에는 영원히 사라져. 체크메이트 승리 시 🎁 행운의 보따리 획득, 패배 시 자유 대국에 드문 이상 현상!","Electro: Starts at 1000 Elo, then random difficulty every move! Disappears after the first win or loss. Win by checkmate to earn a 🎁 lucky bundle; losing triggers rare anomalies in free play!","Electro: empieza con 1000 Elo y cambia de dificultad al azar cada jugada. Desaparece tras la primera victoria o derrota. Gana por mate para obtener un 🎁 paquete de suerte; perder activa anomalías en juego libre.","エレクトロ：最初は1000 Elo、その後は毎手ランダムな難易度！初勝利または敗北後に消えます。チェックメイトで🎁幸運の袋を獲得、敗北すると自由対局でまれな異常が発生！","Electro: Startet mit 1000 Elo, danach zufällige Stärke pro Zug! Verschwindet nach dem ersten Sieg oder Verlust. Matt bringt ein 🎁 Glückspaket; eine Niederlage löst seltene Anomalien im freien Spiel aus!"],
["12월의 Coach는 쿠폰","December Coach appears with coupon","El Coach de diciembre aparece con el cupón","12月のCoachはクーポン","Der Dezember-Coach erscheint mit Gutschein"],
["을 사용하면 등장해. 실제 체스 대국에서 이겨야 구운 고기를 전달할 수 있어!"," . Win a chess match to deliver the grilled meat!"," . ¡Gana una partida para entregar la carne asada!","を使うと登場します。対局に勝つと焼いた肉を渡せます！"," . Gewinne eine Partie, um das gegrillte Fleisch zu übergeben!"],
["관리자 기본 제공 · 글리치 보드·기물 세트 사용 가능 (쿠폰 불필요).","Included for admins · Glitch board and pieces available (no coupon required).","Incluido para administradores · Tablero y piezas Glitch (sin cupón).","管理者に標準提供 · グリッチ盤と駒を利用可能（クーポン不要）。","Für Admins enthalten · Glitch-Brett und Figuren (kein Gutschein nötig)."],
["글리치 모드 켜기","Enable Glitch mode","Activar modo Glitch","グリッチモードを有効化","Glitch-Modus aktivieren"],
["관리자 기본 글리치 세트 (보상 소비 없음)","Admin Glitch set (no rewards consumed)","Set Glitch de administrador (sin gastar recompensas)","管理者用グリッチセット（報酬消費なし）","Admin-Glitch-Set (kein Belohnungsverbrauch)"],
["글리처 (가장 나쁜 수 후보)","Glitcher (worst move candidate)","Glitcher (candidato a peor jugada)","グリッチャー（最悪手候補）","Glitcher (Kandidat für schlechtesten Zug)"],
["검은색=최악의 수 후보, 파란색=코치 최선 수. 글리처는 Stockfish MultiPV로 여러 수를 비교해. 미들게임에서는 잠시 느려질 수 있어.","Black = worst move candidate; blue = Coach's best move. Glitcher compares moves using Stockfish MultiPV. It may slow down briefly in the middlegame.","Negro = peor jugada candidata; azul = mejor jugada del Coach. Glitcher compara jugadas con Stockfish MultiPV. Puede ralentizarse en el medio juego.","黒＝最悪手候補、青＝コーチの最善手。Stockfish MultiPVで比較します。中盤では一時的に遅くなることがあります。","Schwarz = schlechtester Zugkandidat; Blau = bester Coach-Zug. Glitcher vergleicht Züge mit Stockfish MultiPV. Im Mittelspiel kann es kurz langsamer werden."],
["관리자 글리치 바로 설정","Admin Glitch quick settings","Ajustes rápidos Glitch de administrador","管理者グリッチ簡単設定","Admin-Glitch-Schnelleinstellungen"],
["관리자는 제리와 대국 중에도 글리치 보드·기물을 사용할 수 있어.","Admins can use Glitch boards and pieces even against Jerry.","Los administradores pueden usar el tablero y piezas Glitch incluso contra Jerry.","管理者はジェリーとの対局中もグリッチ盤と駒を使えます。","Admins können Glitch-Brett und Figuren auch gegen Jerry verwenden."],
["글리치 보드 + 기물 ON / OFF","Glitch board + pieces ON / OFF","Tablero + piezas Glitch ON / OFF","グリッチ盤＋駒 ON / OFF","Glitch-Brett + Figuren AN / AUS"],
["글리처 ON / OFF","Glitcher ON / OFF","Glitcher ON / OFF","グリッチャー ON / OFF","Glitcher AN / AUS"],
["글리처의 최악 수 분석은 봇 대국 중에만 일시 정지돼.","Glitcher worst-move analysis pauses only during bot matches.","El análisis de peor jugada solo se pausa durante partidas contra bots.","最悪手分析はボット対局中のみ一時停止します。","Die Analyse des schlechtesten Zugs pausiert nur bei Bot-Partien."],
["체스판 & 말 디자인","Board & piece design","Diseño de tablero y piezas","盤と駒のデザイン","Brett- und Figurendesign"],
["체스판 테마","Board theme","Tema del tablero","盤のテーマ","Brettdesign"],
["고른 테마는 즉시 적용되고, 아이폰 Safari에 저장돼.","Selected themes apply immediately and are saved in iPhone Safari.","Los temas se aplican al instante y se guardan en Safari del iPhone.","選択したテーマはすぐに適用され、iPhoneのSafariに保存されます。","Gewählte Designs werden sofort angewendet und in iPhone Safari gespeichert."],
["GLITCH Board와 GLITCH Pieces는 관리자 계정에서 기본 제공돼. 일반 계정은 보스 해금과 GodMyGL 쿠폰이 필요해. SVG 기물은 Lichess 오픈소스 세트에서 제공돼.","GLITCH Board and GLITCH Pieces are included for admins. Regular accounts need the boss unlock and GodMyGL coupon. SVG pieces come from open-source Lichess sets.","GLITCH Board y GLITCH Pieces están incluidos para administradores. Las cuentas normales necesitan desbloquear al jefe y el cupón GodMyGL. Las piezas SVG proceden de Lichess.","管理者にはGLITCH BoardとGLITCH Piecesが標準提供されます。一般アカウントはボス解放とGodMyGLクーポンが必要です。SVG駒はLichessのオープンソースセットです。","GLITCH Board und GLITCH Pieces sind für Admins enthalten. Normale Konten benötigen Boss-Freischaltung und GodMyGL-Gutschein. SVG-Figuren stammen aus offenen Lichess-Sets."],
["RVC 리뷰 중","RVC review in progress","Revisión RVC en curso","RVCレビュー中","RVC-Analyse läuft"],
["자체 정확도 추정 · 백","Estimated accuracy · White","Precisión estimada · Blancas","推定精度 · 白","Geschätzte Genauigkeit · Weiß"],
[" · 흑 "," · Black "," · Negras "," · 黒 "," · Schwarz "],
["첫 수를 두면 수의 평가와 엔진 추천 수가 여기에 표시돼.","Move evaluations and engine recommendations will appear here after the first move.","Las evaluaciones y recomendaciones del motor aparecerán aquí después de la primera jugada.","最初の手を指すと、ここに評価とエンジンの推奨手が表示されます。","Nach dem ersten Zug erscheinen hier Zugbewertungen und Engine-Empfehlungen."],
["대국 종료 · RVC 리뷰 시작","Game over · Start RVC review","Partida terminada · Iniciar revisión RVC","対局終了 · RVCレビュー開始","Partie beendet · RVC-Analyse starten"],
["쿠폰과 게임 내 관리자 모드는 이 기기에 저장돼. 공개 웹사이트의 코드 입력은 진짜 서버 인증이 아니야.","Coupons and in-game admin mode are stored on this device. Entering a code on this public website is not server authentication.","Los cupones y el modo administrador se guardan en este dispositivo. Introducir un código en este sitio público no equivale a autenticación del servidor.","クーポンとゲーム内管理者モードはこの端末に保存されます。公開サイトでのコード入力はサーバー認証ではありません。","Gutscheine und der Adminmodus werden auf diesem Gerät gespeichert. Die Codeeingabe auf dieser öffentlichen Website ist keine Serverauthentifizierung."],
["쿠폰 코드","Coupon code","Código de cupón","クーポンコード","Gutscheincode"],
["쿠폰 입력","Enter coupon","Introducir cupón","クーポン入力","Gutschein eingeben"],
["쿠폰 코드 입력","Enter coupon code","Introducir código de cupón","クーポンコードを入力","Gutscheincode eingeben"],
["쿠폰은 로그인한 계정별로 한 번 사용할 수 있어. 이 기기에서만 기록이 유지돼.","Each signed-in account can redeem a coupon once. Records are kept only on this device.","Cada cuenta conectada puede canjear un cupón una vez. El registro solo se conserva en este dispositivo.","クーポンはログインしたアカウントごとに1回使用できます。記録はこの端末にのみ保存されます。","Jedes angemeldete Konto kann einen Gutschein einmal einlösen. Der Eintrag bleibt nur auf diesem Gerät."],
["버그 제보나 아이디어는 이메일로 보내줘! 받는 이메일 주소는 아직 설정되지 않았어. 주소가 준비되면 이곳에서 안내할게. 이름·비밀번호 같은 개인정보는 보내지 마.","Send bug reports or ideas by email! The recipient address has not been configured yet. It will appear here when ready. Do not send personal information such as names or passwords.","¡Envía errores o ideas por correo electrónico! La dirección aún no está configurada. Aparecerá aquí cuando esté lista. No envíes datos personales como nombres o contraseñas.","バグ報告やアイデアはメールで送ってね！宛先はまだ設定されていません。準備ができたらここで案内します。名前やパスワードなどの個人情報は送らないでください。","Sende Fehlerberichte oder Ideen per E-Mail! Die Empfängeradresse ist noch nicht eingerichtet. Sie erscheint hier, sobald sie verfügbar ist. Sende keine persönlichen Daten wie Namen oder Passwörter."],
 ['2026년 12월 한정 · 겨울간식 모먼트','December 2026 exclusive · Winter Snack Moment','Exclusivo de diciembre de 2026 · Winter Snack Moment','2026年12月限定 · ウィンタースナックモーメント','Exklusiv im Dezember 2026 · Winter-Snack-Moment'],
 ['시나리오 에디터 새 탭에서 열기','Open scenario editor in a new tab','Abrir editor de escenarios en una pestaña nueva','シナリオエディターを新しいタブで開く','Szenarioeditor in neuem Tab öffnen'],
 ['2026년 12월 31일 종료','Ends December 31, 2026','Finaliza el 31 de diciembre de 2026','2026年12月31日終了','Endet am 31. Dezember 2026'],
 ['2026년 12월 한정 이벤트 · 현재 신규 참여 종료','December 2026 exclusive event · New entries closed','Evento exclusivo de diciembre de 2026 · Inscripciones cerradas','2026年12月限定イベント · 新規参加終了','Exklusives Event im Dezember 2026 · Keine neuen Teilnahmen'],
 [
  "JIHO CHESS LAB 공유",
  "Share JIHO CHESS LAB",
  "Compartir JIHO CHESS LAB",
  "JIHO CHESS LABを共有",
  "JIHO CHESS LAB teilen"
 ],
 [
  "여러분의 GitHub와 공유가 큰 힘이 됩니다!",
  "Your GitHub support and shares mean a lot!",
  "¡Tu apoyo en GitHub y tus compartidos ayudan muchísimo!",
  "GitHubでの応援とシェアが大きな力になります！",
  "Eure GitHub-Unterstützung und das Teilen helfen uns sehr!"
 ],
 [
  "게임 링크 공유",
  "Share game link",
  "Compartir enlace",
  "ゲームのリンクを共有",
  "Spiellink teilen"
 ],
 [
  "GitHub 방문",
  "Visit GitHub",
  "Visitar GitHub",
  "GitHubを見る",
  "GitHub besuchen"
 ],
 [
  "파일로 저장",
  "Save to file",
  "Guardar en archivo",
  "ファイルに保存",
  "Als Datei speichern"
 ],
 [
  "백업 파일 불러오기",
  "Import backup file",
  "Importar archivo de copia",
  "バックアップを読み込む",
  "Sicherungsdatei importieren"
 ],
 [
  "공유창 닫기",
  "Close share dialog",
  "Cerrar ventana de compartir",
  "共有画面を閉じる",
  "Teilen-Dialog schließen"
 ],
 [
  "게임 초기화 오류",
  "Game initialization error",
  "Error al iniciar el juego",
  "ゲーム初期化エラー",
  "Spielinitialisierungsfehler"
 ],
 [
  "체스판을 조작할 수 없다면 이 문구를 알려줘:",
  "If the board doesn't respond, report this error:",
  "Si el tablero no responde, informa de este error:",
  "盤面を操作できない場合、このエラーを教えてね：",
  "Wenn das Brett nicht reagiert, melde diesen Fehler:"
 ],
 [
  "게임 모듈이 완전히 시작되지 않았어. 페이지를 새로고침해 줘.",
  "Game did not finish loading. Please refresh.",
  "El juego no terminó de cargar. Actualiza la página.",
  "ゲームの読み込みが完了しませんでした。再読み込みしてね。",
  "Das Spiel wurde nicht vollständig geladen. Bitte aktualisieren."
 ],
 [
  "실제 엔진 분석 · 아이폰 체스 챌린지",
  "Real engine analysis · iPhone chess challenge",
  "Análisis real de motor · Reto de ajedrez para iPhone",
  "本格エンジン解析・iPhoneチェスチャレンジ",
  "Echte Engine-Analyse · iPhone-Schach"
 ],
 [
  "엔진 연결 중…",
  "Connecting engine…",
  "Conectando el motor…",
  "エンジンに接続中…",
  "Engine wird verbunden…"
 ],
 [
  "한정 체스봇 도전",
  "Challenge limited-time bots",
  "Desafiar bots por tiempo limitado",
  "限定チェスボットに挑戦",
  "Zeitlich begrenzte Bots herausfordern"
 ],
 [
  "나뭇가지 2개로 불 피우기",
  "Light fire with 2 branches",
  "Encender fuego con 2 ramas",
  "枝2本で火をおこす",
  "Feuer mit 2 Ästen machen"
 ],
 [
  "Coach 승리 후 고기 주기",
  "Give meat after beating Coach",
  "Dar carne tras vencer al Coach",
  "Coachに勝って肉を渡す",
  "Fleisch nach Sieg gegen Coach geben"
 ],
 [
  "고기 굽기",
  "Grill meat",
  "Asar carne",
  "肉を焼く",
  "Fleisch grillen"
 ],
 [
  "팥 넣어 호빵 완성",
  "Fill bun with red beans",
  "Rellenar bollo de judías rojas",
  "あんまんを完成させる",
  "Brötchen mit roten Bohnen füllen"
 ],
 [
  "로그인 후 이벤트 진행 상황을 확인해 봐.",
  "Sign in to view the event progress.",
  "Inicia sesión para ver el progreso.",
  "ログインしてイベントの進行状況を確認してね。",
  "Melde dich an, um deinen Event-Fortschritt zu sehen."
 ],
 [
  "겨울간식 모먼트",
  "Winter Snack Moment",
  "Momento de merienda invernal",
  "冬のおやつタイム",
  "Winter-Snack-Moment"
 ],
 [
  "한정 체스봇",
  "Limited-time chess bot",
  "Bot de ajedrez temporal",
  "期間限定チェスボット",
  "Zeitlich begrenzter Schachbot"
 ],
 [
  "시나리오 에디터 열기",
  "Open scenario editor",
  "Abrir editor de escenarios",
  "シナリオエディターを開く",
  "Szenario-Editor öffnen"
 ],
 [
  "자유 배치 · 호드 모드 · 파일 다운로드",
  "Free placement · Horde mode · File downloads",
  "Colocación libre · Modo Horda · Descargar",
  "自由配置・ホードモード・ダウンロード",
  "Freie Aufstellung · Horde-Modus · Download"
 ],
 [
  "체스봇 9명",
  "9 chess bots",
  "9 bots de ajedrez",
  "9人のチェスボット",
  "9 Schachbots"
 ],
 [
  "12월 한정 봇",
  "December event bots",
  "Bots del evento de diciembre",
  "12月限定ボット",
  "Dezember-Event-Bots"
 ],
 [
  "일반 Stockfish 대국",
  "Normal Stockfish game",
  "Partida normal de Stockfish",
  "通常のStockfish対局",
  "Normale Stockfish-Partie"
 ],
 [
  "대국 설정",
  "Game setup",
  "Configuración de partida",
  "対局設定",
  "Partieeinstellungen"
 ],
 [
  "체스 대국",
  "Chess game",
  "Partida de ajedrez",
  "チェス対局",
  "Schachpartie"
 ],
 [
  "Stockfish 대국 시작",
  "Start Stockfish match",
  "Iniciar partida Stockfish",
  "Stockfish対局を開始",
  "Stockfish-Partie starten"
 ],
 [
  "백/흑 선택",
  "Choose White/Black",
  "Elegir blancas/negras",
  "白・黒を選択",
  "Weiß/Schwarz wählen"
 ],
 [
  "내 기물 색상",
  "Your piece color",
  "Color de tus piezas",
  "自分の駒の色",
  "Deine Figurenfarbe"
 ],
 [
  "백으로 플레이",
  "Play as White",
  "Jugar con blancas",
  "白でプレイ",
  "Als Weiß spielen"
 ],
 [
  "흑으로 플레이",
  "Play as Black",
  "Jugar con negras",
  "黒でプレイ",
  "Als Schwarz spielen"
 ],
 [
  "엔진 목표 레이팅",
  "Target engine rating",
  "Elo objetivo del motor",
  "エンジンの目標レート",
  "Ziel-Elo der Engine"
 ],
 [
  "숫자로 직접 입력",
  "Enter number",
  "Introducir número",
  "数値を入力",
  "Zahl eingeben"
 ],
 [
  "봇 이름과 난이도를 골라 봐.",
  "Choose a bot and difficulty.",
  "Elige un bot y dificultad.",
  "ボットと難易度を選んでね。",
  "Wähle Bot und Schwierigkeit."
 ],
 [
  "대결할 체스봇 고르기",
  "Choose a chess bot",
  "Elegir bot de ajedrez",
  "対戦ボットを選ぶ",
  "Schachbot wählen"
 ],
 [
  "이벤트 한정 체스봇 선택",
  "Choose event bot",
  "Elegir bot del evento",
  "イベントボットを選択",
  "Event-Bot wählen"
 ],
 [
  "한정 봇을 이기고 겨울 간식 재료를 모아 봐!",
  "Beat event bots to collect winter snack ingredients!",
  "¡Vence a bots para conseguir ingredientes!",
  "限定ボットに勝っておやつの材料を集めよう！",
  "Besiege Event-Bots und sammle Zutaten!"
 ],
 [
  "기권 · 패배 인정",
  "Resign · Accept defeat",
  "Rendirse · Aceptar derrota",
  "投了・敗北を認める",
  "Aufgeben · Niederlage anerkennen"
 ],
 [
  "대국 종료 · RVC 리뷰 시작",
  "Game over · Start RVC review",
  "Fin de partida · Iniciar revisión RVC",
  "対局終了・RVCレビュー開始",
  "Partie beendet · RVC-Analyse starten"
 ],
 [
  "자유 대국 · 엔진 대결 대기",
  "Free play · Engine match ready",
  "Juego libre · Motor listo",
  "フリープレイ・エンジン対局待機",
  "Freies Spiel · Engine bereit"
 ],
 [
  "자유 대국 · 엔진 대결 종료",
  "Free play · Engine match ended",
  "Juego libre · Partida contra motor terminada",
  "フリープレイ・エンジン対局終了",
  "Freies Spiel · Engine-Partie beendet"
 ],
 [
  "백 차례",
  "White to move",
  "Turno de blancas",
  "白の手番",
  "Weiß am Zug"
 ],
 [
  "흑 차례",
  "Black to move",
  "Turno de negras",
  "黒の手番",
  "Schwarz am Zug"
 ],
 [
  "체크메이트!",
  "Checkmate!",
  "¡Jaque mate!",
  "チェックメイト！",
  "Schachmatt!"
 ],
 [
  "무승부",
  "Draw",
  "Tablas",
  "引き分け",
  "Remis"
 ],
 [
  "삼중 반복 · 무승부",
  "Threefold repetition · Draw",
  "Triple repetición · Tablas",
  "同一局面3回・引き分け",
  "Dreifache Stellungswiederholung · Remis"
 ],
 [
  "체크!",
  "Check!",
  "¡Jaque!",
  "チェック！",
  "Schach!"
 ],
 [
  "백 승리",
  "White wins",
  "Ganan blancas",
  "白の勝ち",
  "Weiß gewinnt"
 ],
 [
  "흑 승리",
  "Black wins",
  "Ganan negras",
  "黒の勝ち",
  "Schwarz gewinnt"
 ],
 [
  "평가를 기다리는 중",
  "Waiting for evaluation",
  "Esperando evaluación",
  "評価待ち",
  "Warten auf Bewertung"
 ],
 [
  "정확도 분석 대기",
  "Accuracy analysis pending",
  "Análisis de precisión pendiente",
  "精度解析待ち",
  "Genauigkeitsanalyse ausstehend"
 ],
 [
  "첫 수를 두면 수의 평가가 표시돼.",
  "Move a piece to see the evaluation.",
  "Haz una jugada para ver la evaluación.",
  "指すと評価が表示されるよ。",
  "Ziehe eine Figur, um die Bewertung zu sehen."
 ],
 [
  "오프닝 북마크",
  "Opening bookmark",
  "Marcador de apertura",
  "オープニングのブックマーク",
  "Eröffnungs-Lesezeichen"
 ],
 [
  "시작 포지션",
  "Starting position",
  "Posición inicial",
  "開始局面",
  "Startstellung"
 ],
 [
  "기보 & 자동 평가",
  "Move list & evaluation",
  "Lista de jugadas y evaluación",
  "棋譜と評価",
  "Zugliste & Bewertung"
 ],
 [
  "대국 진행 중",
  "Game in progress",
  "Partida en curso",
  "対局中",
  "Partie läuft"
 ],
 [
  "리뷰 시작 대기",
  "Ready for review",
  "Listo para revisar",
  "レビュー待ち",
  "Bereit zur Analyse"
 ],
 [
  "분석 대기",
  "Awaiting analysis",
  "Esperando análisis",
  "解析待ち",
  "Analyse ausstehend"
 ],
 [
  "분석 중",
  "Analyzing",
  "Analizando",
  "解析中",
  "Analyse läuft"
 ],
 [
  "최선의 수",
  "Best move",
  "Mejor jugada",
  "最善手",
  "Bester Zug"
 ],
 [
  "좋은 수",
  "Good move",
  "Buena jugada",
  "好手",
  "Guter Zug"
 ],
 [
  "참 좋은 수",
  "Great move",
  "Gran jugada",
  "優秀な手",
  "Sehr guter Zug"
 ],
 [
  "탁월한 수",
  "Brilliant move",
  "Jugada brillante",
  "妙手",
  "Brillanter Zug"
 ],
 [
  "블런더",
  "Blunder",
  "Error grave",
  "大悪手",
  "Patzer"
 ],
 [
  "실수",
  "Mistake",
  "Error",
  "ミス",
  "Fehler"
 ],
 [
  "부정확",
  "Inaccuracy",
  "Imprecisión",
  "不正確",
  "Ungenauigkeit"
 ],
 [
  "불확실",
  "Dubious",
  "Dudosa",
  "疑問手",
  "Fragwürdig"
 ],
 [
  "연속 희생 후보",
  "Consecutive sacrifice candidate",
  "Posible sacrificio consecutivo",
  "連続サクリファイス候補",
  "Kandidatur für Opferkette"
 ],
 [
  "체스를 포기한 수",
  "Move allowing forced mate",
  "Jugada que permite mate forzado",
  "強制メイトを許す手",
  "Zug erlaubt erzwungenes Matt"
 ],
 [
  "오프닝 북",
  "Opening book",
  "Libro de aperturas",
  "オープニングブック",
  "Eröffnungsbuch"
 ],
 [
  "오프닝",
  "Opening",
  "Apertura",
  "オープニング",
  "Eröffnung"
 ],
 [
  "기보 저장",
  "Save PGN",
  "Guardar PGN",
  "棋譜を保存",
  "PGN speichern"
 ],
 [
  "시나리오 에디터",
  "Scenario editor",
  "Editor de escenarios",
  "シナリオエディター",
  "Szenario-Editor"
 ],
 [
  "분석 깊이",
  "Analysis depth",
  "Profundidad de análisis",
  "解析深度",
  "Analysetiefe"
 ],
 [
  "아이폰 빠름",
  "Fast on iPhone",
  "Rápido en iPhone",
  "iPhone高速",
  "Schnell auf iPhone"
 ],
 [
  "기본",
  "Basic",
  "Básico",
  "基本",
  "Basis"
 ],
 [
  "정밀",
  "Deep",
  "Profundo",
  "精密",
  "Gründlich"
 ],
 [
  "백 우세",
  "White is better",
  "Ventaja de blancas",
  "白優勢",
  "Weiß steht besser"
 ],
 [
  "흑 우세",
  "Black is better",
  "Ventaja de negras",
  "黒優勢",
  "Schwarz steht besser"
 ],
 [
  "균형 잡힌 형세",
  "Equal position",
  "Posición equilibrada",
  "互角",
  "Ausgeglichene Stellung"
 ],
 [
  "엔진 평가 대기",
  "Waiting for engine evaluation",
  "Esperando evaluación del motor",
  "エンジン評価待ち",
  "Warte auf Engine-Bewertung"
 ],
 [
  "로그인 필요",
  "Sign-in required",
  "Inicia sesión",
  "ログインが必要",
  "Anmeldung erforderlich"
 ],
 [
  "계정",
  "Account",
  "Cuenta",
  "アカウント",
  "Konto"
 ],
 [
  "설정",
  "Settings",
  "Ajustes",
  "設定",
  "Einstellungen"
 ],
 [
  "구매목록",
  "Shop",
  "Tienda",
  "ショップ",
  "Shop"
 ],
 [
  "관리자 모드",
  "Admin mode",
  "Modo administrador",
  "管理者モード",
  "Admin-Modus"
 ],
 [
  "관리자 도구",
  "Admin tools",
  "Herramientas de administrador",
  "管理者ツール",
  "Admin-Tools"
 ],
 [
  "프로필 이미지 변경",
  "Change profile picture",
  "Cambiar foto de perfil",
  "プロフィール画像を変更",
  "Profilbild ändern"
 ],
 [
  "프로필 사진",
  "Profile photos",
  "Fotos de perfil",
  "プロフィール写真",
  "Profilbilder"
 ],
 [
  "저장된 프로필 사진",
  "Saved profile photos",
  "Fotos guardadas",
  "保存したプロフィール写真",
  "Gespeicherte Profilbilder"
 ],
 [
  "이름 바꾸기",
  "Change name",
  "Cambiar nombre",
  "名前を変更",
  "Namen ändern"
 ],
 [
  "이름 변경",
  "Rename",
  "Renombrar",
  "名前を変更",
  "Umbenennen"
 ],
 [
  "내 Elo",
  "My Elo",
  "Mi Elo",
  "自分のElo",
  "Mein Elo"
 ],
 [
  "구매토큰",
  "Purchase tokens",
  "Fichas de compra",
  "購入トークン",
  "Kauf-Token"
 ],
 [
  "저장 공간이 부족해.",
  "Not enough storage space.",
  "No hay suficiente espacio.",
  "保存容量が足りないよ。",
  "Nicht genug Speicherplatz."
 ],
 [
  "로그아웃",
  "Log out",
  "Cerrar sesión",
  "ログアウト",
  "Abmelden"
 ],
 [
  "닫기",
  "Close",
  "Cerrar",
  "閉じる",
  "Schließen"
 ],
 [
  "회원 가입 / 로그인",
  "Register / Sign in",
  "Registro / Iniciar sesión",
  "登録・ログイン",
  "Registrieren / Anmelden"
 ],
 [
  "회원가입",
  "Register",
  "Registrarse",
  "新規登録",
  "Registrieren"
 ],
 [
  "로그인",
  "Sign in",
  "Iniciar sesión",
  "ログイン",
  "Anmelden"
 ],
 [
  "쿠폰",
  "Coupon",
  "Cupón",
  "クーポン",
  "Gutschein"
 ],
 [
  "쿠폰 사용하기",
  "Redeem coupon",
  "Canjear cupón",
  "クーポンを使う",
  "Gutschein einlösen"
 ],
 [
  "코치",
  "Coach",
  "Entrenador",
  "コーチ",
  "Coach"
 ],
 [
  "무료 다운로드 1회 남음",
  "1 free download remaining",
  "Queda 1 descarga gratis",
  "無料ダウンロード残り1回",
  "1 Gratis-Download übrig"
 ],
 [
  "무료 다운로드 1회 사용 완료",
  "Free download used",
  "Descarga gratuita utilizada",
  "無料ダウンロード使用済み",
  "Gratis-Download verwendet"
 ],
 [
  "모의 구매 · 0원",
  "Mock purchase · Free",
  "Compra simulada · Gratis",
  "模擬購入・無料",
  "Testkauf · Kostenlos"
 ],
 [
  "시나리오 리뷰 무제한",
  "Unlimited scenario review",
  "Revisión ilimitada de escenarios",
  "シナリオレビュー無制限",
  "Unbegrenzte Szenario-Analyse"
 ],
 [
  "현재 등급",
  "Current tier",
  "Nivel actual",
  "現在のランク",
  "Aktuelle Stufe"
 ],
 [
  "해금 완료",
  "Unlocked",
  "Desbloqueado",
  "解放済み",
  "Freigeschaltet"
 ],
 [
  "구매 완료",
  "Purchased",
  "Comprado",
  "購入済み",
  "Gekauft"
 ],
 [
  "구매",
  "Buy",
  "Comprar",
  "購入",
  "Kaufen"
 ],
 [
  "내 계정 / 로그아웃",
  "My account / Log out",
  "Mi cuenta / Salir",
  "マイアカウント・ログアウト",
  "Mein Konto / Abmelden"
 ],
 [
  "CloudSave 저장하기",
  "Save with CloudSave",
  "Guardar con CloudSave",
  "CloudSaveで保存",
  "Mit CloudSave speichern"
 ],
 [
  "파일 저장",
  "Save file",
  "Guardar archivo",
  "ファイル保存",
  "Datei speichern"
 ],
 [
  "현재 기기",
  "This device",
  "Este dispositivo",
  "この端末",
  "Dieses Gerät"
 ],
 [
  "저장 기록 · 자동 저장",
  "Saved games · Autosave",
  "Partidas guardadas · Autoguardado",
  "保存した対局・自動保存",
  "Gespeicherte Partien · Autosave"
 ],
 [
  "수동 저장 기록",
  "Manual save",
  "Guardado manual",
  "手動保存",
  "Manuelle Speicherung"
 ],
 [
  "수동 저장 불러오기",
  "Load manual save",
  "Cargar guardado manual",
  "手動保存を読み込む",
  "Manuellen Spielstand laden"
 ],
 [
  "수동 저장 삭제",
  "Delete manual save",
  "Borrar guardado manual",
  "手動保存を削除",
  "Manuellen Spielstand löschen"
 ],
 [
  "자동 저장 · 5분 간격",
  "Autosave · Every 5 minutes",
  "Autoguardado · Cada 5 minutos",
  "自動保存・5分ごと",
  "Autosave · Alle 5 Minuten"
 ],
 [
  "자동 저장 불러오기",
  "Load autosave",
  "Cargar autoguardado",
  "自動保存を読み込む",
  "Autosave laden"
 ],
 [
  "자동 저장 삭제",
  "Delete autosave",
  "Borrar autoguardado",
  "自動保存を削除",
  "Autosave löschen"
 ],
 [
  "저장된 기보가 없어.",
  "No saved game found.",
  "No hay partida guardada.",
  "保存した棋譜がないよ。",
  "Keine gespeicherte Partie vorhanden."
 ],
 [
  "기보를 불러왔어!",
  "Game loaded!",
  "¡Partida cargada!",
  "棋譜を読み込んだよ！",
  "Partie geladen!"
 ],
 [
  "설정으로 돌아가기",
  "Back to settings",
  "Volver a ajustes",
  "設定に戻る",
  "Zurück zu Einstellungen"
 ],
 [
  "계정으로",
  "Back to account",
  "Volver a cuenta",
  "アカウントに戻る",
  "Zurück zum Konto"
 ],
 [
  "선택",
  "Select",
  "Seleccionar",
  "選択",
  "Auswählen"
 ],
 [
  "이전",
  "Previous",
  "Anterior",
  "前へ",
  "Zurück"
 ],
 [
  "다음",
  "Next",
  "Siguiente",
  "次へ",
  "Weiter"
 ],
 [
  "하이라이트만 보기",
  "Highlights only",
  "Solo destacados",
  "重要な手だけ表示",
  "Nur Highlights"
 ],
 [
  "복습 완료",
  "Review complete",
  "Revisión completa",
  "復習完了",
  "Analyse abgeschlossen"
 ],
 [
  "RVC 복습 시작",
  "Start RVC review",
  "Iniciar revisión RVC",
  "RVCレビュー開始",
  "RVC-Analyse starten"
 ],
 [
  "RVC 복습창 열기",
  "Open RVC review",
  "Abrir revisión RVC",
  "RVCレビューを開く",
  "RVC-Analyse öffnen"
 ],
 [
  "RVC 복습 화면",
  "RVC review screen",
  "Pantalla de revisión RVC",
  "RVCレビュー画面",
  "RVC-Analysebildschirm"
 ],
 [
  "대국 종료 후 RVC",
  "RVC after game",
  "RVC tras la partida",
  "対局後にRVC",
  "RVC nach der Partie"
 ],
 [
  "관리자 실시간 RVC",
  "Admin live RVC",
  "RVC en vivo (admin)",
  "管理者リアルタイムRVC",
  "Admin-Live-RVC"
 ],
 [
  "복습 보상 확인 완료",
  "Review reward claimed",
  "Recompensa de revisión reclamada",
  "復習報酬受取済み",
  "Analysebelohnung erhalten"
 ],
 [
  "대국 마지막 장면이야. RVC를 누르면 처음부터 복습할 수 있어.",
  "This is the final position. Press RVC to review from the start.",
  "Esta es la posición final. Pulsa RVC para revisar desde el inicio.",
  "最後の局面だよ。RVCを押すと最初から復習できるよ。",
  "Das ist die Endstellung. Drücke RVC für die Analyse von Beginn an."
 ],
 [
  "처음 포지션이야. 다음을 누르면 첫 수부터 복습해 볼까?",
  "This is the starting position. Tap Next for the first move!",
  "Esta es la posición inicial. ¡Pulsa Siguiente!",
  "開始局面だよ。次へを押して最初の手を見よう！",
  "Das ist die Startstellung. Tippe auf Weiter!"
 ],
 [
  "오늘 대국을 함께 복습해 볼까?",
  "Ready to review this game together?",
  "¿Repasamos esta partida juntos?",
  "一緒に対局を振り返ろう！",
  "Sollen wir die Partie zusammen analysieren?"
 ],
 [
  "최선 수 분석 중…",
  "Finding best move…",
  "Buscando mejor jugada…",
  "最善手を解析中…",
  "Bester Zug wird gesucht…"
 ],
 [
  "최선 수를 아직 확인할 수 없어.",
  "The best move isn't available yet.",
  "La mejor jugada aún no está disponible.",
  "まだ最善手を確認できないよ。",
  "Der beste Zug ist noch nicht verfügbar."
 ],
 [
  "평가 손실",
  "Evaluation loss",
  "Pérdida de evaluación",
  "評価損失",
  "Bewertungsverlust"
 ],
 [
  "복습할 수 있어.",
  "You can review.",
  "Puedes revisar.",
  "復習できるよ。",
  "Du kannst analysieren."
 ],
 [
  "기보",
  "Move list",
  "Historial de jugadas",
  "棋譜",
  "Zugliste"
 ],
 [
  "진행 상황",
  "Progress",
  "Progreso",
  "進行状況",
  "Fortschritt"
 ],
 [
  "전달 완료",
  "Delivered",
  "Entregado",
  "渡した",
  "Übergeben"
 ],
 [
  "획득 완료",
  "Collected",
  "Obtenido",
  "獲得済み",
  "Erhalten"
 ],
 [
  "미획득",
  "Not obtained",
  "No obtenido",
  "未獲得",
  "Nicht erhalten"
 ],
 [
  "도전 가능",
  "Available",
  "Disponible",
  "挑戦可能",
  "Verfügbar"
 ],
 [
  "나뭇가지",
  "Branches",
  "Ramas",
  "枝",
  "Äste"
 ],
 [
  "생고기",
  "Raw meat",
  "Carne cruda",
  "生肉",
  "Rohes Fleisch"
 ],
 [
  "구운 고기",
  "Grilled meat",
  "Carne asada",
  "焼いた肉",
  "Gegrilltes Fleisch"
 ],
 [
  "빵",
  "Bread",
  "Pan",
  "パン",
  "Brot"
 ],
 [
  "팥",
  "Red beans",
  "Judías rojas",
  "小豆",
  "Rote Bohnen"
 ],
 [
  "불",
  "Fire",
  "Fuego",
  "火",
  "Feuer"
 ],
 [
  "행운의 보따리",
  "Lucky bundle",
  "Paquete de la suerte",
  "幸運の袋",
  "Glückspaket"
 ],
 [
  "완료",
  "Complete",
  "Completado",
  "完了",
  "Fertig"
 ],
 [
  "미완료",
  "Incomplete",
  "Incompleto",
  "未完了",
  "Unvollständig"
 ],
 [
  "대기",
  "Waiting",
  "Pendiente",
  "待機中",
  "Wartet"
 ],
 [
  "쿠폰 잠금",
  "Locked by coupon",
  "Bloqueado por cupón",
  "クーポンで解放",
  "Gutschein erforderlich"
 ],
 [
  "등장 · 대국 대기",
  "Appeared · Awaiting match",
  "Apareció · Esperando partida",
  "出現・対局待ち",
  "Erschienen · Wartet auf Partie"
 ],
 [
  "참가",
  "Join",
  "Participar",
  "参加",
  "Teilnehmen"
 ],
 [
  "공유",
  "Share",
  "Compartir",
  "共有",
  "Teilen"
 ],
 [
  "기권",
  "Resign",
  "Rendirse",
  "投了",
  "Aufgeben"
 ],
 [
  "색상",
  "Color",
  "Color",
  "色",
  "Farbe"
 ],
 [
  "후퇴",
  "Undo",
  "Deshacer",
  "戻す",
  "Rückgängig"
 ],
 [
  "봇이 생각 중…",
  "Bot is thinking…",
  "El bot está pensando…",
  "ボットが思考中…",
  "Bot denkt nach…"
 ],
 [
  "지호 차례야!",
  "Your turn!",
  "¡Tu turno!",
  "君の番だよ！",
  "Du bist dran!"
 ],
 [
  "Stockfish 분석 중",
  "Stockfish analyzing",
  "Stockfish analizando",
  "Stockfish解析中",
  "Stockfish analysiert"
 ],
 [
  "Stockfish 분석 다운로드 실패",
  "Stockfish download failed",
  "Falló descarga de Stockfish",
  "Stockfishの取得に失敗",
  "Stockfish-Download fehlgeschlagen"
 ],
 [
  "이벤트 진행 중",
  "Event in progress",
  "Evento en curso",
  "イベント開催中",
  "Event läuft"
 ],
 [
  "이벤트 한정 봇",
  "Event bot",
  "Bot del evento",
  "イベント限定ボット",
  "Event-Bot"
 ],
 [
  "업적",
  "Achievements",
  "Logros",
  "実績",
  "Erfolge"
 ],
 [
  "설정에서",
  "In settings",
  "En ajustes",
  "設定で",
  "In den Einstellungen"
 ],
 [
  "새 대국",
  "New game",
  "Nueva partida",
  "新しい対局",
  "Neue Partie"
 ]
];
