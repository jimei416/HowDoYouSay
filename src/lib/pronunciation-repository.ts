import { Prisma } from "@prisma/client";
import type { PronunciationEntry } from "../data/pronunciations.js";
import { prisma } from "./prisma.js";
import { ensureRedisConnected, redis } from "./redis.js";

const CACHE_PREFIX = "pronunciations:query:";
const CACHE_TTL_SECONDS = 60;

function toEntry(row: {
  term: string;
  ipa: string;
  zhApprox: string;
  breakdown: Prisma.JsonValue;
  notes: string | null;
  audioUrl: string | null;
  aliases: Prisma.JsonValue | null;
}): PronunciationEntry {
  return {
    term: row.term,
    ipa: row.ipa,
    zhApprox: row.zhApprox,
    breakdown: Array.isArray(row.breakdown)
      ? row.breakdown.map((item) => String(item))
      : [],
    notes: row.notes ?? undefined,
    audioUrl: row.audioUrl ?? undefined,
    aliases: Array.isArray(row.aliases)
      ? row.aliases.map((item) => String(item))
      : undefined,
  };
}

export async function queryPronunciations(
  query: string,
): Promise<PronunciationEntry[]> {
  const normalizedQuery = query.trim().toLowerCase();
  const cacheKey = `${CACHE_PREFIX}${normalizedQuery}`;

  if (normalizedQuery) {
    await ensureRedisConnected();
    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached) as PronunciationEntry[];
    }
  }

  const rows = normalizedQuery
    ? await prisma.pronunciation.findMany({
        where: {
          OR: [
            { term: { contains: normalizedQuery, mode: "insensitive" } },
            { ipa: { contains: normalizedQuery, mode: "insensitive" } },
            { zhApprox: { contains: normalizedQuery, mode: "insensitive" } },
            { notes: { contains: normalizedQuery, mode: "insensitive" } },
          ],
        },
        orderBy: { term: "asc" },
      })
    : await prisma.pronunciation.findMany({ orderBy: { term: "asc" } });

  const results = rows.map(toEntry);

  if (normalizedQuery) {
    await ensureRedisConnected();
    await redis.set(cacheKey, JSON.stringify(results), "EX", CACHE_TTL_SECONDS);
  }

  return results;
}
