# JIHO CHESS LAB — GitHub OAuth 인증 서버

**이 코드는 로그인 준비용이야. 인증 서버를 배포하고 OAuth 앱을 등록하기 전에는 실제 로그인이 활성화되지 않아.**

## 1. GitHub OAuth App 만들기

https://github.com/settings/developers → OAuth Apps → New OAuth App

- Application name: JIHO CHESS LAB
- Homepage URL: https://sandleapt.github.io/chess/
- Authorization callback URL: https://<YOUR-WORKER>.workers.dev/auth/callback

GitHub는 이메일·비밀번호를 오직 공식 github.com 화면에서만 입력받아.

## 2. Cloudflare Worker 배포

권장: Cloudflare Workers & Pages → Create application → 기존 Git 저장소 가져오기에서
`SandleAPT/sandleapt.github.io`를 선택해. Production branch는 `main`, Root directory는
`chess/oauth-worker`, Build command는 비우고 Deploy command는 `npx wrangler deploy`로 설정해.
이 디렉터리의 `wrangler.jsonc`만 배포되므로 홈페이지와 체스 프런트엔드 파일은 배포 대상이 아니야.
배포 후 대시보드가 표시하는 **실제** `https://jiho-chess-auth.<계정별 서브도메인>.workers.dev`
주소를 확인해. 계정별 서브도메인을 추측해서 적지 마.

Git 저장소 연결이 어려우면 Worker를 새로 만들고 `src/index.js`의 소스를 넣어 배포할 수도 있어.

Worker → Settings → Variables and Secrets → **Secrets**에 설정:
- `GITHUB_CLIENT_ID` — OAuth 앱의 Client ID (공개 가능한 값이지만 서버에만 설정)
- `GITHUB_CLIENT_SECRET` — OAuth 앱의 Client Secret (절대 공개 저장소에 작성 금지)
- `SESSION_SECRET` — 무작위로 생성한 고엔트로피 비밀 문자열 (절대 공개 저장소에 작성 금지)

위 세 값은 모두 Worker의 **runtime Secret** 타입으로 입력해. Build variables나 공개
`wrangler.jsonc`, GitHub 저장소, 채팅에는 넣지 마. Cloudflare Worker의 실제 HTTPS URL을 확인해.

## 3. 체스 게임 클라이언트 연결

`chess/github-auth-config.js`를 수정:

```js
export const API_BASE = 'https://<YOUR-WORKER>.workers.dev';
```

위에는 **서버 공개 URL만** 입력해. Client Secret이나 로그인 비밀번호를 붙이면 안 돼.

## 4. 테스트

- 설정 전: 게임이 로그인 연동 미설정임을 알려주고 기존 로컬 모드가 유지돼.
- 설정 후: GitHub 로그인 → GitHub 공식 승인 화면 → /chess/ 복귀 → 사용자 프로필 확인.
- 로그아웃하면 브라우저 세션의 로그인 증명이 지워져.
- 세션은 최대 1시간 후 만료돼. 만료되면 다시 GitHub로 로그인해.

## 보안 및 현재 범위

- OAuth 액세스 토큰은 서버에서 암호화되어 처리되며, 클라이언트에는 **암호화된 단기 세션만** 전달돼.
- GitHub 프로필의 ID와 사용자 이름으로만 로그인해. 이메일과 비밀번호는 수집하지 않아.
- GitHub 로그인은 게임 내 **로컬 저장 데이터 동기화**가 아니야. 기보, 모의 구매, 프로필 설정 등은 계속 해당 기기 저장소에만 남아.
- 기존 로컬 관리자 모드는 **보안 관리자 인증이 아님**. 관리자 권한을 실제 서버에서 보호하려면 별도의 권한 검사 구현이 필요해.
- GitHub Issues 댓글 자동 작성은 이 서버에 아직 구현하지 않았어. 로그인용 `read:user` 권한만 요청하므로 안전하게 최소 범위로 시작해.
- OAuth state는 암호화해 검증하지만 별도 서버-side 일회용 저장소를 두지 않아서 재사용 방지는 완전하지 않아. 실서비스 단계에서는 KV 기반 일회용 state 사용을 권장해.
