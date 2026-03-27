import { defineMiddleware } from "astro:middleware";

// Configuração do blog FinOps (foco em 1 blog apenas)
const SITE_CONFIG = {
  id: "finops",
  name: "FinOps Engine",
  theme: {
    primary: "#06B6D4",
    secondary: "#10B981",
    dark: "#0B0E14",
    surface: "#161B22",
  },
  contentFolder: "finops",
  leadMagnet: "AWS Cost Audit Script",
  calculatorType: "aws",
};

// Exemplo de configuração para site DevSec
const DEVSEC_CONFIG = {
  id: "devsec",
  name: "DevSec Engine",
  theme: {
    primary: "#DC2626",
    secondary: "#7C3AED",
    dark: "#030712",
    surface: "#1E293B",
  },
  contentFolder: "devsec",
  leadMagnet: "Security Audit Checklist",
  calculatorType: "security",
};

// Detectar qual site carregar baseado no domínio
function getSiteConfig(request: Request) {
  const url = new URL(request.url);
  const hostname = url.hostname;

  // Para desenvolvimento local, usa FinOps
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return SITE_CONFIG;
  }

  // Para produção, detectar pelo domínio
  if (hostname.includes("finops")) {
    return SITE_CONFIG;
  }

  if (hostname.includes("devsec")) {
    return DEVSEC_CONFIG;
  }

  // Default para FinOps
  return SITE_CONFIG;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const siteConfig = getSiteConfig(context.request);
  context.locals.siteConfig = siteConfig;

  return next();
});
