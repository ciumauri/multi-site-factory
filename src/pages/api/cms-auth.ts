import type { APIRoute } from "astro";
import {
  buildOAuthFlowCookie,
  getCmsOAuthBaseUrl,
  getGitHubOAuthClientId,
} from "../../lib/cms-oauth";

export const GET: APIRoute = async ({ request }) => {
  const clientId = getGitHubOAuthClientId();
  if (!clientId) {
    return new Response(
      "OAuth não configurado: defina GITHUB_OAUTH_CLIENT_ID e GITHUB_OAUTH_CLIENT_SECRET na Vercel.",
      { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }

  const oauthBase = getCmsOAuthBaseUrl();
  const redirectUri = `${oauthBase}/api/cms-callback`;

  // Sempre fluxo mesma-aba (state=redirect). O Decap também chama este
  // endpoint sem ?flow=redirect — antes isso gerava state=URL e o callback
  // rejeitava o login.
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "repo",
    state: "redirect",
  });

  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://github.com/login/oauth/authorize?${params.toString()}`,
      "Set-Cookie": buildOAuthFlowCookie("redirect"),
    },
  });
};
