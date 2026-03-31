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

export type HotTermScore = {
  term: string;
  score: number;
};

export type HotTermsResponse = {
  total: number;
  data: HotTermScore[];
};

export type HotTermEventType = "search" | "click" | "expose" | "play";
