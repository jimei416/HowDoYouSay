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

const toClient = (
  env: Pick<ApiCoreEnv, "OPENAI_API_KEY" | "OPENAI_BASE_URL">,
) =>
  new OpenAI({
    apiKey: env.OPENAI_API_KEY,
    ...(env.OPENAI_BASE_URL?.trim()
      ? { baseURL: env.OPENAI_BASE_URL.trim() }
      : {}),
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

export const generatePronunciationWithAI = async (
  env: Pick<ApiCoreEnv, "OPENAI_API_KEY" | "OPENAI_BASE_URL" | "OPENAI_MODEL">,
  query: string,
  options: GeneratePronunciationOptions = {},
): Promise<PronunciationEntry> => {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) {
    throw new Error("查询词不能为空");
  }
  if (!env.OPENAI_API_KEY) {
    throw new Error("缺少 OPENAI_API_KEY，暂时无法自动生成发音数据");
  }

  const client = toClient(env);
  const stream = await client.responses.create({
    model: env.OPENAI_MODEL ?? "gpt-5.4",
    stream: true,
    temperature: 0.3,
    text: {
      format: zodTextFormat(
        generatedPronunciationSchema,
        "pronunciation_entry",
      ),
    },
    instructions: [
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
    ].join("\n"),
    input: `请为这个技术词生成发音数据：${normalizedQuery}`,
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

  return normalizeGeneratedEntry(
    generatedPronunciationSchema.parse(JSON.parse(accumulatedText)),
  );
};
