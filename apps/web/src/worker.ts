type AssetFetcher = {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
};

type Env = {
  ASSETS: AssetFetcher;
  API_ORIGIN: string;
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
  const apiOrigin = env.API_ORIGIN.replace(/\/$/, "");
  const upstreamUrl = new URL(`${apiOrigin}${targetUrl.pathname}${targetUrl.search}`);

  return fetch(new Request(upstreamUrl.toString(), request));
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
