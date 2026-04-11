import type {
  HotTermEventType,
  HotTermsResponse,
  PronunciationLookupResponse,
  PronunciationStreamEvent,
  PronunciationsResponse,
} from "@/lib/types";

const requestJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `请求失败，状态码：${response.status}`;

    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message) {
        message = payload.message;
      }
    } catch {
      // 忽略 JSON 解析失败，保留兜底错误信息。
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
};

export const getPronunciations = (
  query: string,
): Promise<PronunciationsResponse> => {
  const search = new URLSearchParams();

  if (query.trim()) {
    search.set("q", query.trim());
  }

  const path = search.size
    ? `/api/pronunciations?${search.toString()}`
    : "/api/pronunciations";
  return requestJson<PronunciationsResponse>(path);
};

export const getPronunciationByTerm = (
  term: string,
): Promise<PronunciationLookupResponse> => {
  const search = new URLSearchParams({ q: term.trim() });
  return requestJson<PronunciationLookupResponse>(`/api/pronunciations/item?${search.toString()}`);
};

export const getHotTerms = (limit = 10): Promise<HotTermsResponse> =>
  requestJson<HotTermsResponse>(`/api/hot-terms?limit=${limit}`);

export const recordHotTermEvent = (
  term: string,
  eventType: HotTermEventType,
): Promise<void> =>
  requestJson("/api/hot-terms/event", {
    method: "POST",
    body: JSON.stringify({ term, eventType }),
  });

type StreamPronunciationHandlers = {
  onEvent: (event: PronunciationStreamEvent) => void;
};

export const streamPronunciationGeneration = async (
  query: string,
  handlers: StreamPronunciationHandlers,
): Promise<void> => {
  const search = new URLSearchParams({ q: query.trim() });
  const response = await fetch(`/api/pronunciations/stream?${search.toString()}`, {
    headers: {
      Accept: "text/event-stream",
    },
  });

  if (!response.ok) {
    let message = `请求失败，状态码：${response.status}`;

    try {
      const payload = (await response.json()) as { message?: string };
      if (payload.message) {
        message = payload.message;
      }
    } catch {
      // 忽略 JSON 解析失败，保留兜底错误信息。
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
};
