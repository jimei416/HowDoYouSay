import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import type { PronunciationEntry } from "../data/pronunciations.js";

const GENERATED_NOTES_MAX_LENGTH = 400;
const GENERATED_TERM_MAX_LENGTH = 120;
const GENERATED_ALIAS_MAX_LENGTH = 120;
const GENERATED_BREAKDOWN_ITEM_MAX_LENGTH = 80;
const GENERATED_AUDIO_URL_MAX_LENGTH = 500;

const generatedPronunciationSchema = z.object({
  term: z.string().trim().min(1).max(GENERATED_TERM_MAX_LENGTH),
  ipa: z.string().trim().min(1).max(120),
  zhApprox: z.string().trim().min(1).max(120),
  breakdown: z
    .array(z.string().trim().min(1).max(GENERATED_BREAKDOWN_ITEM_MAX_LENGTH))
    .min(1)
    .max(8),
  notes: z.string().trim().min(1).max(GENERATED_NOTES_MAX_LENGTH).nullable(),
  audioUrl: z
    .string()
    .trim()
    .min(1)
    .max(GENERATED_AUDIO_URL_MAX_LENGTH)
    .nullable(),
  aliases: z
    .array(z.string().trim().min(1).max(GENERATED_ALIAS_MAX_LENGTH))
    .max(8),
});

type GeneratePronunciationOptions = {
  onDelta?: (delta: string) => Promise<void> | void;
};

let openaiClient: OpenAI | null = null;

function getOpenAIClient(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "Missing OPENAI_API_KEY, automatic generation is unavailable",
    );
  }

  const baseURL = process.env.OPENAI_BASE_URL?.trim();

  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey,
      ...(baseURL ? { baseURL } : {}),
    });
  }

  return openaiClient;
}

function normalizeGeneratedEntry(
  entry: z.infer<typeof generatedPronunciationSchema>,
): PronunciationEntry {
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
    aliases: aliases && aliases.length > 0 ? aliases : undefined,
  };
}

export async function generatePronunciationWithAI(
  query: string,
  options: GeneratePronunciationOptions = {},
): Promise<PronunciationEntry> {
  const normalizedQuery = query.trim();
  if (!normalizedQuery) {
    throw new Error("Query must not be empty");
  }

  const client = getOpenAIClient();
  const stream = await client.responses.create({
    model: process.env.OPENAI_MODEL ?? "gpt-5.4",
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
    throw new Error("AI returned an empty result");
  }

  return normalizeGeneratedEntry(
    generatedPronunciationSchema.parse(JSON.parse(accumulatedText)),
  );
}
