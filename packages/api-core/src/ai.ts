import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import type { AiProvider, ApiCoreEnv, PronunciationEntry } from "./types.js";

const generatedPronunciationSchema = z.object({
  term: z.string().trim().min(1).max(120),
  ipa: z.string().trim().min(1).max(120),
  zhApprox: z.string().trim().min(1).max(120),
  meaning: z.string().trim().min(1).max(320),
  breakdown: z.array(z.string().trim().min(1).max(80)).min(1).max(8),
  notes: z.string().trim().min(1).max(400).nullable(),
  audioUrl: z.string().trim().min(1).max(500).nullable(),
  aliases: z.array(z.string().trim().min(1).max(120)).max(8),
});

const generatedPronunciationEnvelopeSchema = z.object({
  valid: z.boolean(),
  rejectionReason: z.string().trim().min(1).max(200).nullable(),
  entry: generatedPronunciationSchema.nullable(),
});

type GeneratePronunciationOptions = {
  onDelta?: (delta: string) => Promise<void> | void;
};

type AiProviderConfig = {
  label: string;
  defaultModel: string;
  defaultBaseURL?: string;
  protocol: "responses" | "chat.completions";
};

type ResolvedAiConfig = {
  provider: AiProvider;
  apiKey: string;
  baseURL?: string;
  model: string;
  protocol: AiProviderConfig["protocol"];
};

const AI_PROVIDER_CONFIGS: Record<AiProvider, AiProviderConfig> = {
  openai: {
    label: "OpenAI",
    defaultModel: "gpt-5.4",
    protocol: "responses",
  },
  zhipu: {
    label: "智谱",
    defaultModel: "glm-4.7-flash",
    defaultBaseURL: "https://open.bigmodel.cn/api/paas/v4",
    protocol: "chat.completions",
  },
  nvidia: {
    label: "NVIDIA",
    defaultModel: "moonshotai/kimi-k2-instruct",
    defaultBaseURL: "https://integrate.api.nvidia.com/v1",
    protocol: "chat.completions",
  },
};

const trimToUndefined = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

const isAiProvider = (value: string): value is AiProvider => value in AI_PROVIDER_CONFIGS;

const resolveAiConfig = (
  env: Pick<ApiCoreEnv, "AI_PROVIDER" | "AI_API_KEY" | "AI_BASE_URL" | "AI_MODEL">,
): ResolvedAiConfig => {
  const rawProvider = trimToUndefined(env.AI_PROVIDER) ?? "zhipu";
  if (!isAiProvider(rawProvider)) {
    throw new Error(
      `不支持的 AI_PROVIDER：${rawProvider}。当前仅支持 openai、zhipu、nvidia。`,
    );
  }

  const providerConfig = AI_PROVIDER_CONFIGS[rawProvider];
  const apiKey = trimToUndefined(env.AI_API_KEY);
  if (!apiKey) {
    throw new Error(`缺少 AI_API_KEY，暂时无法调用${providerConfig.label}生成发音数据`);
  }

  return {
    provider: rawProvider,
    apiKey,
    baseURL: trimToUndefined(env.AI_BASE_URL) ?? providerConfig.defaultBaseURL,
    model: trimToUndefined(env.AI_MODEL) ?? providerConfig.defaultModel,
    protocol: providerConfig.protocol,
  };
};

const toClient = (config: ResolvedAiConfig) =>
  new OpenAI({
    apiKey: config.apiKey,
    ...(config.baseURL ? { baseURL: config.baseURL } : {}),
  });

const normalizeGeneratedEntry = (
  entry: z.infer<typeof generatedPronunciationSchema>,
): PronunciationEntry => {
  const aliases = entry.aliases
    .map((item) => item.trim())
    .filter((item, index, collection) => item && collection.indexOf(item) === index);

  const audioUrl = entry.audioUrl?.trim() || undefined;
  const safeAudioUrl = (() => {
    if (!audioUrl) {
      return undefined;
    }

    try {
      const parsedUrl = new URL(audioUrl);
      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        return undefined;
      }

      return parsedUrl.toString();
    } catch {
      return undefined;
    }
  })();

  return {
    term: entry.term.trim(),
    ipa: entry.ipa.trim(),
    zhApprox: entry.zhApprox.trim(),
    meaning: entry.meaning.trim(),
    breakdown: entry.breakdown.map((item) => item.trim()),
    notes: entry.notes?.trim() || undefined,
    audioUrl: safeAudioUrl,
    aliases: aliases.length > 0 ? aliases : undefined,
  };
};

const buildInstructions = () =>
  [
    "你是一个技术词发音助手，负责生成结构化的技术词条数据。",
    "这是技术词查询，不是通用词典查询。",
    "只处理与技术相关的词汇，例如编程语言、框架、库、数据库、中间件、云原生、AI、安全、网络协议、操作系统、硬件、工程工具等。",
    "如果查询词不是技术相关术语，或者看起来像乱码、随机字符串、无意义拼写，请返回 valid=false，并在 rejectionReason 中用中文说明原因。",
    "如果查询词是有效技术术语，请返回 valid=true，并完整填写 entry。",
    "term 保持为查询词的标准写法。",
    "ipa 使用常见的美式英语音标写法。",
    "zhApprox 使用简短的中文近似读音。",
    "meaning 用一到三句中文解释这个词是什么、做什么，控制在简洁可读的范围内，不要写成长篇百科。",
    "breakdown 用于输出便于跟读的分段发音提示。",
    "notes 用一到两句简短中文说明重音、连读或常见误读；如果没有合适内容，返回 null。",
    "audioUrl 只有在你非常确定它是有效公开链接时才填写，否则返回 null。",
    "aliases 在没有合适别名时返回空数组 []。",
    "返回结果必须严格符合给定 JSON 结构，不要输出额外说明。",
  ].join("\n");

const parseGeneratedEntry = (text: string) => {
  const raw = JSON.parse(text) as unknown;

  const normalizedEnvelope = (() => {
    if (raw && typeof raw === "object" && "valid" in raw) {
      const candidate = raw as Record<string, unknown>;
      const hasLegacyEntryFields =
        "term" in candidate &&
        "ipa" in candidate &&
        "zhApprox" in candidate &&
        "meaning" in candidate &&
        "breakdown" in candidate;

      return {
        valid: candidate.valid,
        rejectionReason:
          typeof candidate.rejectionReason === "string" ? candidate.rejectionReason : null,
        entry:
          candidate.entry ??
          (hasLegacyEntryFields
            ? {
                term: candidate.term,
                ipa: candidate.ipa,
                zhApprox: candidate.zhApprox,
                meaning: candidate.meaning,
                breakdown: candidate.breakdown,
                notes: candidate.notes ?? null,
                audioUrl: candidate.audioUrl ?? null,
                aliases: candidate.aliases ?? [],
              }
            : null),
      };
    }

    const legacyEntry = generatedPronunciationSchema.parse(raw);
    return {
      valid: true,
      rejectionReason: null,
      entry: legacyEntry,
    };
  })();

  const parsed = generatedPronunciationEnvelopeSchema.parse(normalizedEnvelope);

  if (!parsed.valid || !parsed.entry) {
    throw new Error(parsed.rejectionReason ?? "该查询词不是可生成的技术词条");
  }

  return normalizeGeneratedEntry(parsed.entry);
};

const generateWithResponsesApi = async (
  client: OpenAI,
  model: string,
  query: string,
  options: GeneratePronunciationOptions,
) => {
  const stream = await client.responses.create({
    model,
    stream: true,
    temperature: 0.2,
    text: {
      format: zodTextFormat(
        generatedPronunciationEnvelopeSchema,
        "technical_pronunciation_entry",
      ),
    },
    instructions: buildInstructions(),
    input: `请判断并处理这个技术词查询：${query}`,
  });

  let accumulatedText = "";

  for await (const event of stream) {
    if (event.type === "response.output_text.delta") {
      accumulatedText += event.delta;
      await options.onDelta?.(event.delta);
    }
  }

  if (!accumulatedText.trim()) {
    throw new Error("AI 返回了空结果");
  }

  return parseGeneratedEntry(accumulatedText);
};

const toDeltaText = (content?: string | Array<{ type?: string; text?: string }> | null) => {
  if (!content) {
    return "";
  }

  if (typeof content === "string") {
    return content;
  }

  return content
    .filter((item) => item.type === "text" && typeof item.text === "string")
    .map((item) => item.text)
    .join("");
};

const generateWithChatCompletionsApi = async (
  client: OpenAI,
  model: string,
  query: string,
  options: GeneratePronunciationOptions,
) => {
  const stream = await client.chat.completions.create({
    model,
    stream: true,
    temperature: 0.2,
    response_format: {
      type: "json_object",
    },
    messages: [
      {
        role: "system",
        content: buildInstructions(),
      },
      {
        role: "user",
        content: `请判断并处理这个技术词查询：${query}`,
      },
    ],
  });

  let accumulatedText = "";

  for await (const chunk of stream) {
    const delta = toDeltaText(chunk.choices[0]?.delta?.content);
    if (!delta) {
      continue;
    }

    accumulatedText += delta;
    await options.onDelta?.(delta);
  }

  if (!accumulatedText.trim()) {
    throw new Error("AI 返回了空结果");
  }

  return parseGeneratedEntry(accumulatedText);
};

export const generatePronunciationWithAI = async (
  env: Pick<ApiCoreEnv, "AI_PROVIDER" | "AI_API_KEY" | "AI_BASE_URL" | "AI_MODEL">,
  query: string,
  options: GeneratePronunciationOptions = {},
): Promise<PronunciationEntry> => {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) {
    throw new Error("查询词不能为空");
  }

  const config = resolveAiConfig(env);
  const client = toClient(config);

  if (config.protocol === "responses") {
    return generateWithResponsesApi(client, config.model, normalizedQuery, options);
  }

  return generateWithChatCompletionsApi(client, config.model, normalizedQuery, options);
};
