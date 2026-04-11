export const TERM_QUERY_MAX_LENGTH = 60;

export type PronunciationEntry = {
  term: string;
  ipa: string;
  zhApprox: string;
  meaning?: string;
  breakdown: string[];
  notes?: string;
  audioUrl?: string;
  aliases?: string[];
};

export type PronunciationsResponse = {
  query: string;
  total: number;
  data: PronunciationEntry[];
  message: string;
};

export type PronunciationLookupResponse = {
  term: string;
  data: PronunciationEntry | null;
  message: string;
};

export type PronunciationStreamStatus = "generating" | "saving";

export type PronunciationStreamEvent =
  | {
      event: "status";
      data: {
        step: PronunciationStreamStatus;
        query: string;
      };
    }
  | {
      event: "partial";
      data: {
        text: string;
      };
    }
  | {
      event: "result";
      data: {
        entry: PronunciationEntry;
        source: "db" | "ai";
      };
    }
  | {
      event: "saved";
      data: {
        term: string;
      };
    }
  | {
      event: "error";
      data: {
        message: string;
      };
    };

export type HotTermEventType = "search" | "click" | "expose" | "play";

export type HotTermScore = {
  term: string;
  score: number;
};

export type HotTermsResponse = {
  total: number;
  data: HotTermScore[];
  message: string;
};

export type JsonError = {
  code: number;
  message: string;
  details?: unknown;
};

export type AiProvider = "openai" | "zhipu" | "nvidia";

export type ApiCoreEnv = {
  DATABASE_URL: string;
  AI_PROVIDER?: AiProvider;
  AI_API_KEY?: string;
  AI_MODEL?: string;
  AI_BASE_URL?: string;
  UPSTASH_REDIS_REST_URL: string;
  UPSTASH_REDIS_REST_TOKEN: string;
};
