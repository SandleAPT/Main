# Online chess setup (server required)

The lobby uses the existing GitHub OAuth Worker, not browser-local tab counts. It publishes random player aliases only, has no chat, and keeps online results separate from local Elo and purchases.

1. Configure and deploy the existing OAuth Worker from chess/oauth-worker, following its README for GitHub OAuth configuration and secret setup. The updated wrangler.jsonc declares a SQLite-backed Durable Object named ChessLobby; the migration runs during deployment.
2. Set chess/github-auth-config.js API_BASE to that Worker's verified HTTPS origin (no credentials or secret keys in this public file), then deploy GitHub Pages.
3. Sign in with GitHub from each device, open the online lobby from the presence panel, and explicitly join. Send and accept a challenge. Verify both boards, turn enforcement, checkmate, resignation, and reconnect behavior.
4. To execute the server logic regression checks locally: node chess/oauth-worker/online.test.cjs

Until the Worker is deployed and API_BASE configured, the online page displays an unavailable state. It does not simulate remote players. Browser-local profiles cannot authenticate to the server; existing local accounts and game data are unchanged. Existing GitHub session expiry applies. Online games are casual, without a clock, and abandoned records expire after 24 hours.
