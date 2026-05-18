import type { APIRoute } from "astro";
import {
  buildAdminOriginCookie,
  getCmsOAuthBaseUrl,
  getGitHubOAuthClientId,
} from "../../lib/cms-oauth";

export const GET: APIRoute = async ({ request }) => {
  const clientId = getGitHubOAuthClientId();
  if (!clientId) {
    return new Response(
      "OAuth não configurado: defina GITHUB_OAUTH_CLIENT_ID (e SECRET) na Vercel. Ver docs/CONTEUDO.md",
      { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }

  const oauthBase = getCmsOAuthBaseUrl();
  const redirectUri = `${oauthBase}/api/cms-callback`;

  const referer = request.headers.get("referer");
  let adminOrigin = oauthBase;
  if (referer) {
    try {
      adminOrigin = new URL(referer).origin;
    } catch {
      /* mantém padrão */
    }
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "repo",
    state: adminOrigin,
  });

  const githubAuthorize = `https://github.com/login/oauth/authorize?${params.toString()}`;

  return new Response(null, {
    status: 302,
    headers: {
      Location: githubAuthorize,
      "Set-Cookie": buildAdminOriginCookie(adminOrigin),
    },
  });
};
