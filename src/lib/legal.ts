import type { SiteConfig } from "../sites/config";

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  list?: string[];
}

export interface LegalContext {
  siteName: string;
  domain: string;
  origin: string;
  operatorName: string;
  businessDescription: string;
  lastUpdated: string;
  cnpj?: string;
  businessHours: string;
  email: string;
  phone?: string;
  address: string;
  linkedin?: string;
  github?: string;
}

export function formatLegalContactChannels(ctx: LegalContext): string {
  const parts = [`E-mail: ${ctx.email}`];
  if (ctx.phone) parts.push(`Telefone: ${ctx.phone}`);
  if (ctx.linkedin) parts.push(`LinkedIn: ${ctx.linkedin}`);
  if (ctx.github) parts.push(`GitHub: ${ctx.github}`);
  parts.push(`Endereço: ${ctx.address}`);
  return parts.join(" · ");
}

export function buildLegalContext(site: SiteConfig): LegalContext {
  return {
    siteName: site.name,
    domain: site.domain,
    origin: `https://${site.domain}`,
    operatorName: site.legal.operatorName,
    businessDescription: site.legal.businessDescription,
    lastUpdated: site.legal.lastUpdated,
    cnpj: site.legal.cnpj,
    businessHours:
      site.legal.businessHours ?? "Segunda a sexta, em horário comercial",
    email: site.contact.email,
    phone: site.contact.phone,
    address: site.contact.address,
    linkedin: site.contact.linkedin,
    github: site.contact.github,
  };
}

export function getPrivacySections(ctx: LegalContext): LegalSection[] {
  const cnpjLine = ctx.cnpj
    ? `CNPJ: ${ctx.cnpj}.`
    : "Dados cadastrais completos disponíveis mediante solicitação por e-mail.";

  return [
    {
      id: "controlador",
      title: "1. Quem somos (controlador dos dados)",
      paragraphs: [
        `Esta Política de Privacidade descreve como ${ctx.operatorName} ("nós", "nosso") trata dados pessoais no site ${ctx.origin} (${ctx.siteName}).`,
        `Somos responsáveis pelo tratamento dos dados coletados por meio deste site. ${cnpjLine}`,
        `Endereço de correspondência: ${ctx.address}. Contato para privacidade: ${formatLegalContactChannels(ctx)}.`,
      ],
    },
    {
      id: "dados-coletados",
      title: "2. Quais dados coletamos",
      paragraphs: [
        "Podemos coletar e tratar as categorias de dados abaixo, conforme sua interação com o site:",
      ],
      list: [
        "Dados de identificação e contato: nome, e-mail, telefone e mensagem enviados em formulários de contato, newsletter ou solicitação de materiais.",
        "Dados de navegação: endereço IP, tipo de navegador, páginas visitadas, tempo de permanência, origem do acesso (referrer) e identificadores de dispositivo.",
        "Dados de cookies e tecnologias similares: preferências, sessão, métricas de desempenho e publicidade (ver Política de Cookies).",
        "Dados de campanhas: parâmetros de URL de anúncios (UTM), conversões e eventos associados a ferramentas de marketing, incluindo Google Ads e Google Analytics, quando ativos.",
      ],
    },
    {
      id: "finalidades",
      title: "3. Finalidades e bases legais (LGPD)",
      paragraphs: [
        "Tratamos dados pessoais para as finalidades abaixo, com fundamento nas bases legais da Lei nº 13.709/2018 (LGPD):",
      ],
      list: [
        "Operar o site, responder solicitações e prestar atendimento — execução de contrato ou procedimentos preliminares e legítimo interesse.",
        "Enviar comunicações solicitadas (newsletter, materiais, retorno de contato) — consentimento ou legítimo interesse, conforme o caso.",
        "Medir audiência, melhorar conteúdo e experiência — legítimo interesse; cookies não essenciais mediante consentimento quando aplicável.",
        "Exibir e medir anúncios (Google Ads, remarketing) — consentimento para cookies de marketing, quando exigido.",
        "Cumprir obrigações legais, regulatórias e exercer direitos em processos — cumprimento de obrigação legal ou legítimo interesse.",
        "Prevenir fraudes, abusos e incidentes de segurança — legítimo interesse.",
      ],
    },
    {
      id: "compartilhamento",
      title: "4. Compartilhamento com terceiros",
      paragraphs: [
        "Podemos compartilhar dados com prestadores que nos auxiliam na operação do site, sempre mediante contratos e medidas de segurança adequadas, tais como:",
      ],
      list: [
        "Hospedagem e infraestrutura (ex.: Vercel).",
        "E-mail transacional e CRM (ex.: Resend ou equivalente), quando utilizados.",
        "Google (Analytics, Ads, Tag Manager, reCAPTCHA), para métricas, conversões e proteção contra spam.",
        "Autoridades públicas, quando houver obrigação legal ou ordem válida.",
      ],
    },
    {
      id: "transferencia",
      title: "5. Transferência internacional",
      paragraphs: [
        "Alguns fornecedores (como Google) podem processar dados em servidores fora do Brasil. Nesses casos, adotamos salvaguardas previstas na LGPD, incluindo cláusulas contratuais padrão e políticas dos próprios fornecedores.",
      ],
    },
    {
      id: "retencao",
      title: "6. Prazo de retenção",
      paragraphs: [
        "Mantemos os dados pelo tempo necessário para cumprir as finalidades descritas nesta política, respeitando prazos legais e prescricionais.",
        "Dados de formulários e atendimento: em geral, até 5 anos após o último contato, salvo obrigação legal distinta.",
        "Logs e métricas agregadas: conforme política dos provedores (em geral, de 14 meses a 26 meses para analytics).",
        "Dados de marketing com consentimento: até revogação do consentimento ou término da campanha, o que ocorrer primeiro.",
      ],
    },
    {
      id: "direitos",
      title: "7. Seus direitos",
      paragraphs: [
        "Você pode solicitar, nos termos da LGPD: confirmação de tratamento, acesso, correção, anonimização, bloqueio, eliminação, portabilidade, informação sobre compartilhamentos, revogação de consentimento e revisão de decisões automatizadas, quando aplicável.",
        `Envie pedidos para ${ctx.email} com o assunto "Privacidade — ${ctx.siteName}". Responderemos em prazo razoável, conforme a legislação.`,
        "Você também pode apresentar reclamação à Autoridade Nacional de Proteção de Dados (ANPD).",
      ],
    },
    {
      id: "seguranca",
      title: "8. Segurança",
      paragraphs: [
        "Adotamos medidas técnicas e organizacionais proporcionais ao risco, como HTTPS, controle de acesso, monitoramento e boas práticas de desenvolvimento. Nenhum sistema é 100% seguro; em caso de incidente relevante, comunicaremos conforme a lei.",
      ],
    },
    {
      id: "criancas",
      title: "9. Crianças e adolescentes",
      paragraphs: [
        "O site não é direcionado a menores de 18 anos. Não coletamos intencionalmente dados de crianças. Se tomarmos conhecimento de coleta indevida, eliminaremos os dados.",
      ],
    },
    {
      id: "alteracoes",
      title: "10. Alterações desta política",
      paragraphs: [
        `Podemos atualizar esta política periodicamente. A data da última revisão consta no topo da página. Alterações relevantes serão destacadas no site quando apropriado.`,
        `Última atualização: ${ctx.lastUpdated}.`,
      ],
    },
  ];
}

export function getTermsSections(ctx: LegalContext): LegalSection[] {
  return [
    {
      id: "aceitacao",
      title: "1. Aceitação dos termos",
      paragraphs: [
        `Ao acessar ${ctx.origin}, você concorda com estes Termos de Uso e com a nossa Política de Privacidade e Política de Cookies. Se não concordar, não utilize o site.`,
        `${ctx.operatorName} opera ${ctx.siteName}, dedicado a ${ctx.businessDescription}.`,
      ],
    },
    {
      id: "uso",
      title: "2. Uso permitido do site",
      paragraphs: ["Você concorda em utilizar o site apenas para fins lícitos e de boa-fé."],
      list: [
        "Não publicar, transmitir ou distribuir conteúdo ilegal, ofensivo, discriminatório ou que viole direitos de terceiros.",
        "Não tentar acessar áreas restritas, interferir no funcionamento do site ou realizar engenharia reversa sem autorização.",
        "Não utilizar robôs, scrapers ou automação abusiva que comprometa a estabilidade do serviço.",
        "Não se passar por outra pessoa ou empresa nem fornecer informações falsas em formulários.",
      ],
    },
    {
      id: "conteudo",
      title: "3. Conteúdo e propriedade intelectual",
      paragraphs: [
        "Textos, marcas, layout, imagens e demais materiais do site são protegidos por direitos autorais e leis de propriedade intelectual, pertencentes a nós ou licenciados.",
        "É permitido compartilhar links para páginas públicas. Reprodução, distribuição comercial ou modificação do conteúdo exige autorização prévia por escrito.",
        "Conteúdo do blog tem caráter informativo e não substitui consultoria profissional individualizada (técnica, financeira, jurídica ou de viagens, conforme o caso).",
      ],
    },
    {
      id: "servicos",
      title: "4. Formulários, materiais e serviços",
      paragraphs: [
        "Formulários de contato, newsletter e solicitação de acesso ou materiais não constituem contrato automático. Avaliamos cada demanda conforme disponibilidade e critérios internos.",
        "Ofertas, preços e experiências mencionadas em conteúdo editorial podem mudar sem aviso prévio. Confirme condições diretamente com nossa equipe antes de qualquer compromisso.",
      ],
    },
    {
      id: "links",
      title: "5. Links de terceiros",
      paragraphs: [
        "O site pode conter links para sites externos. Não controlamos nem nos responsabilizamos por conteúdo, políticas ou práticas de terceiros. O acesso é por sua conta e risco.",
      ],
    },
    {
      id: "limitacao",
      title: "6. Limitação de responsabilidade",
      paragraphs: [
        "O site é fornecido \"no estado em que se encontra\". Empregamos esforços razoáveis para manter informações atualizadas, mas não garantimos ausência de erros, interrupções ou adequação a um propósito específico.",
        "Na extensão permitida pela lei brasileira, não nos responsabilizamos por danos indiretos, lucros cessantes ou perdas decorrentes do uso ou impossibilidade de uso do site, salvo dolo ou culpa grave.",
      ],
    },
    {
      id: "indenizacao",
      title: "7. Indenização",
      paragraphs: [
        "Você concorda em indenizar e isentar o operador de reclamações decorrentes do uso indevido do site ou violação destes termos, na medida permitida pela lei.",
      ],
    },
    {
      id: "lei",
      title: "8. Lei aplicável e foro",
      paragraphs: [
        "Estes termos são regidos pelas leis da República Federativa do Brasil.",
        "Fica eleito o foro da comarca de São Paulo/SP, com renúncia a qualquer outro, salvo disposição legal imperativa em favor do consumidor.",
      ],
    },
    {
      id: "contato-termos",
      title: "9. Contato",
      paragraphs: [
        `Dúvidas sobre estes termos: ${formatLegalContactChannels(ctx)}.`,
        `Última atualização: ${ctx.lastUpdated}.`,
      ],
    },
  ];
}

export function getCookieSections(ctx: LegalContext): LegalSection[] {
  return [
    {
      id: "o-que-sao",
      title: "1. O que são cookies",
      paragraphs: [
        "Cookies são pequenos arquivos armazenados no seu navegador quando você visita um site. Tecnologias similares incluem pixels, tags e armazenamento local.",
        "Utilizamos cookies para o site funcionar corretamente, entender o uso do conteúdo e, quando autorizado, medir campanhas de publicidade.",
      ],
    },
    {
      id: "tipos",
      title: "2. Tipos de cookies que utilizamos",
      list: [
        "Estritamente necessários: sessão, segurança, preferências essenciais. Não exigem consentimento.",
        "Desempenho e analytics: métricas de visitas, páginas mais lidas e origem do tráfego (ex.: Google Analytics).",
        "Publicidade e medição: conversões e remarketing de campanhas (ex.: Google Ads, Google Tag Manager).",
        "Funcionais: lembrar preferências de idioma ou interface, quando disponíveis.",
      ],
      paragraphs: [],
    },
    {
      id: "terceiros",
      title: "3. Cookies de terceiros",
      paragraphs: [
        "Parceiros como Google podem definir cookies quando você interage com nosso site ou com anúncios. As práticas desses fornecedores estão descritas em suas próprias políticas:",
      ],
      list: [
        "Google Analytics — https://policies.google.com/privacy",
        "Google Ads — https://policies.google.com/technologies/ads",
      ],
    },
    {
      id: "gerenciar",
      title: "4. Como gerenciar ou desativar",
      paragraphs: [
        "Você pode bloquear ou apagar cookies nas configurações do navegador (Chrome, Firefox, Safari, Edge, etc.).",
        "Desativar cookies necessários pode afetar o funcionamento do site.",
        "Para optar por não receber anúncios personalizados do Google: https://adssettings.google.com",
        "Para extensão de opt-out do Google Analytics: https://tools.google.com/dlpage/gaoptout",
      ],
    },
    {
      id: "consentimento",
      title: "5. Consentimento",
      paragraphs: [
        "Quando exigido pela legislação, solicitaremos seu consentimento antes de ativar cookies não essenciais (analytics e marketing). Você pode alterar a escolha a qualquer momento limpando cookies ou entrando em contato.",
        `Dúvidas: ${ctx.email}. Consulte também nossa Política de Privacidade em ${ctx.origin}/privacidade.`,
        `Última atualização: ${ctx.lastUpdated}.`,
      ],
    },
  ];
}

export function getAboutSections(ctx: LegalContext): LegalSection[] {
  const isPrive = ctx.siteName.includes("Privê");

  const mission = isPrive
    ? [
        `${ctx.siteName} é um guia editorial e canal de atendimento para quem busca experiências premium, viagens sofisticadas e acesso a oportunidades off-market.`,
        "Publicamos artigos curados sobre destinos, lifestyle e serviços exclusivos. A solicitação de acesso ou lista VIP é avaliada individualmente pela nossa equipe.",
      ]
    : [
        `${ctx.siteName} é uma plataforma de conteúdo e ferramentas para equipes de tecnologia que desejam reduzir custos em nuvem com abordagem FinOps.`,
        "Oferecemos blog técnico, comparativos de instâncias AWS, calculadoras de ROI e materiais educativos para tomada de decisão informada.",
      ];

  return [
    {
      id: "missao",
      title: "Nossa missão",
      paragraphs: mission,
    },
    {
      id: "o-que-fazemos",
      title: "O que fazemos",
      paragraphs: [`Atuamos com foco em ${ctx.businessDescription}.`],
      list: isPrive
        ? [
            "Conteúdo editorial sobre luxo, destinos e experiências.",
            "Curadoria de oportunidades e atendimento sob demanda.",
            "Comunicação transparente sobre privacidade e termos de uso.",
          ]
        : [
            "Artigos e análises de custo de infraestrutura cloud.",
            "Ferramentas de comparação e calculadora de economia.",
            "Captação de leads para materiais educativos (ex.: auditoria de custos).",
          ],
    },
    {
      id: "compromisso",
      title: "Compromisso com transparência",
      paragraphs: [
        "Mantemos páginas claras de Política de Privacidade, Termos de Uso, Cookies, Política de Comentários e Contato, em conformidade com a LGPD e boas práticas de publicidade digital.",
        "Não vendemos dados pessoais. Utilizamos informações apenas para operar o site, atender você e melhorar nossos serviços, conforme descrito nas políticas legais.",
      ],
    },
    {
      id: "operador",
      title: "Operador do site",
      paragraphs: [
        `Responsável: ${ctx.operatorName}.`,
        ctx.cnpj ? `CNPJ: ${ctx.cnpj}.` : "",
        `Site: ${ctx.origin}`,
        `Endereço: ${ctx.address}`,
        formatLegalContactChannels(ctx),
        `Horário de atendimento: ${ctx.businessHours}.`,
      ].filter(Boolean),
    },
  ];
}

export function getCommentPolicySections(ctx: LegalContext): LegalSection[] {
  return [
    {
      id: "escopo",
      title: "1. Escopo",
      paragraphs: [
        `Esta Política de Comentários aplica-se a áreas de interação pública no ${ctx.siteName}, quando disponibilizadas (comentários em posts, formulários públicos ou redes vinculadas).`,
        "Reservamo-nos o direito de moderar, ocultar ou remover conteúdo que viole estas regras.",
      ],
    },
    {
      id: "regras",
      title: "2. Regras de conduta",
      list: [
        "Seja respeitoso. Não serão tolerados discurso de ódio, assédio, ameaças ou discriminação.",
        "Não publique spam, links maliciosos, propaganda não autorizada ou conteúdo repetitivo.",
        "Não divulgue dados pessoais sensíveis (suas ou de terceiros).",
        "Não infrinja direitos autorais ou marcas de terceiros.",
        "Comentários devem ser relevantes ao tema do artigo ou da página.",
      ],
      paragraphs: [],
    },
    {
      id: "moderacao",
      title: "3. Moderação",
      paragraphs: [
        "Comentários podem ser revisados manualmente ou por filtros automáticos antes ou depois da publicação.",
        "Podemos remover conteúdo ou bloquear usuários reincidentes sem aviso prévio em casos graves.",
        "A opinião expressa em comentários é de responsabilidade do autor, não do operador do site.",
      ],
    },
    {
      id: "denuncias",
      title: "4. Denúncias",
      paragraphs: [
        `Para reportar abuso, envie e-mail para ${ctx.email} com o assunto "Comentário — denúncia", incluindo link da página e print, se possível.`,
        `Última atualização: ${ctx.lastUpdated}.`,
      ],
    },
  ];
}

/** Links legais exibidos no rodapé (Google Ads / transparência) */
export const LEGAL_FOOTER_LINKS = [
  { href: "/privacidade", label: "Privacidade" },
  { href: "/termos", label: "Termos" },
  { href: "/cookies", label: "Cookies" },
  { href: "/quem-somos", label: "Quem Somos" },
  { href: "/politica-comentarios", label: "Comentários" },
  { href: "/contato", label: "Contato" },
] as const;

export const LEGAL_PAGE_PATHS = LEGAL_FOOTER_LINKS.map((l) => l.href);
