/**
 * Geração de imagens via API Gemini (Nano Banana / Gemini Image) — free tier.
 * Porte do image_service.py do tubequant para TypeScript com fetch nativo.
 * Ref: https://ai.google.dev/gemini-api/docs/image-generation
 */
import fs from "node:fs";
import path from "node:path";

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

/** Modelo de imagem com cota no free tier (Nano Banana). */
const DEFAULT_IMAGE_MODEL = "gemini-2.5-flash-image";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function extractRetrySeconds(message: string): number | null {
  const m = message.match(/"retryDelay":\s*"(\d+(?:\.\d+)?)s"/i);
  if (m) return Math.ceil(Number(m[1]));
  const m2 = message.match(/retry in (\d+(?:\.\d+)?)s/i);
  if (m2) return Math.ceil(Number(m2[1]));
  return null;
}

/**
 * Gera uma imagem e retorna os bytes (PNG/JPEG conforme a API).
 * Retorna null se a cota do dia acabou ou o modelo não está disponível na conta
 * (o pipeline segue sem a imagem em vez de abortar o artigo).
 */
export async function generateImage(prompt: string): Promise<Buffer | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    console.warn("  [img] GEMINI_API_KEY ausente — pulando geração de imagem");
    return null;
  }
  const model = process.env.GEMINI_IMAGE_MODEL?.trim() || DEFAULT_IMAGE_MODEL;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(
        `${GEMINI_BASE_URL}/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              responseModalities: ["IMAGE", "TEXT"],
            },
          }),
        },
      );

      if (res.status === 429) {
        const body = await res.text();
        // "limit: 0" = modelo sem cota gratuita nesta conta; cota diária = parar por hoje.
        if (/limit:\s*0/i.test(body) || /per_day|perday/i.test(body)) {
          console.warn("  [img] Sem cota de imagem hoje nesta conta — artigo segue sem esta imagem");
          return null;
        }
        const wait = extractRetrySeconds(body) ?? 2 ** attempt * 10;
        if (wait > 120) {
          console.warn(`  [img] Rate limit de ${wait}s — pulando imagem`);
          return null;
        }
        console.warn(`  [img] Rate limit, aguardando ${wait}s...`);
        await sleep(wait * 1000);
        continue;
      }

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Gemini Image HTTP ${res.status}: ${body.slice(0, 400)}`);
      }

      const data = (await res.json()) as {
        candidates?: {
          content?: {
            parts?: { inlineData?: { mimeType?: string; data?: string } }[];
          };
        }[];
      };

      for (const cand of data.candidates ?? []) {
        for (const part of cand.content?.parts ?? []) {
          if (part.inlineData?.data) {
            return Buffer.from(part.inlineData.data, "base64");
          }
        }
      }
      throw new Error("Resposta sem imagem (possível bloqueio de safety no prompt)");
    } catch (err) {
      const msg = (err as Error).message;
      if (attempt === 2) {
        console.warn(`  [img] Falha ao gerar imagem: ${msg.slice(0, 200)}`);
        return null;
      }
      await sleep(3000);
    }
  }
  return null;
}

/**
 * Fallback gratuito sem chave: Pollinations (modelo Flux).
 * Usado quando a conta Gemini não tem cota de imagem no dia.
 */
async function generateImagePollinations(prompt: string): Promise<Buffer | null> {
  try {
    const url =
      `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}` +
      `?width=1200&height=675&nologo=true&model=flux`;
    const res = await fetch(url, { signal: AbortSignal.timeout(120_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 5_000) throw new Error("resposta muito pequena (não é imagem)");
    console.log("  [img] capa gerada via Pollinations (fallback gratuito)");
    return buf;
  } catch (err) {
    console.warn(`  [img] Pollinations falhou: ${(err as Error).message.slice(0, 150)}`);
    return null;
  }
}

/**
 * Gera e salva a imagem em public/images/{site}/posts/{slug}-{suffix}.png.
 * Tenta Gemini primeiro; sem cota, cai para o Pollinations (sem chave).
 * Retorna o caminho público (para usar no MDX/frontmatter) ou null.
 */
export async function generateAndSaveImage(
  projectRoot: string,
  siteFolder: string,
  slug: string,
  suffix: string,
  prompt: string,
): Promise<string | null> {
  const bytes = (await generateImage(prompt)) ?? (await generateImagePollinations(prompt));
  if (!bytes) return null;

  const dir = path.join(projectRoot, "public", "images", siteFolder, "posts");
  fs.mkdirSync(dir, { recursive: true });

  const filename = `${slug}-${suffix}.png`;
  fs.writeFileSync(path.join(dir, filename), bytes);
  return `/images/${siteFolder}/posts/${filename}`;
}
