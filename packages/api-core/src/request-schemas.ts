import { z } from "zod";
import { TERM_QUERY_MAX_LENGTH } from "./types.js";

export const pronunciationsQuerySchema = z.object({
  q: z
    .string()
    .max(TERM_QUERY_MAX_LENGTH, `q 长度不能超过 ${TERM_QUERY_MAX_LENGTH}`)
    .optional()
    .transform((value) => value ?? ""),
});

export const pronunciationGenerationQuerySchema = z.object({
  q: z
    .string({ error: "q 必填" })
    .trim()
    .min(1, "q 必填")
    .max(TERM_QUERY_MAX_LENGTH, `q 长度不能超过 ${TERM_QUERY_MAX_LENGTH}`),
});

export const hotTermsQuerySchema = z.object({
  limit: z.coerce
    .number({ error: "limit 必须是数字" })
    .int("limit 必须是整数")
    .min(1, "limit 不能小于 1")
    .max(50, "limit 不能大于 50")
    .default(10),
});

export const hotTermEventTypeSchema = z.enum(
  ["search", "click", "expose", "play"],
  {
    error: "eventType 必须是 search、click、expose、play 之一",
  },
);

export const hotTermEventBodySchema = z.object({
  term: z
    .string({ error: "term 必填" })
    .trim()
    .min(1, "term 必填")
    .max(TERM_QUERY_MAX_LENGTH, `term 长度不能超过 ${TERM_QUERY_MAX_LENGTH}`),
  eventType: hotTermEventTypeSchema,
});

export const formatZodIssues = (issues: z.core.$ZodIssue[]): string => {
  const firstIssue = issues[0];
  if (!firstIssue) {
    return "请求参数不合法";
  }

  return firstIssue.message;
};

export const formatZodIssueDetails = (
  issues: z.core.$ZodIssue[],
): Array<{ path: string; message: string }> =>
  issues.map((issue) => ({
    path: issue.path.length > 0 ? issue.path.join(".") : "根节点",
    message: issue.message,
  }));
