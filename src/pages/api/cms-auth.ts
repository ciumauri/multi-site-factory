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

  const requestUrl = new URL(request.url);
  const isRedirect = requestUrl.searchParams.get("flow") === "redirect";
  const oauthBase = getCmsOAuthBaseUrl();
  const redirectUri = `${oauthBase}/api/cms-callback`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "repo",
    state: isRedirect ? "redirect" : oauthBase,
  });

  const cookies = isRedirect ? buildOAuthFlowCookie("redirect") : "";

  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://github.com/login/oauth/authorize?${params.toString()}`,
      ...(cookies ? { "Set-Cookie": cookies } : {}),
    },
  });
};
