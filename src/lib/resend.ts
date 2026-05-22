import { Resend } from "resend";
import type { SiteConfig } from "../sites/config";
import { getSiteById } from "../sites/config";

const resendApiKey = import.meta.env.RESEND_API_KEY || "re_placeholder_key";
const resend = new Resend(resendApiKey);

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export async function sendEmail({ to, subject, html, from }: EmailOptions) {
  if (!import.meta.env.RESEND_API_KEY) {
    console.log("📧 Email simulado:", { to, subject });
    return { success: true, data: { id: "simulated" } };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: from ?? "FinOps Pro <noreply@finopspro.com>",
      to: [to],
      subject,
      html,
    });

    if (error) {
      console.error("Error sending email:", error);
      return { success: false, error };
    }

    return { success: true, data };
  } catch (error) {
    console.error("Error sending email:", error);
    return { success: false, error };
  }
}

function finopsWelcomeHtml(siteName: string, leadMagnet: string): string {
  return `
    <p>Obrigado por se cadastrar em <strong>${siteName}</strong>.</p>
    <p>Seu material: <strong>${leadMagnet}</strong> — script e checklist para auditar custos em AWS e aplicar boas práticas de FinOps.</p>
    <h3>Próximos passos</h3>
    <ol>
      <li>Execute o script no ambiente AWS</li>
      <li>Priorize recursos ociosos e instâncias superdimensionadas</li>
      <li>Acompanhe a economia por 30 dias</li>
    </ol>
    <p>Enquanto isso, explore o blog: calculadora de ROI, comparativos EC2 e guias técnicos.</p>
  `;
}

function priveWelcomeHtml(siteName: string, leadMagnet: string): string {
  return `
    <p>Obrigado pelo interesse em <strong>${siteName}</strong>.</p>
    <p>Registramos sua solicitação: <strong>${leadMagnet}</strong>.</p>
    <p>Nossa equipe curadora analisa cada pedido com discrição. Se houver fit, entraremos em contato pelo e-mail informado.</p>
    <p>Enquanto isso, explore o blog com destinos, experiências e guias editoriais.</p>
  `;
}

function defaultWelcomeHtml(siteName: string, leadMagnet: string): string {
  return `
    <p>Obrigado por se cadastrar em <strong>${siteName}</strong>.</p>
    <p>Você solicitou: <strong>${leadMagnet}</strong>.</p>
    <p>Em breve enviaremos novidades e conteúdos selecionados para você.</p>
  `;
}

export function generateWelcomeEmail(
  site: Pick<SiteConfig, "id" | "name" | "domain" | "leadMagnet">,
  interestArea?: string,
): { subject: string; html: string; from: string } {
  const area = interestArea?.trim() || site.id;

  let inner = defaultWelcomeHtml(site.name, site.leadMagnet);
  let subject = `Bem-vindo(a) — ${site.name}`;

  if (site.id === "finops" || area.includes("finops")) {
    inner = finopsWelcomeHtml(site.name, site.leadMagnet);
    subject = `${site.leadMagnet} — ${site.name}`;
  } else if (site.id === "prive" || area.includes("prive")) {
    inner = priveWelcomeHtml(site.name, site.leadMagnet);
    subject = `Solicitação recebida — ${site.name}`;
  }

  const html = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${subject}</title>
      <style>
        body { font-family: Inter, system-ui, sans-serif; background: #0f172a; color: #e2e8f0; margin: 0; padding: 24px; }
        .container { max-width: 560px; margin: 0 auto; background: #1e293b; border-radius: 12px; padding: 32px; }
        h3 { color: #fff; margin-top: 24px; }
        a { color: #38bdf8; }
        .footer { margin-top: 32px; font-size: 13px; color: #94a3b8; text-align: center; }
      </style>
    </head>
    <body>
      <div class="container">
        <p style="font-size: 20px; font-weight: 700; color: #fff;">${site.name}</p>
        ${inner}
        <p><a href="https://${site.domain}/blog">Visitar o blog</a></p>
        <div class="footer">
          <p>${site.name} · <a href="https://${site.domain}/privacidade">Privacidade</a></p>
        </div>
      </div>
    </body>
    </html>
  `;

  const from =
    site.id === "prive"
      ? "Universo Privê <noreply@finopspro.com.br>"
      : "FinOps Pro <noreply@finopspro.com.br>";

  return { subject, html, from };
}

export function resolveSiteForEmail(siteId?: string): SiteConfig | null {
  if (!siteId?.trim()) return getSiteById("finops");
  return getSiteById(siteId.trim());
}
