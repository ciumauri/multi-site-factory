// Script gerador de Programmatic SEO - Mass Content Generation
// Gera automaticamente 50+ páginas otimizadas para SEO

import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

// Tipos para os dados
interface InstanceData {
  instanceType: string;
  vCPU: number;
  memory: number;
  pricePerHour: number;
  category: string;
  valueScore: number;
}

interface WorkloadType {
  name: string;
  requirements: string;
  microservicesCount: number;
  dbConnections: number;
  batchMemory: number;
  memoryRequirement: string;
  budgetRange: string;
  recommendation: string;
  optimization: string;
}

// Workloads para variação de conteúdo
const WORKLOADS: WorkloadType[] = [
  {
    name: "Microserviços",
    requirements: "alta disponibilidade e baixa latência",
    microservicesCount: 20,
    dbConnections: 100,
    batchMemory: 4,
    memoryRequirement: "memória consistente",
    budgetRange: "$200-500/mês",
    recommendation: "aplicações críticas",
    optimization: "Reserved Instances"
  },
  {
    name: "Bancos de Dados",
    requirements: "alta performance de I/O",
    microservicesCount: 5,
    dbConnections: 500,
    batchMemory: 8,
    memoryRequirement: "memória de alta performance",
    budgetRange: "$500-2000/mês",
    recommendation: "databases primários",
    optimization: "Savings Plans"
  },
  {
    name: "Ambientes de Dev",
    requirements: "flexibilidade e custo baixo",
    microservicesCount: 10,
    dbConnections: 50,
    batchMemory: 2,
    memoryRequirement: "memória balanceada",
    budgetRange: "$100-300/mês",
    recommendation: "desenvolvimento e testes",
    optimization: "Spot Instances"
  }
];

// Função para gerar conteúdo dinâmico
function generateInstanceContent(instance: InstanceData, workload: WorkloadType): string {
  const monthlyCost = (instance.pricePerHour * 24 * 30).toFixed(2);
  const businessHoursCost = (instance.pricePerHour * 8 * 22).toFixed(2);
  const intermittentCost = (instance.pricePerHour * 4 * 22).toFixed(2);
  
  const reservedSavings = (parseFloat(monthlyCost) * 0.3).toFixed(2);
  const spotCost = (parseFloat(monthlyCost) * 0.3).toFixed(2);
  const savingsPlanCost = (parseFloat(monthlyCost) * 0.4).toFixed(2);

  return `---
title: "Vale a pena usar ${instance.instanceType} em 2026? Análise de Custo e Performance"
description: "Descubra se a instância ${instance.instanceType} da AWS com ${instance.vCPU} vCPUs e ${instance.memory}GB RAM é a melhor escolha para o seu orçamento de FinOps."
pubDate: 2026-03-26
cloudProvider: "AWS"
tags: ["AWS Prices", "EC2", "Cost Optimization", "${instance.instanceType}"]
heroImage: "/images/aws-${instance.instanceType.replace('.', '_').toLowerCase()}.png"
savingsPotential: " até 70%"
---

## Análise Técnica da Instância ${instance.instanceType}

Se você está buscando otimizar sua infraestrutura, a **${instance.instanceType}** é uma opção que custa aproximadamente **$${instance.pricePerHour.toFixed(4)} por hora** na região de us-east-1. 

### Especificações Principais:
* **vCPUs:** ${instance.vCPU}
* **Memória RAM:** ${instance.memory} GB
* **Arquitetura:** 64-bit
* **Categoria:** ${instance.category}

### Comparativo de Eficiência (FinOps Score)
Para calcular se a ${instance.instanceType} é eficiente, dividimos o custo pelo poder de processamento. 
Com um custo de **$${instance.pricePerHour.toFixed(4)}/hora**, esta instância entrega um excelente equilíbrio para workloads de ${workload.name}.

> **Dica de Especialista:** Se você mudar para instâncias **Spot**, pode economizar até 70% sobre o valor de $${instance.pricePerHour.toFixed(4)}.

### Cenários de Uso Ideais

#### Para ${workload.name}
A ${instance.instanceType} brilha em ambientes que exigem ${workload.requirements}. 
Com ${instance.vCPU} vCPUs e ${instance.memory}GB de RAM, você pode rodar:

- **Microserviços:** Até ${workload.microservicesCount} containers simultâneos
- **Bancos de Dados:** PostgreSQL com até ${workload.dbConnections} conexões
- **Processamento Batch:** Jobs que consomem até ${workload.batchMemory}GB de memória

### Análise de Custo-Benefício

#### Custo Mensal Estimado
- **Uso Contínuo (24/7):** $${monthlyCost}
- **Horário Comercial (8h/dia):** $${businessHoursCost}
- **Uso Intermitente (4h/dia):** $${intermittentCost}

#### Economia Potencial
- **Reserved Instances (1 ano):** $${reservedSavings}/mês (30% de economia)
- **Spot Instances:** $${spotCost}/mês (70% de economia)
- **Savings Plans:** $${savingsPlanCost}/mês (40% de economia)

### Quando Escolher ${instance.instanceType}

✅ **Ideal para:**
- ${workload.name} de médio porte
- Aplicações que precisam de ${workload.memoryRequirement}
- Orçamento mensal de até ${workload.budgetRange}

❌ **Evitar se:**
- Precisa de mais de ${instance.vCPU * 2} vCPUs
- Requer mais de ${instance.memory * 2}GB RAM
- Workload é esporádica (considere Spot/Lambda)

### Calculadora de ROI

Use nossa calculadora abaixo para estimar sua economia:

<Calculator client:load />

### Próximos Passos

1. **Teste em ambiente de dev:** Use a ${instance.instanceType} por 1 semana
2. **Monitore métricas:** CPU, memória e custo real
3. **Compare alternativas:** Teste instâncias similares
4. **Otimize:** Considere Reserved ou Spot se aplicável

### Conclusão

A ${instance.instanceType} é uma excelente escolha para ${workload.name} que precisam de ${instance.vCPU} vCPUs e ${instance.memory}GB RAM. 
Com um custo de $${instance.pricePerHour.toFixed(4)}/hora, oferece um bom equilíbrio entre performance e custo.

**Recomendação Final:** Use ${instance.instanceType} para ${workload.recommendation} e considere ${workload.optimization} para maximizar economia.

---

## 🚀 Quer Otimizar Seus Custos AWS?

Baixe nosso script gratuito de auditoria FinOps e descubra onde você está perdendo dinheiro:

<form class="mt-8 p-6 bg-brand-surface rounded-xl">
  <h3 class="text-xl font-bold mb-4">Script de Auditoria AWS</h3>
  <p class="text-gray-300 mb-4">Receba um script completo para identificar recursos não utilizados</p>
  <div class="flex gap-4">
    <input type="email" placeholder="seu@email.com" class="flex-1 bg-brand-dark border border-brand-primary/20 rounded px-4 py-2 text-brand-primary">
    <button type="submit" class="finops-button-primary">Baixar Script</button>
  </div>
</form>
`;
}

// Função principal
async function generatePSEOContent() {
  try {
    // Ler dados das instâncias
    const pricesData = await import('../data/aws-prices.json');
    const instances: InstanceData[] = pricesData.default.instances;
    
    // Criar pasta de conteúdo se não existir
    const contentDir = join(process.cwd(), 'src', 'content', 'blog', 'finops');
    mkdirSync(contentDir, { recursive: true });
    
    console.log(`🚀 Gerando ${instances.length} páginas de Programmatic SEO...`);
    
    // Gerar um arquivo para cada instância
    for (const instance of instances) {
      // Escolher um workload aleatório para variação
      const workload = WORKLOADS[Math.floor(Math.random() * WORKLOADS.length)];
      
      // Gerar conteúdo
      const content = generateInstanceContent(instance, workload);
      
      // Nome do arquivo
      const fileName = `${instance.instanceType.replace('.', '_').toLowerCase()}-cost-analysis.mdx`;
      const filePath = join(contentDir, fileName);
      
      // Salvar arquivo
      writeFileSync(filePath, content);
      
      console.log(`✅ Gerado: ${fileName}`);
    }
    
    console.log(`\n🎉 Sucesso! ${instances.length} páginas geradas em ${contentDir}`);
    console.log(`📊 Total de instâncias processadas: ${instances.length}`);
    console.log(`🎯 Workloads variados: ${WORKLOADS.length} tipos`);
    
  } catch (error) {
    console.error('❌ Erro ao gerar conteúdo:', error);
  }
}

// Executar script
generatePSEOContent();

export { generatePSEOContent };
