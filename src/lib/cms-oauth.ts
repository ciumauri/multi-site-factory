/** OAuth GitHub para Decap CMS (Vercel — sem Netlify Identity) */

export const CMS_OAUTH_HTML_HEADERS: Record<string, string> = {
  "Content-Type": "text/html; charset=utf-8",
  /** Permite window.opener entre /admin e o popup de callback */
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
};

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

/** Origem do painel /admin (para o postMessage que o Decap escuta) */
export function resolveAdminOrigin(
  stateParam: string | null,
  cookieHeader: string | null,
  referer: string | null,
): string {
  const oauthBase = getCmsOAuthBaseUrl();

  if (stateParam) {
    try {
      if (stateParam.startsWith("http")) {
        return new URL(stateParam).origin;
      }
      return stateParam;
    } catch {
      /* continua */
    }
  }

  const fromCookie = parseCookie(cookieHeader).cms_admin_origin;
  if (fromCookie) {
    try {
      return new URL(fromCookie).origin;
    } catch {
      return fromCookie;
    }
  }

  if (referer) {
    try {
      return new URL(referer).origin;
    } catch {
      /* continua */
    }
  }

  return oauthBase;
}

export function buildAdminOriginCookie(origin: string): string {
  return `cms_admin_origin=${encodeURIComponent(origin)}; Path=/; Secure; SameSite=Lax; Max-Age=600`;
}

function parseCookie(header: string | null): Record<string, string> {
  if (!header) return {};
  return Object.fromEntries(
    header.split(";").map((part) => {
      const [key, ...rest] = part.trim().split("=");
      return [key, decodeURIComponent(rest.join("=") ?? "")];
    }),
  );
}

/**
 * HTML de retorno após OAuth — mesmo padrão do decap-cms-github-oauth-provider:
 * postMessage com "*" para o Decap em /admin receber o token.
 */
export function buildCallbackHtml(accessToken: string): string {
  const authJson = JSON.stringify({
    token: accessToken,
    provider: "github",
  });

  return `<!doctype html>
<html lang="pt-BR">
  <head><meta charset="utf-8" /><title>Login CMS</title></head>
  <body>
    <p>Login concluído. Fechando…</p>
    <script>
      (function () {
        var payload = ${authJson};
        var msg =
          "authorization:github:success:" + JSON.stringify(payload);

        function notify() {
          if (!window.opener || window.opener.closed) {
            document.body.innerHTML =
              "<p>Login OK, mas o navegador bloqueou a comunicação com o painel.</p>" +
              "<p>Feche esta aba, volte em <a href=\\"/admin\\">/admin</a> e clique em Entrar de novo " +
              "(ou desative bloqueio de pop-up).</p>";
            return;
          }
          try {
            window.opener.postMessage(msg, window.location.origin);
          } catch (e1) {}
          try {
            window.opener.postMessage(msg, "*");
          } catch (e2) {}
          setTimeout(function () {
            window.close();
          }, 300);
        }

        if (document.readyState === "complete") {
          notify();
        } else {
          window.addEventListener("load", notify);
        }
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
    <script>setTimeout(function () { window.close(); }, 5000);</script>
  </body>
</html>`;
}
