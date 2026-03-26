import { Resend } from "resend";

const resendApiKey = import.meta.env.RESEND_API_KEY || "re_placeholder_key";
const resend = new Resend(resendApiKey);

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail({ to, subject, html }: EmailOptions) {
  // Se não tiver API key, apenas simula o envio
  if (!import.meta.env.RESEND_API_KEY) {
    console.log("📧 Email simulado:", { to, subject });
    return { success: true, data: { id: "simulated" } };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: "FinOps Pro <noreply@finopspro.com>",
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

// Template para o email de boas-vindas com o lead magnet
export function generateWelcomeEmail(interestArea: string) {
  const subject = "Seu Script de Auditoria FinOps Está Pronto!";

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>FinOps Pro - Script de Auditoria</title>
      <style>
        body { font-family: 'Inter', sans-serif; background-color: #0B0E14; color: #E5E7EB; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background-color: #161B22; border-radius: 12px; padding: 40px; }
        .header { text-align: center; margin-bottom: 30px; }
        .logo { font-size: 24px; font-weight: bold; color: #06B6D4; margin-bottom: 10px; }
        .title { font-size: 28px; font-weight: bold; color: white; margin-bottom: 20px; }
        .content { line-height: 1.6; margin-bottom: 30px; }
        .button { display: inline-block; background-color: #06B6D4; color: #0B0E14; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
        .code-block { background-color: #0B0E14; border: 1px solid #374151; border-radius: 6px; padding: 20px; margin: 20px 0; font-family: 'JetBrains Mono', monospace; font-size: 14px; }
        .footer { text-align: center; color: #9CA3AF; font-size: 14px; margin-top: 30px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">FinOps Pro</div>
          <div class="title">Seu Script de Auditoria ${interestArea}</div>
        </div>
        
        <div class="content">
          <p>Olá!</p>
          <p>Obrigado por baixar nosso script de auditoria FinOps. Este material foi desenvolvido para ajudar você a identificar oportunidades de economia na sua infraestrutura de nuvem.</p>
          
          <h3>O que você recebe:</h3>
          <ul>
            <li>✅ Script completo de auditoria</li>
            <li>✅ Guia de implementação passo a passo</li>
            <li>✅ Checklist de melhores práticas</li>
            <li>✅ Acesso a conteúdos exclusivos</li>
          </ul>
          
          <p>Use o script abaixo para começar:</p>
          
          <div class="code-block">
#!/bin/bash<br>
# AWS Cost Audit Script<br>
# Identifica recursos não utilizados e oportunidades de economia<br><br>
aws ec2 describe-instances --query 'Reservations[?Instances[0].State.Name!=&quot;running&quot;]' --output table<br>
aws rds describe-db-instances --query 'DBInstances[?DBInstanceStatus!=&quot;available&quot;]' --output table<br>
aws s3api list-buckets --query 'Buckets[*].Name'<br><br>
echo "Audit completo! Verifique os recursos acima."
          </div>
          
          <p><a href="#" class="button">Baixar Script Completo</a></p>
          
          <h3>Próximos passos:</h3>
          <ol>
            <li>Execute o script em seu ambiente AWS</li>
            <li>Analise os recursos identificados</li>
            <li>Implemente as otimizações recomendadas</li>
            <li>Monitore os resultados por 30 dias</li>
          </ol>
          
          <p>Em breve enviaremos mais dicas exclusivas de FinOps para maximizar sua economia!</p>
        </div>
        
        <div class="footer">
          <p>FinOps Pro - Otimização Inteligente de Custos de Nuvem</p>
          <p>Se não quiser mais receber nossos emails, pode cancelar a qualquer momento.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return { subject, html };
}
