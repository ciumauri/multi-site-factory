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
  // Para Vercel, usar x-forwarded-host primeiro
  const host =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";

  const url = new URL(request.url);
  const hostname = host || url.hostname;

  console.log("HOST DETECTADO:", hostname); // Debug para Vercel

  // Para desenvolvimento local, usa FinOps Pro
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return SITES_CONFIG["finopspro.com.br"];
  }

  // Para produção, detectar pelo domínio
  const siteConfig = SITES_CONFIG[hostname as keyof typeof SITES_CONFIG];

  // Se encontrar o domínio específico, usa ele
  if (siteConfig) {
    console.log("SITE ENCONTRADO:", siteConfig.name); // Debug
    return siteConfig;
  }

  // Se não encontrar, retorna FinOps Pro como fallback
  console.log("FALLBACK - Usando FinOps Pro"); // Debug
  return SITES_CONFIG["finopspro.com.br"];
}

export const onRequest = defineMiddleware(async (context, next) => {
  const siteConfig = getSiteConfig(context.request);

  console.log(
    "MIDDLEWARE - Host detectado:",
    context.request.headers.get("x-forwarded-host") ||
      context.request.headers.get("host"),
  );
  console.log("MIDDLEWARE - Site config:", siteConfig);

  if (!siteConfig) {
    console.log("MIDDLEWARE - ERRO: siteConfig é undefined!");
    return new Response("Site configuration not found", { status: 500 });
  }

  context.locals.siteConfig = siteConfig;

  return next();
});
