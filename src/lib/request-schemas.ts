import { z } from "zod";

export const pronunciationsQuerySchema = z.object({
  q: z
    .string()
    .optional()
    .transform((value) => value ?? ""),
});

export const hotTermsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const hotTermEventTypeSchema = z.enum([
  "search",
  "click",
  "expose",
  "play",
]);

export const hotTermEventBodySchema = z.object({
  term: z
    .string({ error: "term is required" })
    .trim()
    .min(1, "term is required")
    .max(120, "term is too long"),
  eventType: hotTermEventTypeSchema,
});

export function formatZodIssues(issues: z.core.$ZodIssue[]): string {
  const firstIssue = issues[0];
  if (!firstIssue) {
    return "invalid request";
  }

  return firstIssue.message;
}
