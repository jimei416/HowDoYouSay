import type { PronunciationEntry } from "@/lib/types";

const buildWebsiteJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "HowDoYouSay",
  url: "https://howdoyousay.com",
  description: "面向技术名词的发音查询平台，提供 IPA、中文近似读音、发音拆解与热门词条。",
  inLanguage: "zh-CN",
  potentialAction: {
    "@type": "SearchAction",
    target: "https://howdoyousay.com/terms?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
});

const buildFaqJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "HowDoYouSay 提供什么信息？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "平台聚合技术术语的 IPA、中文近似读音、发音拆解、使用备注与热门趋势。",
      },
    },
    {
      "@type": "Question",
      name: "未收录词条会怎样处理？",
      acceptedAnswer: {
        "@type": "Answer",
        text: "查询未命中时系统会触发 AI 生成流程，并在结果可用后写入词库。",
      },
    },
  ],
});

export const buildHomeStructuredData = () => [buildWebsiteJsonLd(), buildFaqJsonLd()];

export const buildTermsStructuredData = (query: string, items: PronunciationEntry[]) => {
  const normalizedQuery = query.trim();

  if (!normalizedQuery || items.length === 0) {
    return [buildWebsiteJsonLd()];
  }

  return [
    buildWebsiteJsonLd(),
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${normalizedQuery} 发音查询结果`,
      itemListElement: items.map((item, index) => ({
        "@type": "DefinedTerm",
        position: index + 1,
        name: item.term,
        description:
          item.meaning ||
          item.notes ||
          `${item.term} 的 IPA 为 ${item.ipa}，中文近似读音为 ${item.zhApprox}。`,
        termCode: item.ipa,
        inDefinedTermSet: "https://howdoyousay.com/terms",
      })),
    },
  ];
};
