import { defineMiddleware } from "astro:middleware";

// Configuração Multi-Site - Fábrica
const SITES_CONFIG = {
  "finopspro.com.br": {
    id: "finops",
    name: "FinOps Pro",
    theme: {
      primary: "#06B6D4", // Cyan
      secondary: "#10B981", // Emerald
      dark: "#020617", // Slate 950
      surface: "#1E293B", // Slate 800
    },
    contentFolder: "finops",
    title: "FinOps Pro - Otimização de Cloud no Brasil",
    leadMagnet: "AWS Cost Audit Script",
    calculatorType: "aws",
  },
  "universoprive.com.br": {
    id: "prive",
    name: "Universo Privê",
    theme: {
      primary: "#D4AF37", // Gold
      secondary: "#F59E0B", // Amber
      dark: "#0A0A0A", // Neutral 950 (Preto puro)
      surface: "#1A1A1A", // Neutral 900
    },
    contentFolder: "prive",
    title: "Universo Privê - O Guia do Estilo de Vida Premium",
    leadMagnet: "Luxury Lifestyle Guide",
    calculatorType: "luxury",
  },
};

// Detectar qual site carregar baseado no domínio
function getSiteConfig(request: Request) {
  const url = new URL(request.url);
  const hostname = url.hostname;

  // Para desenvolvimento local, usa FinOps Pro
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return SITES_CONFIG["finopspro.com.br"];
  }

  // Para produção, detectar pelo domínio
  const siteConfig = SITES_CONFIG[hostname as keyof typeof SITES_CONFIG];

  // Se encontrar o domínio específico, usa ele
  if (siteConfig) {
    return siteConfig;
  }

  // Se não encontrar, retorna FinOps Pro como fallback
  return SITES_CONFIG["finopspro.com.br"];
}

export const onRequest = defineMiddleware(async (context, next) => {
  const siteConfig = getSiteConfig(context.request);
  context.locals.siteConfig = siteConfig;

  return next();
});
