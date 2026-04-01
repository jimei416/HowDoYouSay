import { Redis } from "@upstash/redis";
import { generatePronunciationWithAI } from "./ai.js";
import { createHotTermsService } from "./hot-terms.js";
import { createPronunciationRepository } from "./repository.js";
import type { ApiCoreEnv } from "./types.js";

export const createApiCoreServices = (env: ApiCoreEnv) => {
  const redis = new Redis({
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
  });

  const repository = createPronunciationRepository(env, redis);
  const hotTermsService = createHotTermsService(redis);

  return {
    repository,
    hotTermsService,
    generatePronunciationWithAI: (
      query: string,
      options?: {
        onDelta?: (delta: string) => Promise<void> | void;
      },
    ) => generatePronunciationWithAI(env, query, options),
  };
};
