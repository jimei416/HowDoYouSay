type AssetFetcher = {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
};

type ServiceFetcher = {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
};

type Env = {
  ASSETS: AssetFetcher;
  API_EDGE?: ServiceFetcher;
  API_ORIGIN?: string;
};

const serveIndex = (request: Request, env: Env): Promise<Response> => {
  const url = new URL(request.url);
  url.pathname = "/index.html";
  return env.ASSETS.fetch(new Request(url.toString(), request));
};

const shouldProxyToApi = (pathname: string): boolean =>
  pathname.startsWith("/api/") ||
  pathname === "/api" ||
  pathname === "/healthz" ||
  pathname === "/readyz";

const proxyToApi = (request: Request, env: Env): Promise<Response> => {
  const targetUrl = new URL(request.url);
  const headers = new Headers(request.headers);

  // Let Cloudflare derive the correct upstream host from the target URL.
  headers.delete("host");

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: request.redirect,
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  if (env.API_EDGE) {
    return env.API_EDGE.fetch(
      new Request(`https://api-edge.internal${targetUrl.pathname}${targetUrl.search}`, init),
    );
  }

  const apiOrigin = env.API_ORIGIN?.replace(/\/$/, "");
  if (!apiOrigin) {
    return Promise.resolve(
      new Response(
        JSON.stringify({
          code: 503001,
          message: "未配置可用的 API 上游",
        }),
        {
          status: 503,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
          },
        },
      ),
    );
  }

  return fetch(new Request(`${apiOrigin}${targetUrl.pathname}${targetUrl.search}`, init));
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (shouldProxyToApi(url.pathname)) {
      return proxyToApi(request, env);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return env.ASSETS.fetch(request);
    }

    const pathname = url.pathname;
    const response = await env.ASSETS.fetch(request);

    if (response.status !== 404) {
      return response;
    }

    const isFileRequest = pathname.includes(".");
    const acceptsHtml = request.headers.get("Accept")?.includes("text/html");

    if (isFileRequest || !acceptsHtml) {
      return response;
    }

    return serveIndex(request, env);
  },
};
