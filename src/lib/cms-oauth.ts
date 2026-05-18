/** OAuth GitHub para Decap CMS (Vercel — sem Netlify Identity) */

export function getCmsOAuthBaseUrl(): string {
  const fromEnv = import.meta.env.CMS_OAUTH_BASE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  return "https://finopspro.com.br";
}

export function getGitHubOAuthClientId(): string | undefined {
  return (
    import.meta.env.GITHUB_OAUTH_CLIENT_ID?.trim() ||
    import.meta.env.CMS_GITHUB_OAUTH_CLIENT_ID?.trim()
  );
}

export function getGitHubOAuthClientSecret(): string | undefined {
  return (
    import.meta.env.GITHUB_OAUTH_CLIENT_SECRET?.trim() ||
    import.meta.env.CMS_GITHUB_OAUTH_CLIENT_SECRET?.trim()
  );
}

export function buildCallbackHtml(accessToken: string, targetOrigin: string): string {
  const authPayload = JSON.stringify({
    token: accessToken,
    provider: "github",
  });
  const message = `authorization:github:success:${authPayload}`;
  const safeOrigin = targetOrigin.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  return `<!doctype html>
<html lang="pt-BR">
  <head><meta charset="utf-8" /><title>Login CMS</title></head>
  <body>
    <p>Autenticado. Esta janela pode fechar.</p>
    <script>
      (function () {
        var msg = ${JSON.stringify(message)};
        if (window.opener) {
          window.opener.postMessage(msg, "${safeOrigin}");
        }
        window.close();
      })();
    </script>
  </body>
</html>`;
}

export function buildOAuthErrorHtml(message: string): string {
  return `<!doctype html>
<html lang="pt-BR">
  <head><meta charset="utf-8" /><title>Erro no login</title></head>
  <body>
    <p>${message.replace(/</g, "&lt;")}</p>
    <script>setTimeout(function () { window.close(); }, 4000);</script>
  </body>
</html>`;
}
