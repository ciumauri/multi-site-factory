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
    title: "Universo Privê - O Guia do Estilo de Vida Premium",
    leadMagnet: "Luxury Lifestyle Guide",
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
      compare: "Destinos", 
      calculator: "Experiências",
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
  },
};

// Helper functions
export function getSiteByDomain(domain: string): SiteConfig | null {
  return SITES_CONFIG[domain] || null;
}

export function getSiteById(id: string): SiteConfig | null {
  return Object.values(SITES_CONFIG).find(site => site.id === id) || null;
}

export function getAllSites(): SiteConfig[] {
  return Object.values(SITES_CONFIG);
}
