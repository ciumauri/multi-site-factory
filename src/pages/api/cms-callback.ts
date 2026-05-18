import type { APIRoute } from "astro";
import {
  buildCallbackHtml,
  buildOAuthErrorHtml,
  getGitHubOAuthClientId,
  getGitHubOAuthClientSecret,
  getCmsOAuthBaseUrl,
} from "../../lib/cms-oauth";

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const state = url.searchParams.get("state") || getCmsOAuthBaseUrl();

  if (error) {
    return new Response(
      buildOAuthErrorHtml(`GitHub: ${error}`),
      { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }

  const clientId = getGitHubOAuthClientId();
  const clientSecret = getGitHubOAuthClientSecret();

  if (!code || !clientId || !clientSecret) {
    return new Response(
      buildOAuthErrorHtml(
        "OAuth incompleto. Verifique GITHUB_OAUTH_CLIENT_ID e GITHUB_OAUTH_CLIENT_SECRET na Vercel.",
      ),
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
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
    const msg =
      tokenData.error_description ||
      tokenData.error ||
      "Não foi possível obter o token do GitHub.";
    return new Response(buildOAuthErrorHtml(msg), {
      status: 400,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }

  return new Response(buildCallbackHtml(tokenData.access_token, state), {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
};
