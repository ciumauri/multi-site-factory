#!/usr/bin/env ts-node

import { SITES_CONFIG } from '../src/sites/config';
import fs from 'fs';
import path from 'path';

interface SiteTemplate {
  id: string;
  domain: string;
  name: string;
}

// Script para gerar estrutura básica para um novo site
function generateNewSite(domain: string, name: string, theme: string) {
  const siteId = domain.replace(/[.-]/g, '').toLowerCase();
  
  console.log(`🚀 Gerando site: ${name} (${domain})`);
  
  // 1. Criar pasta de conteúdo
  const contentDir = path.join(process.cwd(), 'src/content/blog', siteId);
  if (!fs.existsSync(contentDir)) {
    fs.mkdirSync(contentDir, { recursive: true });
    console.log(`✅ Pasta de conteúdo criada: ${contentDir}`);
  }
  
  // 2. Gerar posts de exemplo
  const samplePost = `---
title: "Primeiro Post do ${name}"
description: "Post inicial para demonstrar o funcionamento do site ${name}"
pubDate: ${new Date().toISOString().split('T')[0]}
tags: ["${name.toLowerCase()}", "exemplo", "demo"]
---

# Bem-vindo ao ${name}

Este é o primeiro post do site ${name}. 

## Conteúdo Personalizado

Todo o conteúdo aqui será específico para o ${name}, com as cores e configurações adequadas.

## Próximos Passos

1. Adicionar mais posts na pasta \`src/content/blog/${siteId}/\`
2. Personalizar o tema no arquivo \`src/sites/config.ts\`
3. Ajustar componentes conforme necessário
`;

  fs.writeFileSync(
    path.join(contentDir, 'primeiro-post.mdx'),
    samplePost
  );
  console.log(`✅ Post de exemplo criado`);
  
  // 3. Adicionar configuração ao config.ts
  const configPath = path.join(process.cwd(), 'src/sites/config.ts');
  const configContent = fs.readFileSync(configPath, 'utf-8');
  
  // Aqui você poderia automatizar a adição da configuração
  console.log(`⚠️  Adicione manualmente a configuração do site em: ${configPath}`);
  
  console.log(`\n🎉 Site ${name} gerado com sucesso!`);
  console.log(`📁 Conteúdo: src/content/blog/${siteId}/`);
  console.log(`⚙️  Configuração: src/sites/config.ts`);
  console.log(`🌐 Domínio: ${domain}`);
  console.log(`\n▶️  Após editar config.ts, rode: npm run generate-cms`);
}

// CLI para adicionar novos sites
const args = process.argv.slice(2);
if (args.length !== 3) {
  console.log('Uso: npm run generate-site <domain> <name> <theme>');
  console.log('Exemplo: npm run generate-site newsite.com "New Site" blue');
  process.exit(1);
}

const [domain, name, theme] = args;
generateNewSite(domain, name, theme);
