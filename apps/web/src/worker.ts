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

type PronunciationEntry = {
  term: string;
  ipa: string;
  zhApprox: string;
  meaning?: string;
  breakdown: string[];
  notes?: string;
  audioUrl?: string;
  aliases?: string[];
};

type PronunciationLookupResponse = {
  term: string;
  data: PronunciationEntry | null;
  message: string;
};

type PronunciationsResponse = {
  query: string;
  total: number;
  data: PronunciationEntry[];
  message: string;
};

const SITE_NAME = "HowDoYouSay";
const DEFAULT_DESCRIPTION =
  "HowDoYouSay 是一个面向开发者的技术词发音查询工具，提供 IPA、中文近似读音、发音拆解、热门词与 AI 自动补全。";

const serveIndex = (request: Request, env: Env): Promise<Response> => {
  const url = new URL(request.url);
  url.pathname = "/index.html";
  return env.ASSETS.fetch(new Request(url.toString(), request));
};

const shouldProxyToApi = (pathname: string): boolean =>
  pathname.startsWith("/api/") || pathname === "/api" || pathname === "/healthz" || pathname === "/readyz";

const buildProxyInit = (request: Request): RequestInit => {
  const headers = new Headers(request.headers);
  headers.delete("host");

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: request.redirect,
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = request.body;
  }

  return init;
};

const fetchApi = (request: Request, env: Env, pathWithSearch: string): Promise<Response> => {
  const init = buildProxyInit(request);

  if (env.API_EDGE) {
    return env.API_EDGE.fetch(new Request(`https://api-edge.internal${pathWithSearch}`, init));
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

  return fetch(new Request(`${apiOrigin}${pathWithSearch}`, init));
};

const proxyToApi = (request: Request, env: Env): Promise<Response> => {
  const targetUrl = new URL(request.url);
  return fetchApi(request, env, `${targetUrl.pathname}${targetUrl.search}`);
};

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const injectOrReplaceMetaTag = (
  html: string,
  selectorPattern: RegExp,
  replacement: string,
) => (selectorPattern.test(html) ? html.replace(selectorPattern, replacement) : html.replace("</head>", `  ${replacement}\n  </head>`));

const applySeoToHtml = (
  html: string,
  requestUrl: URL,
  entry: PronunciationEntry | null,
  term: string | null,
) => {
  const canonicalPath = term ? `/terms/${encodeURIComponent(term)}` : requestUrl.pathname;
  const canonicalUrl = new URL(canonicalPath, requestUrl.origin).toString();
  const title = entry
    ? `${entry.term} 发音、IPA 与词义解释 | ${SITE_NAME}`
    : term
      ? `${term} 发音查询 | ${SITE_NAME}`
      : `${SITE_NAME} | 技术词发音查询与 IPA 检索`;
  const description = entry
    ? `${entry.term} 的 IPA 是 ${entry.ipa}，中文近似读音为 ${entry.zhApprox}。${entry.meaning ?? ""}`.trim()
    : term
      ? `查看 ${term} 的技术词发音、IPA、中文近似读音和词义解释。`
      : DEFAULT_DESCRIPTION;
  const ogImageUrl = new URL("/og-cover.svg", requestUrl.origin).toString();
  const structuredData = entry
    ? {
        "@context": "https://schema.org",
        "@type": "DefinedTerm",
        name: entry.term,
        description: entry.meaning ?? description,
        termCode: entry.ipa,
        inDefinedTermSet: new URL("/terms", requestUrl.origin).toString(),
      }
    : {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: SITE_NAME,
        url: requestUrl.origin,
      };

  let nextHtml = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(ogImageUrl)}" />`,
  );
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
  );
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<meta\s+name="twitter:card"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:card" content="summary_large_image" />`,
  );
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  );
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />`,
  );
  nextHtml = injectOrReplaceMetaTag(
    nextHtml,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
  );

  if (!/<meta\s+property="og:url"/i.test(nextHtml)) {
    nextHtml = nextHtml.replace(
      "</head>",
      `  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />\n  </head>`,
    );
  }

  if (!/<meta\s+name="twitter:title"/i.test(nextHtml)) {
    nextHtml = nextHtml.replace(
      "</head>",
      `  <meta name="twitter:title" content="${escapeHtml(title)}" />\n  <meta name="twitter:description" content="${escapeHtml(description)}" />\n  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}" />\n  </head>`,
    );
  }

  const structuredDataJson = JSON.stringify(structuredData).replaceAll("</script>", "<\\/script>");
  const structuredDataTag = `<script id="worker-seo-structured-data" type="application/ld+json">${structuredDataJson}</script>`;

  if (/<script id="worker-seo-structured-data"[\s\S]*?<\/script>/i.test(nextHtml)) {
    nextHtml = nextHtml.replace(
      /<script id="worker-seo-structured-data"[\s\S]*?<\/script>/i,
      structuredDataTag,
    );
  } else {
    nextHtml = nextHtml.replace("</head>", `  ${structuredDataTag}\n  </head>`);
  }

  return nextHtml;
};

const getSeoTermFromPath = (pathname: string) => {
  const match = pathname.match(/^\/terms\/([^/]+)$/);
  if (!match) {
    return null;
  }

  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
};

const fetchPronunciationForSeo = async (
  request: Request,
  env: Env,
  term: string,
): Promise<PronunciationEntry | null> => {
  const response = await fetchApi(
    request,
    env,
    `/api/pronunciations/item?q=${encodeURIComponent(term)}`,
  );

  if (!response.ok) {
    return null;
  }

  const payload = (await response.json()) as PronunciationLookupResponse;
  return payload.data ?? null;
};

const buildSitemapXml = (requestUrl: URL, entries: PronunciationEntry[]) => {
  const now = new Date().toISOString();
  const urls = [
    {
      loc: new URL("/", requestUrl.origin).toString(),
      changefreq: "daily",
      priority: "1.0",
    },
    {
      loc: new URL("/terms", requestUrl.origin).toString(),
      changefreq: "daily",
      priority: "0.9",
    },
    ...entries.map((entry) => ({
      loc: new URL(`/terms/${encodeURIComponent(entry.term)}`, requestUrl.origin).toString(),
      changefreq: "weekly",
      priority: "0.8",
    })),
  ];

  const body = urls
    .map(
      (item) => `  <url>
    <loc>${escapeHtml(item.loc)}</loc>
    <lastmod>${now}</lastmod>
    <changefreq>${item.changefreq}</changefreq>
    <priority>${item.priority}</priority>
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`;
};

const serveDynamicSitemap = async (request: Request, env: Env) => {
  const response = await fetchApi(request, env, "/api/pronunciations");

  if (!response.ok) {
    return new Response("无法生成 sitemap", { status: 502 });
  }

  const payload = (await response.json()) as PronunciationsResponse;
  const requestUrl = new URL(request.url);
  const body = buildSitemapXml(requestUrl, payload.data);
  const lastModified = new Date().toUTCString();

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Last-Modified": lastModified,
    },
  });
};

const serveIndexWithSeo = async (
  request: Request,
  env: Env,
  entry: PronunciationEntry | null,
  term: string | null,
) => {
  const response = await serveIndex(request, env);
  const html = await response.text();
  const requestUrl = new URL(request.url);
  const rewrittenHtml = applySeoToHtml(html, requestUrl, entry, term);
  const headers = new Headers(response.headers);
  headers.set("Content-Type", "text/html; charset=utf-8");
  return new Response(rewrittenHtml, {
    status: response.status,
    headers,
  });
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (shouldProxyToApi(url.pathname)) {
      return proxyToApi(request, env);
    }

    if ((request.method === "GET" || request.method === "HEAD") && url.pathname === "/sitemap.xml") {
      return serveDynamicSitemap(request, env);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return env.ASSETS.fetch(request);
    }

    const acceptsHtml = request.headers.get("Accept")?.includes("text/html");

    if (acceptsHtml && url.pathname === "/terms" && url.searchParams.get("q")?.trim()) {
      const redirectedUrl = new URL(`/terms/${encodeURIComponent(url.searchParams.get("q")!.trim())}`, url.origin);
      return Response.redirect(redirectedUrl.toString(), 302);
    }

    const pathname = url.pathname;
    const response = await env.ASSETS.fetch(request);

    if (response.status !== 404) {
      return response;
    }

    const isFileRequest = pathname.includes(".");
    if (isFileRequest || !acceptsHtml) {
      return response;
    }

    const seoTerm = getSeoTermFromPath(pathname);
    if (seoTerm) {
      const entry = await fetchPronunciationForSeo(request, env, seoTerm);
      return serveIndexWithSeo(request, env, entry, seoTerm);
    }

    return serveIndexWithSeo(request, env, null, null);
  },
};
