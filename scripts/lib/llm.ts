/**
 * Cliente híbrido de LLMs (Groq + Gemini) com fila de fallback e retry.
 * Porte simplificado do HybridLLMService do tubequant, sem SDKs (fetch nativo).
 *
 * Estratégia (mesma do tubequant):
 * - Tarefas leves (outline, metadados, FAQ) → Groq primeiro (rápido e grátis).
 * - Tarefas pesadas (seções longas do artigo) → Gemini primeiro (orçamento de
 *   saída maior); Groq fica como fallback.
 * - Rate limit (429): respeita o "retry in Xs" da API até um teto; acima disso
 *   pula para o próximo provedor da fila.
 */

export type TaskType = "light" | "heavy";

interface ProviderConfig {
  provider: "groq" | "gemini";
  apiKey: string;
  model: string;
}

export interface GenerateOptions {
  system?: string;
  maxTokens?: number;
  temperature?: number;
  task?: TaskType;
}

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

/** Espera máxima aceitável num 429 antes de pular para o próximo provedor. */
const MAX_RETRY_WAIT_SECONDS = 120;
const MAX_ATTEMPTS_PER_PROVIDER = 3;

function buildQueue(task: TaskType): ProviderConfig[] {
  const queue: ProviderConfig[] = [];
  const groqKey = process.env.GROQ_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (groqKey) {
    queue.push({
      provider: "groq",
      apiKey: groqKey,
      model: process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL,
    });
  }
  if (geminiKey) {
    queue.push({
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    });
  }

  if (queue.length === 0) {
    throw new Error(
      "Nenhuma chave de LLM configurada. Defina GROQ_API_KEY e/ou GEMINI_API_KEY no .env " +
        "(Groq: https://console.groq.com/keys | Gemini: https://aistudio.google.com/apikey).",
    );
  }

  // Pesadas: Gemini primeiro (saída longa); leves: Groq primeiro (rápido/grátis).
  if (task === "heavy") {
    queue.sort((a) => (a.provider === "gemini" ? -1 : 1));
  } else {
    queue.sort((a) => (a.provider === "groq" ? -1 : 1));
  }
  return queue;
}

function extractRetryAfterSeconds(message: string): number | null {
  const m1 = message.match(/try again in (?:(\d+)m)?(\d+(?:\.\d+)?)s/i);
  if (m1) return Math.ceil(Number(m1[1] || 0) * 60 + Number(m1[2]));
  const m2 = message.match(/retry in (\d+(?:\.\d+)?)s/i);
  if (m2) return Math.ceil(Number(m2[1]));
  const m3 = message.match(/"retryDelay":\s*"(\d+(?:\.\d+)?)s"/i);
  if (m3) return Math.ceil(Number(m3[1]));
  return null;
}

function isDailyQuotaError(message: string): boolean {
  return /per_day|perday|daily|generate_content_free_tier_requests/i.test(message);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function callGroq(
  cfg: ProviderConfig,
  prompt: string,
  opts: GenerateOptions,
): Promise<string> {
  const res = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: cfg.model,
      messages: [
        ...(opts.system ? [{ role: "system", content: opts.system }] : []),
        { role: "user", content: prompt },
      ],
      max_tokens: opts.maxTokens ?? 4096,
      temperature: opts.temperature ?? 0.7,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw Object.assign(new Error(`Groq HTTP ${res.status}: ${body.slice(0, 600)}`), {
      status: res.status,
    });
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return data.choices?.[0]?.message?.content?.trim() ?? "";
}

async function callGemini(
  cfg: ProviderConfig,
  prompt: string,
  opts: GenerateOptions,
): Promise<string> {
  // Modelos 2.5+ usam "thinking tokens" que consomem parte do max_output_tokens;
  // reservamos margem extra (mesma compensação usada no tubequant).
  const desired = Math.max(opts.maxTokens ?? 4096, 2048);
  const budget = desired + 6000;

  const body: Record<string, unknown> = {
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: {
      maxOutputTokens: budget,
      temperature: opts.temperature ?? 0.7,
    },
  };
  if (opts.system) {
    body.systemInstruction = { parts: [{ text: opts.system }] };
  }

  const res = await fetch(
    `${GEMINI_BASE_URL}/models/${cfg.model}:generateContent?key=${cfg.apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );

  if (!res.ok) {
    const errBody = await res.text();
    throw Object.assign(new Error(`Gemini HTTP ${res.status}: ${errBody.slice(0, 600)}`), {
      status: res.status,
    });
  }

  const data = (await res.json()) as {
    candidates?: {
      content?: { parts?: { text?: string; thought?: boolean }[] };
    }[];
  };

  // Junta partes de texto ignorando partes de "thought" (modelos thinking).
  const chunks: string[] = [];
  for (const cand of data.candidates ?? []) {
    for (const part of cand.content?.parts ?? []) {
      if (part.thought) continue;
      if (part.text?.trim()) chunks.push(part.text.trim());
    }
    if (chunks.length) break;
  }
  return chunks.join("\n");
}

/**
 * Gera texto tentando cada provedor da fila com retry para erros recuperáveis.
 * Lança erro apenas se todos os provedores falharem.
 */
export async function generateText(
  prompt: string,
  opts: GenerateOptions = {},
): Promise<{ content: string; provider: string; model: string }> {
  const queue = buildQueue(opts.task ?? "light");
  let lastError: Error | null = null;

  for (const cfg of queue) {
    for (let attempt = 0; attempt < MAX_ATTEMPTS_PER_PROVIDER; attempt++) {
      try {
        const content =
          cfg.provider === "groq"
            ? await callGroq(cfg, prompt, opts)
            : await callGemini(cfg, prompt, opts);

        if (!content.trim()) {
          throw new Error(`${cfg.provider} retornou resposta vazia`);
        }
        return { content, provider: cfg.provider, model: cfg.model };
      } catch (err) {
        const error = err as Error & { status?: number };
        lastError = error;
        const msg = error.message || "";

        // Auth / cota diária: não adianta retry neste provedor — próximo da fila.
        if (error.status === 401 || error.status === 403 || isDailyQuotaError(msg)) {
          console.warn(`  [llm] ${cfg.provider}/${cfg.model}: auth/cota diária — pulando provedor`);
          break;
        }

        if (error.status === 429) {
          const wait = extractRetryAfterSeconds(msg);
          if (wait !== null && wait > MAX_RETRY_WAIT_SECONDS) {
            console.warn(`  [llm] ${cfg.provider}: rate limit de ${wait}s — pulando provedor`);
            break;
          }
          const delay = (wait ?? 2 ** attempt * 5) * 1000;
          console.warn(`  [llm] ${cfg.provider}: rate limit, aguardando ${delay / 1000}s...`);
          await sleep(delay);
          continue;
        }

        if (error.status && error.status >= 500) {
          const delay = 2 ** attempt * 2000;
          console.warn(`  [llm] ${cfg.provider}: erro ${error.status}, retry em ${delay / 1000}s...`);
          await sleep(delay);
          continue;
        }

        // Erro desconhecido: uma nova tentativa leve, depois próximo provedor.
        if (attempt === 0) {
          await sleep(1500);
          continue;
        }
        console.warn(`  [llm] ${cfg.provider}/${cfg.model} falhou: ${msg.slice(0, 200)}`);
        break;
      }
    }
  }

  throw new Error(
    `Todos os provedores LLM falharam. Último erro: ${lastError?.message?.slice(0, 400)}`,
  );
}

/** Extrai JSON de uma resposta que pode vir com cercas de código ou texto ao redor. */
export function parseJsonResponse<T>(raw: string): T {
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) text = fence[1].trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) text = text.slice(start, end + 1);
  return JSON.parse(text) as T;
}
