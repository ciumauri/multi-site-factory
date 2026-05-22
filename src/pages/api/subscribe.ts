import type { APIRoute } from "astro";
import { supabase, type Lead } from "../../lib/supabase";
import {
  generateWelcomeEmail,
  resolveSiteForEmail,
  sendEmail,
} from "../../lib/resend";
export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = await request.json();
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const siteIdFromBody =
      typeof body.site_id === "string" ? body.site_id.trim() : "";
    const interestArea =
      typeof body.interest_area === "string"
        ? body.interest_area.trim()
        : "general";
    const sourcePost =
      typeof body.source_post === "string" ? body.source_post : undefined;

    if (!email || !email.includes("@")) {
      return new Response(JSON.stringify({ error: "E-mail inválido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const site =
      resolveSiteForEmail(siteIdFromBody) || locals.siteConfig || null;

    if (!site) {
      return new Response(JSON.stringify({ error: "Site não encontrado" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const interestWithSite = interestArea.includes(site.id)
      ? interestArea
      : `${site.id}:${interestArea}`;

    const lead: Partial<Lead> = {
      email,
      interest_area: interestWithSite,
      source_post: sourcePost,
      site_id: site.id,
    };

    let { data, error } = await supabase.from("leads").insert([lead]).select();

    if (error?.message?.includes("site_id")) {
      const { site_id: _removed, ...leadWithoutSiteId } = lead;
      ({ data, error } = await supabase
        .from("leads")
        .insert([leadWithoutSiteId])
        .select());
    }

    if (error) {
      console.error("Error saving lead:", error);
      const isDuplicate = error.code === "23505";
      return new Response(
        JSON.stringify({
          error: isDuplicate
            ? "Este e-mail já está cadastrado."
            : "Erro ao salvar e-mail. Tente novamente.",
        }),
        { status: isDuplicate ? 409 : 500, headers: { "Content-Type": "application/json" } },
      );
    }

    const { subject, html, from } = generateWelcomeEmail(site, interestArea);
    const emailResult = await sendEmail({
      to: email,
      subject,
      html,
      from,
    });

    if (!emailResult.success) {
      console.error("Error sending welcome email:", emailResult.error);
    }

    if (site.id === "finops" && interestArea.includes("aws")) {
      await supabase.rpc("increment_affiliate_click", {
        tool_name: "AWS Calculator",
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        lead: data?.[0],
        message:
          site.id === "prive"
            ? "Obrigado! Analisaremos seu pedido e responderemos por e-mail."
            : "Cadastro realizado! Verifique sua caixa de entrada (e spam).",
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Error in subscribe API:", error);
    return new Response(JSON.stringify({ error: "Erro interno do servidor" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

export const GET: APIRoute = () => {
  return new Response(JSON.stringify({ error: "Método não permitido" }), {
    status: 405,
    headers: { "Content-Type": "application/json" },
  });
};
