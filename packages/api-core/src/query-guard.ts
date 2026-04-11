const repeatedCharPattern = /(.)\1{4,}/u;
const cjkPattern = /[\u3400-\u9fff]/u;

const countMatches = (text: string, pattern: RegExp) => text.match(pattern)?.length ?? 0;

export const getMeaninglessQueryReason = (query: string): string | null => {
  const normalized = query.trim();
  if (!normalized) {
    return "查询词不能为空";
  }

  const compact = normalized.replace(/\s+/g, "");
  if (!compact) {
    return "查询词不能为空";
  }

  if (!/[\p{L}\p{N}]/u.test(compact)) {
    return "请输入有意义的技术词，不要只输入符号或空白字符";
  }

  if (repeatedCharPattern.test(compact)) {
    return "输入内容看起来像无意义的重复字符，请换一个技术词再试";
  }

  const allowedNoise = compact.replace(/[\p{L}\p{N}.+#/_-]/gu, "");
  if (allowedNoise.length / compact.length > 0.2) {
    return "输入内容包含过多异常字符，请确认后再试";
  }

  if (cjkPattern.test(compact)) {
    return null;
  }

  const letters = countMatches(compact, /[a-z]/gi);
  const digits = countMatches(compact, /\d/g);
  const vowels = countMatches(compact, /[aeiou]/gi);
  const symbolCount = compact.length - letters - digits;

  if (letters === 0 && digits > 4) {
    return "输入内容看起来不像技术词，请换一个更明确的术语";
  }

  if (compact.length >= 6 && letters >= 5 && digits === 0 && vowels === 0) {
    return "输入内容看起来像无意义乱码，请换一个真实的技术词";
  }

  if (symbolCount > 0 && symbolCount / compact.length > 0.35) {
    return "输入内容包含过多分隔符或特殊字符，请简化后再试";
  }

  return null;
};
