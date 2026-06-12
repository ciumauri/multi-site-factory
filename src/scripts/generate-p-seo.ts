/**
 * Gera posts MDX de SEO (uma instância = um artigo) a partir de aws-prices.json.
 * Saída: src/content/blog/finops/{tipo}-cost-analysis.mdx (noindex por padrão — use /comparar no ar)
 *
 * Uso:
 *   npx tsx src/scripts/generate-p-seo.ts           → gera até 5 tipos (us-east-1)
 *   npx tsx src/scripts/generate-p-seo.ts --all     → todos os tipos únicos na região
 *   npx tsx src/scripts/generate-p-seo.ts --limit=20 [--dry-run]
 */
import fs from 'fs/promises';
import path from 'path';

const BLOG_DIR = path.join(process.cwd(), 'src/content/blog/finops');
const REGION = 'us-east-1';

interface AwsPriceRow {
  instanceType: string;
  vCPU: number;
  memory: number;
  pricePerHour: number;
  region: string;
  category: string;
}

interface AwsPricesFile {
  instances: AwsPriceRow[];
}

function slugFromInstanceType(instanceType: string): string {
  return `${instanceType.replace(/\./g, '_')}-cost-analysis`;
}

function escapeYamlString(s: string): string {
  return JSON.stringify(s);
}

function pickInstancesForRegion(rows: AwsPriceRow[], region: string): AwsPriceRow[] {
  const byType = new Map<string, AwsPriceRow>();
  for (const row of rows) {
    if (row.region !== region) continue;
    if (!byType.has(row.instanceType)) byType.set(row.instanceType, row);
  }
  return [...byType.values()].sort((a, b) => a.instanceType.localeCompare(b.instanceType));
}

function createMdx(instance: AwsPriceRow, pubDate: string): string {
  const hourly = instance.pricePerHour.toFixed(4);
  const monthly247 = (instance.pricePerHour * 24 * 30).toFixed(2);
  const biz = (instance.pricePerHour * 8 * 22).toFixed(2);
  const spotEst = (instance.pricePerHour * 24 * 30 * 0.3).toFixed(2);
  const slug = instance.instanceType.replace(/\./g, '_');
  const base = instance.pricePerHour * 24 * 30;
  const usd = (n: number) => n.toFixed(2);

  const title = `Vale a pena usar ${instance.instanceType} em 2026? Análise de Custo e Performance`;
  const description = `Descubra se a instância ${instance.instanceType} da AWS com ${instance.vCPU} vCPUs e ${instance.memory}GB RAM é a melhor escolha para o seu orçamento de FinOps.`;

  return `---
title: ${escapeYamlString(title)}
description: ${escapeYamlString(description)}
pubDate: ${pubDate}
cloudProvider: "AWS"
noindex: true
tags: ["AWS Prices", "EC2", "Cost Optimization", "${instance.instanceType}"]
heroImage: "/images/aws-${slug}.png"
savingsPotential: " até 70%"
---

import MdEc2Calculator from '../../components/MdEc2Calculator.astro';

## Análise Técnica da Instância ${instance.instanceType}

Se você está buscando otimizar sua infraestrutura, a **${instance.instanceType}** é uma opção que custa aproximadamente **$${hourly} por hora** na região de ${REGION}.

### Especificações Principais

- **vCPUs:** ${instance.vCPU}
- **Memória RAM:** ${instance.memory} GB
- **Categoria:** ${instance.category}

### Comparativo rápido (FinOps)

- **Mensal (24/7):** aprox. $${monthly247}
- **Horário comercial (8h × 22 dias):** aprox. $${biz}
- **Estimativa Spot (~70% vs On-Demand):** ordem de $${spotEst}/mês (varia por AZ e capacidade)

> **Dica:** Reserved Instances, Savings Plans e Spot reduzem custo de formas diferentes; ajuste horas de uso na calculadora para aproximar seu cenário.

### Calculadora de custo EC2

Simule horas de uso e compare On-Demand com cenários típicos de desconto:

<MdEc2Calculator hourlyUsd={${instance.pricePerHour}} instanceType="${instance.instanceType}" />

### Comparando modelos de compra (ilustrativo)

Com base no **On-Demand 24/7** (720 h/mês) a **$${monthly247}/mês**, cenários educativos:

| Modelo | Custo mensal aprox. (USD) | Economia vs On-Demand |
|--------|--------------------------:|----------------------:|
| On-Demand 24/7 | $${usd(base)} | — |
| ~30% abaixo (ex.: RI 1a / SP) | $${usd(base * 0.7)} | ~$${usd(base * 0.3)} |
| ~40% abaixo (ex.: SP compute) | $${usd(base * 0.6)} | ~$${usd(base * 0.4)} |
| ~70% abaixo (ex.: Spot) | $${usd(base * 0.3)} | ~$${usd(base * 0.7)} |

*Spot varia por AZ. Confirme no Cost Explorer.*

### Próximos passos

1. Medir CPU, memória e disco em produção ou homologação
2. Comparar famílias próximas (mesma categoria) no [Comparar](/comparar)
3. Testar Spot ou Savings Plan onde fizer sentido

---

## Quer otimizar custos AWS?

<form class="mt-8 p-6 bg-brand-surface rounded-xl">
  <h3 class="text-xl font-bold mb-4">Script de Auditoria AWS</h3>
  <p class="text-gray-300 mb-4">Receba um script completo para identificar recursos não utilizados</p>
  <div class="flex gap-4">
    <input type="email" placeholder="seu@email.com" class="flex-1 bg-brand-dark border border-brand-primary/20 rounded px-4 py-2 text-brand-primary" />
    <button type="submit" class="finops-button-primary">Baixar Script</button>
  </div>
</form>
`;
}

const DEFAULT_LIMIT = 5;

function parseArgs(argv: string[]): {
  limit: number | null;
  dryRun: boolean;
  all: boolean;
} {
  let limit: number | null = DEFAULT_LIMIT;
  let dryRun = false;
  let all = false;
  for (const a of argv) {
    if (a === '--dry-run') dryRun = true;
    if (a === '--all') {
      all = true;
      limit = null;
    }
    const m = a.match(/^--limit=(\d+)$/);
    if (m) {
      limit = Math.max(1, parseInt(m[1], 10));
      all = false;
    }
  }
  return { limit, dryRun, all };
}

async function main() {
  const { limit, dryRun, all } = parseArgs(process.argv.slice(2));
  const mod = (await import('../data/aws-prices.json')) as { default: AwsPricesFile };
  const rows = mod.default.instances;
  let picks = pickInstancesForRegion(rows, REGION);
  if (limit != null) picks = picks.slice(0, limit);

  if (all) {
    console.log(`Modo --all: ${picks.length} tipo(s) em ${REGION}`);
  }

  if (picks.length === 0) {
    console.error(`Nenhuma instância em ${REGION} encontrada em aws-prices.json`);
    process.exitCode = 1;
    return;
  }

  const pubDate = new Date().toISOString().slice(0, 10);

  if (!dryRun) {
    await fs.mkdir(BLOG_DIR, { recursive: true });
  }

  for (const inst of picks) {
    const id = slugFromInstanceType(inst.instanceType);
    const filename = `${id}.mdx`;
    const filepath = path.join(BLOG_DIR, filename);
    const body = createMdx(inst, pubDate);

    if (dryRun) {
      console.log(`[dry-run] ${filename} (${inst.instanceType})`);
    } else {
      await fs.writeFile(filepath, body, 'utf8');
      console.log(`Escrito: ${filename}`);
    }
  }

  console.log(
    dryRun ? `Simulação: ${picks.length} arquivo(s).` : `Concluído: ${picks.length} post(s) em ${BLOG_DIR}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
