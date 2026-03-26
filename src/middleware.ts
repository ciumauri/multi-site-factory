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

export const onRequest = defineMiddleware(async (context, next) => {
  // Sempre usa o config do FinOps para desenvolvimento local
  context.locals.siteConfig = SITE_CONFIG;

  return next();
});
