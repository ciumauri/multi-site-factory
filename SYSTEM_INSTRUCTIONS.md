# SYSTEM_INSTRUCTIONS.md

## PROJETO: FinOps Blog Engine

### PREMISSAS FUNDAMENTAIS
- **Zero Servidor Próprio**: Sem Docker, sem manutenção de infraestrutura
- **Zero Custo de Infra**: Aproveitar free tiers de Vercel, Netlify, Supabase
- **Performance First**: 100/100 no Lighthouse, Core Web Vitals perfeitos
- **SEO Técnico Impecável**: Cada página deve ser um ímã de cliques

### INFRAESTRUTURA SERVERLESS
- **Frontend**: Astro (SSG + SSR via Vercel Adapter)
- **Persistência**: Supabase (PostgreSQL + Auth + Edge Functions)
- **Scripts de Dados**: GitHub Actions (Execução efêmera, sem servidor)
- **Email**: Resend (API-based, sem SMTP)
- **Analytics**: Plausible ou Vercel Analytics (privacy-first)

### FLUXO DE MONETIZAÇÃO
1. **Atração**: SEO Programático de preços de instâncias cloud
2. **Retenção**: Lead Magnets técnicos (scripts de auditoria)
3. **Conversão**: API Routes salvam leads no Supabase
4. **Escalabilidade**: Afiliados enterprise e consultoria productized

### REGRAS TÉCNICAS

#### Performance
- Usar Astro Islands para interatividade (mínimo client:load)
- Zero JavaScript no cliente para conteúdo estático
- Imagens otimizadas com next/image ou astro:assets
- CSS crítico inline, restante lazy loaded

#### SEO
- Meta tags dinâmicas em cada página
- OpenGraph e Twitter Cards
- JSON-LD structured data para artigos
- Sitemap automático do Astro
- URLs amigáveis e semânticas

#### Design System
- **Dark Mode Primário**: Fundo #0B0E14
- **Cyan (#06B6D4)**: Destaques técnicos, CTAs
- **Emerald (#10B981)**: Economia, resultados positivos
- **Monoespaçado**: JetBrains Mono para código
- **Sans-serif**: Inter para texto corrido

#### Conteúdo
- Posts em MDX com schema validado (Zod)
- Campos obrigatórios: title, description, pubDate, cloudProvider
- Campos FinOps: savingsPotential, tags específicas
- Code highlighting com Shiki/Prism

### NÃO FAZER
- ❌ Não usar WordPress ou CMS tradicional
- ❌ Não configurar servidor próprio ou Docker
- ❌ Não usar JavaScript pesado no cliente
- ❌ Não criar páginas sem meta tags SEO
- ❌ Não usar cores fora do design system
- ❌ Não escrever posts sem dados técnicos concretos

### FAZER SEMPRE
- ✅ Validar performance no Lighthouse
- ✅ Testar SEO em mobile e desktop
- ✅ Usar TypeScript strict mode
- ✅ Criar componentes reutilizáveis
- ✅ Implementar tracking de conversão
- ✅ Otimizar para Core Web Vitals

### PROMPT MESTRE PARA O CURSOR/WINDSURF

"Atue como um Engenheiro Full Stack Sênior especializado em FinOps. Baseado no ROADMAP.md e SYSTEM_INSTRUCTIONS.md, implemente as tasks seguindo as premissas de zero infraestrutura própria. Foque em performance, SEO técnico e monetização via captura de leads. Cada componente deve seguir o Design System FinOps Dark Mode."
