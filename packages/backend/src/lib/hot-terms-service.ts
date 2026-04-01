import { ensureRedisConnected, redis } from "./redis.js";

const HOT_TERMS_KEY_PREFIX = "hot:terms:";
const HOT_TERMS_KEY_TTL_SECONDS = 8 * 24 * 60 * 60;
const DEFAULT_DAYS_WINDOW = 7;
const DEFAULT_DECAY_FACTOR = 0.85;

export type HotTermEventType = "search" | "click" | "expose" | "play";

const EVENT_WEIGHTS: Record<HotTermEventType, number> = {
  click: 3,
  search: 2,
  expose: 1,
  play: 1.5,
};

export type HotTermScore = {
  term: string;
  score: number;
};

const getDateKeyByOffset = (daysOffset: number): string => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysOffset);

  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const toRedisKey = (dateKey: string): string => `${HOT_TERMS_KEY_PREFIX}${dateKey}`;

const parseRedisScorePairs = (
  entries: string[],
): Array<{ term: string; score: number }> => {
  const parsed: Array<{ term: string; score: number }> = [];

  for (let index = 0; index < entries.length; index += 2) {
    const term = entries[index];
    const score = Number(entries[index + 1]);

    if (!term || Number.isNaN(score)) {
      continue;
    }

    parsed.push({ term, score });
  }

  return parsed;
};

export const recordHotTermEvent = async (
  term: string,
  eventType: HotTermEventType,
): Promise<void> => {
  const normalizedTerm = term.trim().slice(0, 120);
  if (!normalizedTerm) {
    return;
  }

  const weight = EVENT_WEIGHTS[eventType];
  const todayKey = toRedisKey(getDateKeyByOffset(0));

  await ensureRedisConnected();
  await redis.zincrby(todayKey, weight, normalizedTerm);
  await redis.expire(todayKey, HOT_TERMS_KEY_TTL_SECONDS);
};

export const recordHotTermEvents = async (
  terms: string[],
  eventType: HotTermEventType,
): Promise<void> => {
  const normalizedTerms = [
    ...new Set(terms.map((term) => term.trim().slice(0, 120)).filter(Boolean)),
  ];
  if (normalizedTerms.length === 0) {
    return;
  }

  const weight = EVENT_WEIGHTS[eventType];
  const todayKey = toRedisKey(getDateKeyByOffset(0));

  await ensureRedisConnected();

  const pipeline = redis.pipeline();
  normalizedTerms.forEach((term) => {
    pipeline.zincrby(todayKey, weight, term);
  });
  pipeline.expire(todayKey, HOT_TERMS_KEY_TTL_SECONDS);
  await pipeline.exec();
};

export const getHotTerms = async (limit = 10): Promise<HotTermScore[]> => {
  const safeLimit = Number.isFinite(limit) ? Math.floor(limit) : 10;
  const normalizedLimit = Math.min(Math.max(safeLimit, 1), 50);
  const samplePerDay = Math.max(normalizedLimit * 10, 50);
  const aggregatedScores = new Map<string, number>();

  await ensureRedisConnected();

  for (let daysOffset = 0; daysOffset < DEFAULT_DAYS_WINDOW; daysOffset += 1) {
    const key = toRedisKey(getDateKeyByOffset(daysOffset));
    const dailyEntries = await redis.zrevrange(
      key,
      0,
      samplePerDay - 1,
      "WITHSCORES",
    );
    const parsedEntries = parseRedisScorePairs(dailyEntries);
    const decayWeight = Math.pow(DEFAULT_DECAY_FACTOR, daysOffset);

    for (const entry of parsedEntries) {
      const previousScore = aggregatedScores.get(entry.term) ?? 0;
      const updatedScore = previousScore + entry.score * decayWeight;
      aggregatedScores.set(entry.term, updatedScore);
    }
  }

  return [...aggregatedScores.entries()]
    .map(([term, score]) => ({ term, score: Number(score.toFixed(4)) }))
    .sort((left, right) => right.score - left.score)
    .slice(0, normalizedLimit);
};
