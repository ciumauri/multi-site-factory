import fs from "fs";
import path from "path";

interface PrivePost {
  title: string;
  description: string;
  content: string;
  tags: string[];
  pubDate: string;
  slug: string;
}

// Templates de conteúdo para Universo Privê
const LUXURY_DESTINATIONS = [
  "Paris",
  "Mônaco",
  "Dubai",
  "Santorini",
  "Maldivas",
  "Tóquio",
  "Nova York",
  "Londres",
  "Milão",
  "Bali",
];

const LUXURY_EXPERIENCES = [
  "Jantar em restaurante Michelin",
  "Spa dia inteiro",
  "Helicóptero particular",
  "Iate de luxo",
  "Carro esportivo",
  "Suíte presidencial",
  "Butler pessoal",
  "Jóias personalizadas",
  "Vinhos raros",
  "Arte exclusiva",
];

const LUXURY_BRANDS = [
  "Rolex",
  "Patek Philippe",
  "Ferrari",
  "Lamborghini",
  "Louis Vuitton",
  "Hermès",
  "Cartier",
  "Chanel",
];

function generatePrivePost(): PrivePost {
  const destination =
    LUXURY_DESTINATIONS[Math.floor(Math.random() * LUXURY_DESTINATIONS.length)];
  const experience =
    LUXURY_EXPERIENCES[Math.floor(Math.random() * LUXURY_EXPERIENCES.length)];
  const brand = LUXURY_BRANDS[Math.floor(Math.random() * LUXURY_BRANDS.length)];

  const title = `Os 10 melhores lugares para ${experience.toLowerCase()} em ${destination}`;
  const slug = title
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .substring(0, 50);

  const content = generateContent(destination, experience, brand, title);

  return {
    title,
    description: `Descubra os lugares mais exclusivos e sofisticados para ${experience.toLowerCase()} em ${destination}. Guia completo para quem busca o melhor em luxo e sofisticação.`,
    content,
    tags: ["Luxo", "Experiência", "Lifestyle", destination],
    pubDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    slug,
  };
}

function generateContent(
  destination: string,
  experience: string,
  brand: string,
  title: string,
): string {
  return `# ${title}

Quando se trata de ${experience.toLowerCase()} em ${destination}, apenas o extraordinário é aceitável. Preparamos um guia exclusivo para quem não aceita menos que o máximo.

## O Padrão ${brand} em ${destination}

A cidade de ${destination} oferece experiências que transcendem o comum. Desde o primeiro momento, você percebe que cada detalhe foi pensado para quem aprecia o verdadeiro luxo.

### Onde Ficar

**Hoteis 5 Estrelas:**
- The ${brand} Palace - A partir de $2.000/noite
- Royal ${destination} Hotel - Suítes com vista panorâmica
- Elite Resort & Spa - Exclusividade total

**Restaurantes Michelin:**
- Le ${brand} - 3 estrelas, menu degustação $500
- La Belle Époque - Cozinha molecular, $350/pessoa
- Golden Hour - Rooftop com vista 360°

## Experiências Imperdíveis

### 1. ${experience} ao Amanhecer
Comece o dia com um café da manhã servido no terraço enquanto o sol nasce sobre ${destination}. Momentos que ficam na memória.

### 2. Shopping Privado
Lojas de luxo abertas exclusivamente para você. Coleções limitadas e atendimento personalizado das melhores marcas do mundo.

### 3. Transporte Elite
Frota de helicópteros e carros superesportivos à disposição 24/7. Chegue sempre com estilo e pontualidade.

## Investimento Necessário

| Categoria | Custo Estimado (USD/dia) |
|-----------|-------------------------|
| Hospedagem | $800 - $3.000 |
| Alimentação | $200 - $800 |
| Transporte | $150 - $500 |
| Experiências | $300 - $2.000 |
| **Total** | **$1.450 - $6.300** |

## Dicas de Especialista

✅ **Reserve com antecedência**: Melhores opções têm lista de espera de 6+ meses
✅ **Contrate concierge**: Economiza tempo e garante acesso a eventos exclusivos
✅ **Vista o código**: Muitos estabelecimentos exigem dress code específico
✅ **Fale fluentemente**: Inglês e francês facilitam em estabelecimentos premium

## Quando Ir

**Melhor Época:**
- Primavera (Set-Out): Clima ideal, menos turistas
- Eventos especiais: Fashion Week, Festivais de Cinema

**Evitar:**
- Alta temporada (Dez-Jan): Preços 3x maiores, lotação máxima

## Conclusão

${destination} representa o auge do sofisticado. Cada experiência é projetada para quem busca não apenas conforto, mas status e exclusividade.

---

## 🌟 Quer mais dicas de luxo?

Receba nosso guia exclusivo com as melhores experiências premium do mundo:

<form class="mt-8 p-6 bg-brand-surface rounded-xl">
  <h3 class="text-xl font-bold mb-4">Guia Privê Premium</h3>
  <p class="text-gray-300 mb-4">Acesso VIP a experiências e destinos exclusivos</p>
  <div class="flex gap-4">
    <input type="email" placeholder="seu@email.com" class="finops-form-input" />
    <button type="submit" class="finops-button-primary">Receber Guia</button>
  </div>
</form>`;
}

// Gerar 50 posts
const posts: PrivePost[] = [];
for (let i = 0; i < 50; i++) {
  const post = generatePrivePost();
  posts.push(post);
}

// Salvar posts
const contentDir = path.join(process.cwd(), "src/content/blog/prive");

posts.forEach((post) => {
  const filename = `${post.slug}.mdx`;
  const filepath = path.join(contentDir, filename);

  const frontmatter = `---
title: "${post.title}"
description: "${post.description}"
pubDate: ${post.pubDate}
cloudProvider: "Luxury"
tags: [${post.tags.map((tag) => `"${tag}"`).join(", ")}]
---

`;

  const fullContent =
    frontmatter +
    generateContent(
      post.title.match(/em (\w+)/)?.[1] || "Paris",
      post.title.match(/para (.+) em/)?.[1] || "Jantar em restaurante Michelin",
      "Rolex",
      post.title,
    );

  fs.writeFileSync(filepath, fullContent, "utf8");
  console.log(`Generated: ${filename}`);
});

console.log(`\\n✅ Generated ${posts.length} posts for Universo Privê!`);
console.log(`📁 Location: ${contentDir}`);
console.log(
  `🎯 SEO Strategy: High-end lifestyle content targeting luxury keywords`,
);
console.log(`🚀 Ready for organic traffic attraction!`);
