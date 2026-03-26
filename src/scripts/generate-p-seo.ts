import fs from 'fs/promises';
import path from 'path';

interface InstanceData {
  instanceType: string;
  vCPU: number;
  memory: number;
  pricePerHour: number;
  category: string;
}

function createContent(instance: InstanceData): string {
  const monthlyCost = (instance.pricePerHour * 24 * 30).toFixed(2);
  const businessCost = (instance.pricePerHour * 8 * 22).toFixed(2);
  const spotCost = (parseFloat(monthlyCost) * 0.3).toFixed(2);

  const content = `---
title: "${instance.instanceType} - Guia Completo"
description: "Instância AWS com ${instance.vCPU} vCPUs e ${instance.memory}GB RAM"
pubDate: 2026-03-26
cloudProvider: "AWS"
tags: ["AWS", "EC2", "${instance.instanceType}"]
---

# ${instance.instanceType}: Guia Prático

A instância ${instance.instanceType} oferece ${instance.vCPU} vCPUs e ${instance.memory}GB de RAM.

## Especificações

- vCPUs: ${instance.vCPU}
- Memória: ${instance.memory} GB
- Custo: $${instance.pricePerHour.toFixed(4)}/hora

## Custos

- Mensal (24/7): $${monthlyCost}
- Horário comercial: $${businessCost}
- Spot: $${spotCost}

## Quando Usar

Ideal para aplicações web que precisam de bom equilíbrio entre CPU e memória.

## Calculadora

<div class="card-featured text-center">
  <h3 class="heading-3">Calcule Sua Economia</h3>
  <p class="text-body mb-4">Descubra quanto pode economizar</p>
  <a href="/calculadora" class="btn-primary">Usar Calculadora</a>
</div>

## Script Gratuito

<div class="card-featured">
  <h3 class="heading-3">Auditoria AWS</h3>
  <p class="text-body mb-4">Receba nosso script gratuito</p>
  <form class="flex gap-4">
    <input type="email" placeholder="seu@email.com" class="form-input">
    <button type="submit" class="btn-primary">Baixar</button>
  </form>
</div>
`;

  return content;
}

async function generateFiles() {
  try {
    console.log('Gerando arquivos...');
    
    const data = await import('../data/aws-prices.json');
    const instances: InstanceData[] = data.default.instances;
    
    const dir = path.join(process.cwd(), 'src/content/finops');
    await fs.mkdir(dir, { recursive: true });
    
    for (let i = 0; i < 3; i++) {
      const instance = instances[i];
      const content = createContent(instance);
      const filename = `aws-${instance.instanceType.replace('.', '_').toLowerCase()}.md`;
      const filepath = path.join(dir, filename);
      
      await fs.writeFile(filepath, content);
      console.log(`Criado: ${filename}`);
    }
    
    console.log('Pronto!');
  } catch (error) {
    console.error('Erro:', error);
  }
}

generateFiles();
