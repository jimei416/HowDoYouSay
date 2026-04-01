import { Redis } from "@upstash/redis";
import type { HotTermEventType, HotTermScore } from "./types.js";

const HOT_TERMS_KEY_PREFIX = "hot:terms:";
const HOT_TERMS_KEY_TTL_SECONDS = 8 * 24 * 60 * 60;
const DEFAULT_DAYS_WINDOW = 7;
const DEFAULT_DECAY_FACTOR = 0.85;

const EVENT_WEIGHTS: Record<HotTermEventType, number> = {
  click: 3,
  search: 2,
  expose: 1,
  play: 1.5,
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

export const createHotTermsService = (redis: Redis) => {
  const recordHotTermEvent = async (
    term: string,
    eventType: HotTermEventType,
  ): Promise<void> => {
    const normalizedTerm = term.trim().slice(0, 120);
    if (!normalizedTerm) {
      return;
    }

    const weight = EVENT_WEIGHTS[eventType];
    const todayKey = toRedisKey(getDateKeyByOffset(0));

    await redis.zincrby(todayKey, weight, normalizedTerm);
    await redis.expire(todayKey, HOT_TERMS_KEY_TTL_SECONDS);
  };

  const recordHotTermEvents = async (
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

    await Promise.all(
      normalizedTerms.map((term) => redis.zincrby(todayKey, weight, term)),
    );
    await redis.expire(todayKey, HOT_TERMS_KEY_TTL_SECONDS);
  };

  const getHotTerms = async (limit = 10): Promise<HotTermScore[]> => {
    const safeLimit = Number.isFinite(limit) ? Math.floor(limit) : 10;
    const normalizedLimit = Math.min(Math.max(safeLimit, 1), 50);
    const samplePerDay = Math.max(normalizedLimit * 10, 50);
    const aggregatedScores = new Map<string, number>();

    for (let daysOffset = 0; daysOffset < DEFAULT_DAYS_WINDOW; daysOffset += 1) {
      const key = toRedisKey(getDateKeyByOffset(daysOffset));
      const dailyEntries = await redis.zrange<string[]>(
        key,
        0,
        samplePerDay - 1,
        {
          rev: true,
          withScores: true,
        },
      );
      const decayWeight = Math.pow(DEFAULT_DECAY_FACTOR, daysOffset);

      for (let index = 0; index < dailyEntries.length; index += 2) {
        const term = dailyEntries[index];
        const score = Number(dailyEntries[index + 1]);

        if (!term || Number.isNaN(score)) {
          continue;
        }

        const previousScore = aggregatedScores.get(term) ?? 0;
        aggregatedScores.set(term, previousScore + score * decayWeight);
      }
    }

    return [...aggregatedScores.entries()]
      .map(([term, score]) => ({ term, score: Number(score.toFixed(4)) }))
      .sort((left, right) => right.score - left.score)
      .slice(0, normalizedLimit);
  };

  const pingRedis = async (): Promise<string> => {
    const response = await redis.ping();
    return typeof response === "string" ? response : "PONG";
  };

  return {
    getHotTerms,
    pingRedis,
    recordHotTermEvent,
    recordHotTermEvents,
  };
};
