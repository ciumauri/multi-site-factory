// Configuração centralizada de todos os sites
export interface SiteConfig {
  id: string;
  domain: string;
  name: string;
  theme: {
    primary: string;
    secondary: string;
    dark: string;
    surface: string;
  };
  contentFolder: string;
  title: string;
  leadMagnet: string;
  calculatorType: string;
  logo: {
    letter: string;
    icon?: string;
  };
  contact: {
    email: string;
    phone: string;
    address: string;
  };
  fonts: {
    primary: string;
    secondary?: string;
  };
  navigation: {
    [key: string]: string;
  };
  /** SEO técnico — ver docs/SEO.md */
  seo?: {
    /** Tag HTML do Search Console (opcional; DNS TXT não precisa) */
    googleSiteVerification?: string;
    /** Imagem OG padrão (1200×630 em /public), ex: /og/universoprive.png */
    defaultOgImage?: string;
  };
  /** Redator padrão do blog (Google AdSense / E-E-A-T) */
  author: {
    name: string;
    role: string;
    bio: string;
    image?: string;
    sameAs?: string[];
  };
  /** Dados para páginas legais (Google Ads, LGPD) */
  legal: {
    operatorName: string;
    businessDescription: string;
    lastUpdated: string;
    cnpj?: string;
    businessHours?: string;
  };
}

export const SITES_CONFIG: Record<string, SiteConfig> = {
  "finopspro.com.br": {
    id: "finops",
    domain: "finopspro.com.br",
    name: "FinOps Pro",
    theme: {
      primary: "#06B6D4",
      secondary: "#10B981", 
      dark: "#020617",
      surface: "#1E293B",
    },
    contentFolder: "finops",
    title: "FinOps Pro - Otimização de Cloud no Brasil",
    leadMagnet: "AWS Cost Audit Script",
    calculatorType: "aws",
    logo: {
      letter: "F",
    },
    contact: {
      email: "contato@finopspro.com",
      phone: "+55 (11) 99999-9999",
      address: "São Paulo, Brasil",
    },
    fonts: {
      primary: "Inter",
    },
    navigation: {
      home: "Início",
      blog: "Blog", 
      compare: "Comparar",
      calculator: "Calcular ROI",
    },
    seo: {
      defaultOgImage: "/og/finops.png",
    },
    author: {
      name: "Carlos Eduardo Nogueira",
      role: "Especialista em FinOps e otimização de custos cloud",
      bio: "Carlos atua há mais de uma década com infraestrutura AWS e FinOps no Brasil, ajudando equipes de engenharia a reduzir desperdício em nuvem com análises práticas, comparativos de instâncias e governança de custos.",
    },
    legal: {
      operatorName: "FinOps Pro",
      businessDescription:
        "consultoria e conteúdo educacional sobre FinOps, otimização de custos em nuvem (AWS e multi-cloud) e ferramentas de análise de ROI para equipes de tecnologia no Brasil",
      lastUpdated: "21 de maio de 2026",
      businessHours: "Segunda a sexta, das 9h às 18h (horário de Brasília)",
    },
  },
  "universoprive.com.br": {
    id: "prive",
    domain: "universoprive.com.br", 
    name: "Universo Privê",
    theme: {
      primary: "#D4AF37",
      secondary: "#F59E0B",
      dark: "#0A0A0A", 
      surface: "#1A1A1A",
    },
    contentFolder: "prive",
    title: "Universo Privê — O inventário invisível",
    leadMagnet: "Lista de seleção — oportunidades off-market e experiências fechadas",
    calculatorType: "luxury",
    logo: {
      letter: "U",
    },
    contact: {
      email: "vip@universoprive.com",
      phone: "+55 (11) 88888-8888", 
      address: "São Paulo, Brasil - Atendimento Exclusivo",
    },
    fonts: {
      primary: "Playfair Display",
    },
    navigation: {
      home: "Início",
      blog: "Blog",
      compare: "Os pilares",
      calculator: "Solicitar acesso",
    },
    seo: {
      defaultOgImage: "/og/universoprive.png",
    },
    author: {
      name: "Helena Valente",
      role: "Editora e curadora de lifestyle premium",
      bio: "Helena cura conteúdo sobre viagens de luxo, destinos exclusivos e experiências sob medida, com foco em discrição, qualidade editorial e acesso a oportunidades off-market.",
    },
    legal: {
      operatorName: "Universo Privê",
      businessDescription:
        "curadoria editorial e atendimento concierge digital de experiências premium, viagens de luxo, destinos exclusivos e estilo de vida sofisticado",
      lastUpdated: "21 de maio de 2026",
      businessHours: "Segunda a sexta, das 10h às 19h (horário de Brasília)",
    },
  },
  // Adicionar novos sites aqui...
  "techcorp.com.br": {
    id: "techcorp",
    domain: "techcorp.com.br",
    name: "TechCorp Solutions",
    theme: {
      primary: "#8B5CF6",
      secondary: "#A855F7",
      dark: "#1E1B4B",
      surface: "#312E81",
    },
    contentFolder: "techcorp",
    title: "TechCorp - Soluções Tecnológicas",
    leadMagnet: "Tech Assessment Kit",
    calculatorType: "tech",
    logo: {
      letter: "T",
    },
    contact: {
      email: "contato@techcorp.com",
      phone: "+55 (11) 77777-7777",
      address: "São Paulo, Brasil",
    },
    fonts: {
      primary: "Roboto Mono",
    },
    navigation: {
      home: "Início",
      blog: "Blog",
      compare: "Soluções",
      calculator: "Calculadora",
    },
    seo: {
      defaultOgImage: "/og/techcorp.png",
    },
    author: {
      name: "Equipe TechCorp",
      role: "Redação técnica",
      bio: "Conteúdo especializado em tecnologia, cloud e transformação digital para empresas.",
    },
    legal: {
      operatorName: "TechCorp Solutions",
      businessDescription:
        "soluções tecnológicas e conteúdo especializado para empresas",
      lastUpdated: "21 de maio de 2026",
      businessHours: "Segunda a sexta, das 9h às 18h (horário de Brasília)",
    },
  },
};

/** Host HTTP pode vir como www.dominio.com.br, DOMINIO.com.br:443, etc. */
function canonicalDomainKey(domain: string): string {
  let d = domain.trim().toLowerCase();
  const noPort = d.split(":")[0] ?? d;
  if (noPort.startsWith("www.")) {
    return noPort.slice(4);
  }
  return noPort;
}

// Helper functions
export function getSiteByDomain(domain: string): SiteConfig | null {
  if (!domain.trim()) return null;
  const key = canonicalDomainKey(domain);
  return SITES_CONFIG[key] || null;
}

export function getSiteById(id: string): SiteConfig | null {
  return Object.values(SITES_CONFIG).find(site => site.id === id) || null;
}

export function getAllSites(): SiteConfig[] {
  return Object.values(SITES_CONFIG);
}
