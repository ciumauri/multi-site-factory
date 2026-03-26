# 🚀 FinOps Strategy & Engineering Roadmap

Objetivo: Construir um portal de autoridade técnica em FinOps (Otimização de Custos de Nuvem) com captura de leads e Programmatic SEO.

## 🎨 Design System (FinOps Dark Mode)

- **Primary**: #06B6D4 (Cyan - Tecnologia)
- **Secondary**: #10B981 (Emerald - Dinheiro/Economia)
- **Background**: #0B0E14 (Rich Black)
- **Surface**: #161B22 (Card Background)
- **Text**: #E5E7EB (High Contrast Gray)

## 🛠 Tech Stack

- **Framework**: Astro (SSG/SSR)
- **Styling**: Tailwind CSS
- **Database/Auth**: Supabase (PostgreSQL)
- **Email**: Resend (via API)
- **Icons**: Lucide React
- **Charts**: Recharts ou Tremor.so (essencial para dados de custo)

## 📋 Backlog de Tasks (Prontas para o Cursor/Windsurf)

### Phase 1: Foundation & SEO Setup

- [ ] Task 1.1: Inicializar projeto Astro com Template Minimal (TypeScript).
- [ ] Task 1.2: Configurar tailwind.config.mjs com a paleta de cores FinOps.
- [ ] Task 1.3: Criar Layout Base com SEO dinâmico (Meta tags, OpenGraph, JSON-LD).
- [ ] Task 1.4: Configurar Content Collections para o Blog (Markdown/MDX).

### Phase 2: The Lead Magnet (The "Hook")

- [ ] Task 2.1: Criar componente Calculator.tsx (React) que estima economia de instâncias On-Demand vs Spot.
- [ ] Task 2.2: Setup da tabela leads no Supabase (fields: email, interest_area, created_at).
- [ ] Task 2.3: Criar API Route no Astro (/api/subscribe) para salvar e-mail e disparar o "Lead Magnet" (Script de Auditoria Bash/Python) via Resend.

### Phase 3: Programmatic SEO (P-SEO Engine)

- [ ] Task 3.1: Criar script fetch-aws-prices.ts na pasta /scripts que consome a API da AWS (us-east-1).
- [ ] Task 3.2: Gerar rotas dinâmicas [instance].astro para comparar centenas de tipos de instâncias EC2.
- [ ] Task 3.3: Implementar tabelas comparativas de "Price per vCPU" e "Price per RAM".

### Phase 4: Monetização & Conversão

- [ ] Task 4.1: Adicionar blocos de "Call to Action" (CTA) automáticos no meio dos posts de blog.
- [ ] Task 4.2: Implementar Analytics leve (Plausible ou Vercel Analytics) para rastrear cliques em links de afiliados.

## 📂 Estrutura de Pastas Sugerida

```
/
├── src/
│   ├── components/       # UI (Buttons, Navbar, Charts)
│   ├── content/          # Posts .mdx de FinOps
│   │   └── blog/
│   ├── layouts/          # BaseLayout.astro
│   ├── lib/              # supabaseClient.ts, resend.ts
│   ├── pages/            # Index, Blog, [instance].astro
│   └── scripts/          # scripts de mineração de dados (P-SEO)
├── public/               # PDFs, Scripts para download, imagens
├── ROADMAP.md            # Este arquivo
└── tailwind.config.mjs
```

## 💡 Prompt Mestre para o Cursor (Copie e use no Chat do IDE)

"Atue como um Engenheiro Full Stack Sênior. Baseado no meu ROADMAP.md, vamos começar a Phase 1. Inicialize o projeto Astro com Tailwind, configure a paleta de cores no config e crie um Layout Base que use as cores do Design System. Foque em performance e SEO técnico impecável."

## 🏗️ Arquitetura Serverless (Zero Cloud Bill)

- **Hospedagem**: Vercel ou Netlify (Grátis - Edge Functions)
- **Backend/DB**: Supabase (BaaS - Postgres + Auth + Edge Functions)
- **Build Engine**: Astro (SSG - não precisa de Node.js 24/7)
- **Automação**: GitHub Actions (scripts de mineração de preços)

## 🚀 Fluxo de Caixa (Monetização)

1. Usuário chega via SEO (P-SEO de preços de instâncias)
2. Usuário converte via "Lead Magnet" (Script gratuito em Python/Bash)
3. API Route do Astro salva no Supabase e envia e-mail via Resend
4. Dashboard de Afiliados rastreia cliques via Supabase

## 📝 System Instructions (Para o Cursor/Windsurf)

**PROJETO**: FinOps Blog Engine
**PREMISSA**: Zero Servidor Próprio / Zero Docker
**INFRA**: 
- Frontend: Astro (SSG + SSR via Vercel Adapter)
- Persistência: Supabase (PostgreSQL)
- Scripts de Dados: GitHub Actions (Execução efêmera)
