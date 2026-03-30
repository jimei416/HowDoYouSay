import type {
  HotTermEventType,
  HotTermsResponse,
  PronunciationsResponse,
} from "@/lib/types";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message) {
        message = payload.message;
      }
    } catch {
      // Ignore JSON parsing errors and keep the fallback message.
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
}

export function getPronunciations(query: string): Promise<PronunciationsResponse> {
  const search = new URLSearchParams();

  if (query.trim()) {
    search.set("q", query.trim());
  }

  const path = search.size ? `/api/pronunciations?${search.toString()}` : "/api/pronunciations";
  return requestJson<PronunciationsResponse>(path);
}

export function getHotTerms(limit = 10): Promise<HotTermsResponse> {
  return requestJson<HotTermsResponse>(`/api/hot-terms?limit=${limit}`);
}

export function recordHotTermEvent(term: string, eventType: HotTermEventType): Promise<void> {
  return requestJson("/api/hot-terms/event", {
    method: "POST",
    body: JSON.stringify({ term, eventType }),
  });
}
