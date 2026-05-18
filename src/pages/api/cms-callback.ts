import type { APIRoute } from "astro";
import {
  buildDecapUser,
  buildOAuthErrorHtml,
  buildRedirectBootstrapHtml,
  clearOAuthCookies,
  CMS_OAUTH_FLOW_COOKIE,
  CMS_OAUTH_HTML_HEADERS,
  exchangeGitHubCode,
  fetchGitHubUser,
  parseCookies,
} from "../../lib/cms-oauth";

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");
  const state = url.searchParams.get("state");
  const cookies = parseCookies(request.headers.get("cookie"));
  const isRedirect =
    state === "redirect" || cookies[CMS_OAUTH_FLOW_COOKIE] === "redirect";

  const clearCookies = { "Set-Cookie": clearOAuthCookies() };

  if (error) {
    return new Response(buildOAuthErrorHtml(`GitHub: ${error}`), {
      status: 400,
      headers: { ...CMS_OAUTH_HTML_HEADERS, ...clearCookies },
    });
  }

  if (!code) {
    return new Response(buildOAuthErrorHtml("Código OAuth ausente."), {
      status: 400,
      headers: { ...CMS_OAUTH_HTML_HEADERS, ...clearCookies },
    });
  }

  try {
    const accessToken = await exchangeGitHubCode(code);
    const githubUser = await fetchGitHubUser(accessToken);
    const decapUser = buildDecapUser(githubUser, accessToken);

    if (isRedirect) {
      return new Response(buildRedirectBootstrapHtml(decapUser), {
        status: 200,
        headers: { ...CMS_OAUTH_HTML_HEADERS, ...clearCookies },
      });
    }

    return new Response(
      buildOAuthErrorHtml(
        "Use o login em /admin (mesma aba). Abra /admin e clique em Entrar com GitHub.",
      ),
      {
        status: 400,
        headers: { ...CMS_OAUTH_HTML_HEADERS, ...clearCookies },
      },
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Erro desconhecido no OAuth";
    return new Response(buildOAuthErrorHtml(message), {
      status: 500,
      headers: { ...CMS_OAUTH_HTML_HEADERS, ...clearCookies },
    });
  }
};
