export type PronunciationEntry = {
  term: string;
  ipa: string;
  zhApprox: string;
  breakdown: string[];
  notes?: string;
  audioUrl?: string;
  aliases?: string[];
};
