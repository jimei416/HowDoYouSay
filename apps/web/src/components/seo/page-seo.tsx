import { useEffect } from "react";

type PageSeoProps = {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  image?: string;
  structuredData?: Record<string, unknown> | Array<Record<string, unknown>>;
};

const DEFAULT_SITE_NAME = "HowDoYouSay";
const DEFAULT_ORIGIN = "https://howdoyousay.com";
const DEFAULT_IMAGE = "/og-cover.svg";

const getOrigin = () => {
  if (typeof window === "undefined") {
    return DEFAULT_ORIGIN;
  }

  return window.location.origin || DEFAULT_ORIGIN;
};

const upsertMeta = (selector: string, attributes: Record<string, string>, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(selector);

  if (!element) {
    element = document.createElement("meta");
    Object.entries(attributes).forEach(([key, value]) => {
      element?.setAttribute(key, value);
    });
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
};

const upsertLink = (selector: string, rel: string, href: string) => {
  let element = document.head.querySelector<HTMLLinkElement>(selector);

  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", rel);
    document.head.appendChild(element);
  }

  element.setAttribute("href", href);
};

export const PageSeo = ({
  title,
  description,
  path = "/",
  keywords,
  image = DEFAULT_IMAGE,
  structuredData,
}: PageSeoProps) => {
  useEffect(() => {
    const origin = getOrigin();
    const url = new URL(path, origin).toString();
    const imageUrl = new URL(image, origin).toString();
    const previousTitle = document.title;

    document.title = title;

    upsertMeta('meta[name="description"]', { name: "description" }, description);
    upsertMeta('meta[name="keywords"]', { name: "keywords" }, (keywords ?? []).join(", "));
    upsertMeta('meta[property="og:title"]', { property: "og:title" }, title);
    upsertMeta('meta[property="og:description"]', { property: "og:description" }, description);
    upsertMeta('meta[property="og:type"]', { property: "og:type" }, "website");
    upsertMeta('meta[property="og:url"]', { property: "og:url" }, url);
    upsertMeta('meta[property="og:image"]', { property: "og:image" }, imageUrl);
    upsertMeta('meta[property="og:site_name"]', { property: "og:site_name" }, DEFAULT_SITE_NAME);
    upsertMeta('meta[name="twitter:card"]', { name: "twitter:card" }, "summary_large_image");
    upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, title);
    upsertMeta('meta[name="twitter:description"]', { name: "twitter:description" }, description);
    upsertMeta('meta[name="twitter:image"]', { name: "twitter:image" }, imageUrl);
    upsertLink('link[rel="canonical"]', "canonical", url);

    const scriptId = "page-seo-structured-data";
    const previousScript = document.getElementById(scriptId);

    if (previousScript) {
      previousScript.remove();
    }

    if (structuredData) {
      const script = document.createElement("script");
      script.id = scriptId;
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }

    return () => {
      document.title = previousTitle;
    };
  }, [description, image, keywords, path, structuredData, title]);

  return null;
};
