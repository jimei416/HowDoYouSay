import type {
  HotTermEventType,
  HotTermsResponse,
  PronunciationStreamEvent,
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

type StreamPronunciationHandlers = {
  onEvent: (event: PronunciationStreamEvent) => void;
};

export async function streamPronunciationGeneration(
  query: string,
  handlers: StreamPronunciationHandlers,
): Promise<void> {
  const search = new URLSearchParams({ q: query.trim() });
  const response = await fetch(`${API_BASE_URL}/api/pronunciations/stream?${search.toString()}`, {
    headers: {
      Accept: "text/event-stream",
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

  if (!response.body) {
    throw new Error("浏览器未返回可读取的流");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const emitBlocks = () => {
    const blocks = buffer.split("\n\n");
    buffer = blocks.pop() ?? "";

    for (const block of blocks) {
      const lines = block.split("\n");
      const eventLine = lines.find((line) => line.startsWith("event: "));
      const dataLine = lines.find((line) => line.startsWith("data: "));

      if (!eventLine || !dataLine) {
        continue;
      }

      handlers.onEvent({
        event: eventLine.slice("event: ".length) as PronunciationStreamEvent["event"],
        data: JSON.parse(dataLine.slice("data: ".length)) as PronunciationStreamEvent["data"],
      } as PronunciationStreamEvent);
    }
  };

  while (true) {
    const { done, value } = await reader.read();

    if (done) {
      break;
    }

    buffer += decoder.decode(value, { stream: true });
    emitBlocks();
  }

  buffer += decoder.decode();
  if (buffer.trim()) {
    buffer = `${buffer}\n\n`;
    emitBlocks();
  }
}
