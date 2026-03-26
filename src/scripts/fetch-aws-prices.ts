// Script para buscar preços da AWS e gerar dados para Programmatic SEO
// Execute: npm run sync-prices

import { writeFileSync } from 'fs';

interface AWSInstance {
  instanceType: string;
  vCPU: number;
  memory: number;
  pricePerHour: number;
  pricePerMonth: number;
  region: string;
  category: 'general' | 'compute' | 'memory' | 'storage';
}

// Dados simulados da AWS (em produção, usaríamos a API real)
const mockAWSInstances: AWSInstance[] = [
  // General Purpose
  { instanceType: 't3.micro', vCPU: 2, memory: 1, pricePerHour: 0.0104, pricePerMonth: 7.49, region: 'us-east-1', category: 'general' },
  { instanceType: 't3.small', vCPU: 2, memory: 2, pricePerHour: 0.0208, pricePerMonth: 14.98, region: 'us-east-1', category: 'general' },
  { instanceType: 't3.medium', vCPU: 2, memory: 4, pricePerHour: 0.0416, pricePerMonth: 29.95, region: 'us-east-1', category: 'general' },
  { instanceType: 't3.large', vCPU: 2, memory: 8, pricePerHour: 0.0832, pricePerMonth: 59.90, region: 'us-east-1', category: 'general' },
  
  // Compute Optimized
  { instanceType: 'c5.large', vCPU: 2, memory: 4, pricePerHour: 0.085, pricePerMonth: 61.20, region: 'us-east-1', category: 'compute' },
  { instanceType: 'c5.xlarge', vCPU: 4, memory: 8, pricePerHour: 0.170, pricePerMonth: 122.40, region: 'us-east-1', category: 'compute' },
  { instanceType: 'c5.2xlarge', vCPU: 8, memory: 16, pricePerHour: 0.340, pricePerMonth: 244.80, region: 'us-east-1', category: 'compute' },
  
  // Memory Optimized
  { instanceType: 'r5.large', vCPU: 2, memory: 16, pricePerHour: 0.126, pricePerMonth: 90.72, region: 'us-east-1', category: 'memory' },
  { instanceType: 'r5.xlarge', vCPU: 4, memory: 32, pricePerHour: 0.252, pricePerMonth: 181.44, region: 'us-east-1', category: 'memory' },
  { instanceType: 'r5.2xlarge', vCPU: 8, memory: 64, pricePerHour: 0.504, pricePerMonth: 362.88, region: 'us-east-1', category: 'memory' },
  
  // Storage Optimized
  { instanceType: 'i3.large', vCPU: 2, memory: 15.25, pricePerHour: 0.156, pricePerMonth: 112.32, region: 'us-east-1', category: 'storage' },
  { instanceType: 'i3.xlarge', vCPU: 4, memory: 30.5, pricePerHour: 0.312, pricePerMonth: 224.64, region: 'us-east-1', category: 'storage' },
  { instanceType: 'i3.2xlarge', vCPU: 8, memory: 61, pricePerHour: 0.624, pricePerMonth: 449.28, region: 'us-east-1', category: 'storage' },
];

// Adicionar preços de outras regiões
const regions = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-southeast-1'];
const allInstances: AWSInstance[] = [];

mockAWSInstances.forEach(instance => {
  regions.forEach(region => {
    const regionMultiplier = getRegionMultiplier(region);
    allInstances.push({
      ...instance,
      region,
      pricePerHour: instance.pricePerHour * regionMultiplier,
      pricePerMonth: instance.pricePerMonth * regionMultiplier,
    });
  });
});

function getRegionMultiplier(region: string): number {
  const multipliers: Record<string, number> = {
    'us-east-1': 1.0,
    'us-west-2': 1.05,
    'eu-west-1': 1.10,
    'ap-southeast-1': 1.15,
  };
  return multipliers[region] || 1.0;
}

// Calcular métricas adicionais
const enrichedInstances = allInstances.map(instance => ({
  ...instance,
  pricePerVCPU: instance.pricePerHour / instance.vCPU,
  pricePerGBMemory: instance.pricePerHour / instance.memory,
  valueScore: calculateValueScore(instance),
}));

function calculateValueScore(instance: AWSInstance): number {
  // Score baseado em vCPU, memória e preço
  const cpuScore = instance.vCPU * 10;
  const memoryScore = instance.memory * 5;
  const priceScore = (1 / instance.pricePerHour) * 100;
  return Math.round(cpuScore + memoryScore + priceScore);
}

// Gerar arquivo JSON
const pricesData = {
  lastUpdated: new Date().toISOString(),
  totalCount: enrichedInstances.length,
  instances: enrichedInstances,
  categories: {
    general: enrichedInstances.filter(i => i.category === 'general'),
    compute: enrichedInstances.filter(i => i.category === 'compute'),
    memory: enrichedInstances.filter(i => i.category === 'memory'),
    storage: enrichedInstances.filter(i => i.category === 'storage'),
  },
  regions: regions.map(region => ({
    name: region,
    instances: enrichedInstances.filter(i => i.region === region),
  })),
  // Melhores opções por categoria
  bestValue: {
    general: enrichedInstances.filter(i => i.category === 'general').sort((a, b) => b.valueScore - a.valueScore)[0],
    compute: enrichedInstances.filter(i => i.category === 'compute').sort((a, b) => b.valueScore - a.valueScore)[0],
    memory: enrichedInstances.filter(i => i.category === 'memory').sort((a, b) => b.valueScore - a.valueScore)[0],
    storage: enrichedInstances.filter(i => i.category === 'storage').sort((a, b) => b.valueScore - a.valueScore)[0],
  }
};

// Salvar arquivo
writeFileSync('src/data/aws-prices.json', JSON.stringify(pricesData, null, 2));
console.log(`✅ Generated ${enrichedInstances.length} AWS instances data`);
console.log('📁 File saved: src/data/aws-prices.json');

// Gerar páginas estáticas (opcional)
generateStaticPages(enrichedInstances);

function generateStaticPages(instances: AWSInstance[]) {
  const uniqueTypes = [...new Set(instances.map(i => i.instanceType))];
  
  uniqueTypes.forEach(instanceType => {
    const instanceData = instances.filter(i => i.instanceType === instanceType);
    const pageData = {
      instanceType,
      instances: instanceData,
      averagePrice: instanceData.reduce((sum, i) => sum + i.pricePerHour, 0) / instanceData.length,
      regions: [...new Set(instanceData.map(i => i.region))],
    };
    
    const filename = `src/data/instances/${instanceType.replace('.', '_')}.json`;
    writeFileSync(filename, JSON.stringify(pageData, null, 2));
  });
  
  console.log(`📄 Generated ${uniqueTypes.length} instance detail pages`);
}

export { pricesData };
