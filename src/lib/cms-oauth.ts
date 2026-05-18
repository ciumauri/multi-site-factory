/** OAuth GitHub para Decap CMS (Vercel — sem Netlify Identity) */

export const DECAP_AUTH_STORAGE_KEY = "decap_auth_message";
export const DECAP_USER_STORAGE_KEY = "decap-cms-user";
export const CMS_OAUTH_FLOW_COOKIE = "cms_oauth_flow";

export const CMS_OAUTH_HTML_HEADERS: Record<string, string> = {
  "Content-Type": "text/html; charset=utf-8",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
};

export interface GitHubUser {
  login: string;
  name?: string | null;
  avatar_url?: string;
}

export interface DecapPersistedUser {
  backendName: string;
  login: string;
  name: string;
  avatar_url: string;
  token: string;
}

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

export function buildDecapUser(
  githubUser: GitHubUser,
  token: string,
): DecapPersistedUser {
  return {
    backendName: "github",
    login: githubUser.login,
    name: githubUser.name || githubUser.login,
    avatar_url: githubUser.avatar_url || "",
    token,
  };
}

export async function fetchGitHubUser(
  accessToken: string,
): Promise<GitHubUser> {
  const response = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "multi-site-factory-cms",
    },
  });

  if (!response.ok) {
    throw new Error(`GitHub API /user retornou ${response.status}`);
  }

  return (await response.json()) as GitHubUser;
}

export async function exchangeGitHubCode(code: string): Promise<string> {
  const clientId = getGitHubOAuthClientId();
  const clientSecret = getGitHubOAuthClientSecret();
  if (!clientId || !clientSecret) {
    throw new Error("GITHUB_OAUTH_CLIENT_ID ou SECRET não configurados");
  }

  const redirectUri = `${getCmsOAuthBaseUrl()}/api/cms-callback`;

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri,
    }),
  });

  const tokenData = (await tokenResponse.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!tokenResponse.ok || !tokenData.access_token) {
    throw new Error(
      tokenData.error_description ||
        tokenData.error ||
        "Não foi possível obter o token do GitHub",
    );
  }

  return tokenData.access_token;
}

export function parseCookies(header: string | null): Record<string, string> {
  if (!header) return {};
  return Object.fromEntries(
    header.split(";").map((part) => {
      const [key, ...rest] = part.trim().split("=");
      return [key, decodeURIComponent(rest.join("=") ?? "")];
    }),
  );
}

export function buildOAuthFlowCookie(flow: "redirect"): string {
  return `${CMS_OAUTH_FLOW_COOKIE}=${flow}; Path=/; Secure; SameSite=Lax; Max-Age=600`;
}

export function clearOAuthCookies(): string {
  return [
    `${CMS_OAUTH_FLOW_COOKIE}=; Path=/; Max-Age=0`,
    "cms_admin_origin=; Path=/; Max-Age=0",
  ].join(", ");
}

/** Login na mesma aba — grava sessão Decap e volta ao /admin */
export function buildRedirectBootstrapHtml(user: DecapPersistedUser): string {
  const userJson = JSON.stringify(user);

  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <title>Entrando no CMS…</title>
    <meta http-equiv="refresh" content="2;url=/admin/" />
  </head>
  <body>
    <p>Login concluído. Abrindo o painel…</p>
    <script>
      (function () {
        var user = ${userJson};
        try {
          localStorage.setItem(${JSON.stringify(DECAP_USER_STORAGE_KEY)}, JSON.stringify(user));
          localStorage.setItem("netlify-cms-user", JSON.stringify(user));
        } catch (e) {
          document.body.innerHTML = "<p>Erro ao salvar sessão: " + e + "</p>";
          return;
        }
        window.location.replace("/admin/");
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
    <p><a href="/admin/">Voltar ao CMS</a></p>
  </body>
</html>`;
}
