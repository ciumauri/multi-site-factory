# 🏭 Blog Engine Factory - Multi-Tenant Architecture

## 🎯 The Game Plan
Se um blog dá dinheiro, 10 blogs (uma PBN - Private Blog Network de nicho) dominam o mercado. 
Esta é uma Máquina de Blogs (Blog Factory) baseada em Abstração.

## 🏗️ Arquitetura Multi-Tenant

### 1. Estratégia de Domínios (Vercel)
- Múltiplos domínios apontando para o mesmo projeto
- Código identifica qual site carregar pelo `Astro.url.hostname`

### 2. Banco de Dados Unificado (Supabase)
- Coluna `site_id` em todas as tabelas
- Tabela `sites`: Configurações de cada blog (Nome, Cores, Nicho, API Keys)
- Tabela `leads`: Com `site_id` para rastreamento

### 3. Conteúdo Dinâmico
```
/content
  /finops-engine/   # Posts de FinOps
  /devsec-pro/      # Posts de Segurança
  /ai-audit/        # Posts de IA
```

## 🚀 Blogs Planejados

| Blog | Nicho | Lead Magnet | P-SEO |
|------|-------|-------------|-------|
| **FinOps-Engine** | Redução de custos cloud | Script de auditoria | Preços de instâncias AWS |
| **SafeCode-Labs** | Segurança de código | Checklist de Pentest | Banco de vulnerabilidades |
| **Prompt-Profit** | IA para empresas | Prompt Library | Benchmarking de LLMs |

## 🛠️ Tasks de Implementação

- [x] Dynamic Theme System
- [x] Middleware de Detecção de Domínio
- [x] Content Collections por Pasta
- [x] Shared Components Genéricos
- [x] Programmatic SEO Generator
- [x] Lead Capture Multi-Tenant

## 💰 O Plano de Dominação

Com a máquina pronta, o trabalho vira clonar e adaptar:
1. Comprar domínio
2. Adicionar 5 linhas no SITES_CONFIG
3. Criar pasta com posts
4. Pronto! O sistema faz o resto

## 🤖 O Segredo do Programador Expert

Não gaste tempo escrevendo. Gaste tempo ajustando prompts que geram conteúdo e validando scripts que mineram dados.

**Nome da Fábrica:** DevAssets Labs

---

"Transforme o projeto em uma Multi-tenant Blog Engine."
