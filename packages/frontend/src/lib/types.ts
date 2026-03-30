export type PronunciationEntry = {
  term: string;
  ipa: string;
  zhApprox: string;
  breakdown: string[];
  notes?: string;
  audioUrl?: string;
  aliases?: string[];
};

export type PronunciationsResponse = {
  query: string;
  total: number;
  data: PronunciationEntry[];
};

export type HotTermScore = {
  term: string;
  score: number;
};

export type HotTermsResponse = {
  total: number;
  data: HotTermScore[];
};

export type HotTermEventType = "search" | "click" | "expose" | "play";
