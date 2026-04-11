import { neon } from "@neondatabase/serverless";
import type { Redis } from "@upstash/redis";
import type { ApiCoreEnv, PronunciationEntry } from "./types.js";

type PronunciationRow = {
  term: string;
  ipa: string;
  zhApprox: string;
  meaning: string | null;
  breakdown: unknown;
  notes: string | null;
  audioUrl: string | null;
  aliases: unknown;
};

type QueryCacheClient = Pick<Redis, "get" | "set" | "del">;

const CACHE_PREFIX = "pronunciations:query:";
const CACHE_TTL_SECONDS = 60;

const getSql = (databaseUrl: string) => neon(databaseUrl);

const toEntry = (row: PronunciationRow): PronunciationEntry => ({
  term: row.term,
  ipa: row.ipa,
  zhApprox: row.zhApprox,
  meaning: row.meaning ?? undefined,
  breakdown: Array.isArray(row.breakdown) ? row.breakdown.map((item) => String(item)) : [],
  notes: row.notes ?? undefined,
  audioUrl: row.audioUrl ?? undefined,
  aliases: Array.isArray(row.aliases) ? row.aliases.map((item) => String(item)) : undefined,
});

const toJson = (value: unknown): string => JSON.stringify(value);

const clearQueryCache = async (
  redis: {
    del: (...keys: string[]) => Promise<unknown>;
  },
  queries: string[],
): Promise<void> => {
  const keys = queries
    .map((query) => query.trim().toLowerCase())
    .filter(Boolean)
    .map((query) => `${CACHE_PREFIX}${query}`);

  if (keys.length === 0) {
    return;
  }

  await redis.del(...keys);
};

export const createPronunciationRepository = (
  env: Pick<ApiCoreEnv, "DATABASE_URL">,
  redis: QueryCacheClient,
) => {
  const sql = getSql(env.DATABASE_URL);

  const queryPronunciations = async (query: string): Promise<PronunciationEntry[]> => {
    const normalizedQuery = query.trim().toLowerCase();
    const cacheKey = `${CACHE_PREFIX}${normalizedQuery}`;

    if (normalizedQuery) {
      const cached = await redis.get(cacheKey);
      if (typeof cached === "string") {
        return JSON.parse(cached) as PronunciationEntry[];
      }
    }

    const rows = (normalizedQuery
      ? await sql`
          SELECT term, ipa, "zhApprox", meaning, breakdown, notes, "audioUrl", aliases
          FROM "Pronunciation"
          WHERE
            term ILIKE ${`%${normalizedQuery}%`}
            OR ipa ILIKE ${`%${normalizedQuery}%`}
            OR "zhApprox" ILIKE ${`%${normalizedQuery}%`}
            OR COALESCE(meaning, '') ILIKE ${`%${normalizedQuery}%`}
            OR COALESCE(notes, '') ILIKE ${`%${normalizedQuery}%`}
          ORDER BY term ASC
        `
      : await sql`
          SELECT term, ipa, "zhApprox", meaning, breakdown, notes, "audioUrl", aliases
          FROM "Pronunciation"
          ORDER BY term ASC
        `) as PronunciationRow[];

    const results = rows.map(toEntry);

    if (normalizedQuery) {
      await redis.set(cacheKey, JSON.stringify(results), {
        ex: CACHE_TTL_SECONDS,
      });
    }

    return results;
  };

  const findPronunciationByExactTerm = async (term: string): Promise<PronunciationEntry | null> => {
    const normalizedTerm = term.trim();
    if (!normalizedTerm) {
      return null;
    }

    const rows = (await sql`
      SELECT term, ipa, "zhApprox", meaning, breakdown, notes, "audioUrl", aliases
      FROM "Pronunciation"
      WHERE LOWER(term) = LOWER(${normalizedTerm})
      LIMIT 1
    `) as PronunciationRow[];

    const row = rows[0];
    return row ? toEntry(row) : null;
  };

  const savePronunciation = async (entry: PronunciationEntry): Promise<PronunciationEntry> => {
    const normalizedEntry: PronunciationEntry = {
      term: entry.term.trim(),
      ipa: entry.ipa.trim(),
      zhApprox: entry.zhApprox.trim(),
      meaning: entry.meaning?.trim() || undefined,
      breakdown: entry.breakdown.map((item) => item.trim()).filter(Boolean),
      notes: entry.notes?.trim() || undefined,
      audioUrl: entry.audioUrl?.trim() || undefined,
      aliases: entry.aliases?.map((item) => item.trim()).filter(Boolean),
    };

    const rows = (await sql`
      INSERT INTO "Pronunciation" (
        term,
        ipa,
        "zhApprox",
        meaning,
        breakdown,
        notes,
        "audioUrl",
        aliases,
        "updatedAt"
      )
      VALUES (
        ${normalizedEntry.term},
        ${normalizedEntry.ipa},
        ${normalizedEntry.zhApprox},
        ${normalizedEntry.meaning ?? null},
        ${toJson(normalizedEntry.breakdown)},
        ${normalizedEntry.notes ?? null},
        ${normalizedEntry.audioUrl ?? null},
        ${normalizedEntry.aliases ? toJson(normalizedEntry.aliases) : null},
        NOW()
      )
      ON CONFLICT (term)
      DO UPDATE SET
        ipa = EXCLUDED.ipa,
        "zhApprox" = EXCLUDED."zhApprox",
        meaning = EXCLUDED.meaning,
        breakdown = EXCLUDED.breakdown,
        notes = EXCLUDED.notes,
        "audioUrl" = EXCLUDED."audioUrl",
        aliases = EXCLUDED.aliases,
        "updatedAt" = NOW()
      RETURNING term, ipa, "zhApprox", meaning, breakdown, notes, "audioUrl", aliases
    `) as PronunciationRow[];

    const saved = rows[0];
    if (!saved) {
      throw new Error("词条保存失败");
    }

    await clearQueryCache(redis, [normalizedEntry.term, ...(normalizedEntry.aliases ?? [])]);

    return toEntry(saved);
  };

  const pingDatabase = async (): Promise<void> => {
    await sql`SELECT 1`;
  };

  return {
    queryPronunciations,
    findPronunciationByExactTerm,
    savePronunciation,
    pingDatabase,
  };
};
