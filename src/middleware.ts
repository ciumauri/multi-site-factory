import { defineMiddleware } from "astro:middleware";

// Configuração rápida dos seus blogs (A "Fábrica")
const SITES_CONFIG: Record<string, any> = {
  "finops-engine.com": {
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
  },
  "devsec-pro.io": {
    id: "devsec",
    name: "SafeCode Labs",
    theme: {
      primary: "#E11D48",
      secondary: "#4F46E5",
      dark: "#0F0F0F",
      surface: "#1A1A1A",
    },
    contentFolder: "devsec",
    leadMagnet: "Security Audit Checklist",
    calculatorType: "security",
  },
  "prompt-profit.ai": {
    id: "ai",
    name: "Prompt Profit",
    theme: {
      primary: "#8B5CF6",
      secondary: "#EC4899",
      dark: "#0A0A0A",
      surface: "#18181B",
    },
    contentFolder: "ai",
    leadMagnet: "Prompt Engineering Library",
    calculatorType: "ai",
  },
  localhost: {
    // Para testes locais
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
  },
};

export const onRequest = defineMiddleware(async (context, next) => {
  const hostname = context.url.hostname;
  const site = SITES_CONFIG[hostname] || SITES_CONFIG["localhost"];

  // Injetamos o config do site no locals para usar em qualquer página/componente
  context.locals.siteConfig = site;

  return next();
});
