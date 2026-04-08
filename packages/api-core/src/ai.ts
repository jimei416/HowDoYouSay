import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import type { ApiCoreEnv, PronunciationEntry } from "./types.js";

const generatedPronunciationSchema = z.object({
  term: z.string().trim().min(1).max(120),
  ipa: z.string().trim().min(1).max(120),
  zhApprox: z.string().trim().min(1).max(120),
  breakdown: z.array(z.string().trim().min(1).max(80)).min(1).max(8),
  notes: z.string().trim().min(1).max(400).nullable(),
  audioUrl: z.string().trim().min(1).max(500).nullable(),
  aliases: z.array(z.string().trim().min(1).max(120)).max(8),
});

type GeneratePronunciationOptions = {
  onDelta?: (delta: string) => Promise<void> | void;
};

type ResolvedAiConfig = {
  provider: string;
  apiKey?: string;
  baseURL?: string;
  model: string;
};

const DEFAULT_OPENAI_MODEL = "gpt-5.4";
const DEFAULT_NVIDIA_MODEL = "moonshotai/kimi-k2-instruct";
const DEFAULT_GENERIC_MODEL = "gpt-4o-mini";

const trimToUndefined = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

const resolveAiConfig = (
  env: Pick<
    ApiCoreEnv,
    | "AI_PROVIDER"
    | "AI_API_KEY"
    | "AI_BASE_URL"
    | "AI_MODEL"
    | "OPENAI_API_KEY"
    | "OPENAI_BASE_URL"
    | "OPENAI_MODEL"
  >,
): ResolvedAiConfig => {
  const provider = trimToUndefined(env.AI_PROVIDER)?.toLowerCase() ?? "openai";
  const apiKey = trimToUndefined(env.AI_API_KEY) ?? trimToUndefined(env.OPENAI_API_KEY);
  const baseURL =
    trimToUndefined(env.AI_BASE_URL) ?? trimToUndefined(env.OPENAI_BASE_URL);

  const model =
    trimToUndefined(env.AI_MODEL) ??
    trimToUndefined(env.OPENAI_MODEL) ??
    (provider === "nvidia"
      ? DEFAULT_NVIDIA_MODEL
      : provider === "openai"
        ? DEFAULT_OPENAI_MODEL
        : DEFAULT_GENERIC_MODEL);

  return {
    provider,
    apiKey,
    baseURL,
    model,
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
    .filter(
      (item, index, collection) => item && collection.indexOf(item) === index,
    );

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
    breakdown: entry.breakdown.map((item) => item.trim()),
    notes: entry.notes?.trim() || undefined,
    audioUrl: safeAudioUrl,
    aliases: aliases.length > 0 ? aliases : undefined,
  };
};

const buildInstructions = () =>
  [
    "你是一个技术词发音助手，负责生成结构化的发音词条数据。",
    "请返回简洁、适合前端展示、适合写入词库的数据。",
    "term 保持为查询词的标准写法。",
    "ipa 使用常见的美式英语音标写法。",
    "zhApprox 使用简短的中文近似读音。",
    "breakdown 用于输出便于跟读的分段发音提示。",
    "notes 用一到两句简短中文说明重音、连读或常见误读；如果没有合适内容，返回 null。",
    "audioUrl 只有在你非常确定它是有效公开链接时才填写，否则返回 null。",
    "aliases 在没有合适别名时返回空数组 []。",
    "返回结果必须严格符合给定的 JSON 结构，不要输出额外说明。",
  ].join("\n");

const parseGeneratedEntry = (text: string) =>
  normalizeGeneratedEntry(
    generatedPronunciationSchema.parse(JSON.parse(text)),
  );

const generateWithResponsesApi = async (
  client: OpenAI,
  model: string,
  query: string,
  options: GeneratePronunciationOptions,
) => {
  const stream = await client.responses.create({
    model,
    stream: true,
    temperature: 0.3,
    text: {
      format: zodTextFormat(
        generatedPronunciationSchema,
        "pronunciation_entry",
      ),
    },
    instructions: buildInstructions(),
    input: `请为这个技术词生成发音数据：${query}`,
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

const toDeltaText = (
  content?: string | Array<{ type?: string; text?: string }> | null,
) => {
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
    temperature: 0.3,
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
        content: `请为这个技术词生成发音数据：${query}`,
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
  env: Pick<
    ApiCoreEnv,
    | "AI_PROVIDER"
    | "AI_API_KEY"
    | "AI_BASE_URL"
    | "AI_MODEL"
    | "OPENAI_API_KEY"
    | "OPENAI_BASE_URL"
    | "OPENAI_MODEL"
  >,
  query: string,
  options: GeneratePronunciationOptions = {},
): Promise<PronunciationEntry> => {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) {
    throw new Error("查询词不能为空");
  }

  const config = resolveAiConfig(env);
  if (!config.apiKey) {
    throw new Error("缺少 AI_API_KEY 或 OPENAI_API_KEY，暂时无法自动生成发音数据");
  }

  const client = toClient(config);

  if (config.provider === "openai") {
    return generateWithResponsesApi(client, config.model, normalizedQuery, options);
  }

  return generateWithChatCompletionsApi(
    client,
    config.model,
    normalizedQuery,
    options,
  );
};
