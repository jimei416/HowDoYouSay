import { Prisma } from "@prisma/client";
import type { PronunciationEntry } from "../data/pronunciations.js";
import { prisma } from "./prisma.js";
import { ensureRedisConnected, redis } from "./redis.js";

const CACHE_PREFIX = "pronunciations:query:";
const CACHE_TTL_SECONDS = 60;

const toEntry = (row: {
  term: string;
  ipa: string;
  zhApprox: string;
  breakdown: Prisma.JsonValue;
  notes: string | null;
  audioUrl: string | null;
  aliases: Prisma.JsonValue | null;
}): PronunciationEntry => {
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
};

const clearQueryCache = async (queries: string[]): Promise<void> => {
  const keys = queries
    .map((query) => query.trim().toLowerCase())
    .filter(Boolean)
    .map((query) => `${CACHE_PREFIX}${query}`);

  if (keys.length === 0) {
    return;
  }

  await ensureRedisConnected();
  await redis.del(...keys);
};

export const queryPronunciations = async (
  query: string,
): Promise<PronunciationEntry[]> => {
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
};

export const findPronunciationByExactTerm = async (
  term: string,
): Promise<PronunciationEntry | null> => {
  const normalizedTerm = term.trim();
  if (!normalizedTerm) {
    return null;
  }

  const row = await prisma.pronunciation.findFirst({
    where: {
      term: {
        equals: normalizedTerm,
        mode: "insensitive",
      },
    },
  });

  return row ? toEntry(row) : null;
};

export const savePronunciation = async (
  entry: PronunciationEntry,
): Promise<PronunciationEntry> => {
  const normalizedEntry: PronunciationEntry = {
    term: entry.term.trim(),
    ipa: entry.ipa.trim(),
    zhApprox: entry.zhApprox.trim(),
    breakdown: entry.breakdown.map((item) => item.trim()).filter(Boolean),
    notes: entry.notes?.trim() || undefined,
    audioUrl: entry.audioUrl?.trim() || undefined,
    aliases: entry.aliases?.map((item) => item.trim()).filter(Boolean),
  };

  const saved = await prisma.pronunciation.upsert({
    where: { term: normalizedEntry.term },
    update: {
      ipa: normalizedEntry.ipa,
      zhApprox: normalizedEntry.zhApprox,
      breakdown: normalizedEntry.breakdown,
      notes: normalizedEntry.notes ?? null,
      audioUrl: normalizedEntry.audioUrl ?? null,
      aliases: normalizedEntry.aliases ?? Prisma.DbNull,
    },
    create: {
      term: normalizedEntry.term,
      ipa: normalizedEntry.ipa,
      zhApprox: normalizedEntry.zhApprox,
      breakdown: normalizedEntry.breakdown,
      notes: normalizedEntry.notes ?? null,
      audioUrl: normalizedEntry.audioUrl ?? null,
      aliases: normalizedEntry.aliases ?? Prisma.DbNull,
    },
  });

  await clearQueryCache([
    normalizedEntry.term,
    ...(normalizedEntry.aliases ?? []),
  ]);

  return toEntry(saved);
};
