import { ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HotTermsList } from "@/components/hot-terms-list";
import { PageSeo } from "@/components/seo/page-seo";
import { SearchForm } from "@/components/search-form";
import { getHotTerms } from "@/lib/api";
import { getMeaninglessQueryReason } from "@/lib/query-guard";
import { buildHomeStructuredData } from "@/lib/seo";
import type { HotTermScore } from "@/lib/types";

const sampleTerms = ["TypeScript", "Kubernetes", "Redis", "PostgreSQL"];

export const HomePage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [hotTerms, setHotTerms] = useState<HotTermScore[]>([]);
  const [loadingHotTerms, setLoadingHotTerms] = useState(true);
  const [hotTermsError, setHotTermsError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const response = await getHotTerms(8);
        if (!active) {
          return;
        }

        setHotTerms(response.data);
        setHotTermsError(null);
      } catch (error) {
        if (!active) {
          return;
        }

        setHotTermsError(error instanceof Error ? error.message : "加载热榜失败");
      } finally {
        if (active) {
          setLoadingHotTerms(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const submitSearch = (nextQuery = query) => {
    const normalized = nextQuery.trim();
    const meaninglessQueryReason = normalized ? getMeaninglessQueryReason(normalized) : null;

    if (meaninglessQueryReason) {
      setSearchError(meaninglessQueryReason);
      return;
    }

    setSearchError(null);
    navigate(`/terms${normalized ? `?q=${encodeURIComponent(normalized)}` : ""}`);
  };

  return (
    <>
      <PageSeo
        title="HowDoYouSay | 技术词发音查询与 IPA 检索"
        description="HowDoYouSay 为技术术语提供 IPA、中文近似读音、发音拆解、热门词与 AI 自动补全，帮助开发者更快读准专业词汇。"
        path="/"
        keywords={[
          "技术词发音",
          "IPA 查询",
          "技术术语读音",
          "英文术语发音",
          "HowDoYouSay",
        ]}
        structuredData={buildHomeStructuredData()}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-6">
          <section className="overflow-hidden rounded-[2rem] border border-white/80 bg-white/78 panel-glow">
            <div className="px-6 py-8 sm:px-8 sm:py-10">
              <div className="max-w-4xl space-y-7">
                <div className="space-y-4">
                  <p className="mono text-xs uppercase tracking-[0.34em] text-emerald-700/80">
                    engineer-first pronunciation index
                  </p>
                  <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl xl:text-6xl">
                    遇到不会读的技术词时，
                    <span className="block text-emerald-700">来这里直接查发音</span>
                  </h1>
                  <p className="max-w-3xl text-base leading-8 text-slate-600 sm:text-lg">
                    输入技术名词，直接查看 IPA、中文近似读音、拆解节奏与热门趋势。没有收录的词条也能通过
                    AI 流式补全快速获得可读结果。
                  </p>
                </div>

                <SearchForm
                  value={query}
                  onValueChange={(nextValue) => {
                    setQuery(nextValue);
                    if (searchError) {
                      setSearchError(null);
                    }
                  }}
                  onSubmit={() => submitSearch()}
                  error={searchError}
                  buttonLabel="开始查询"
                  placeholder="例如：TypeScript / Kubernetes / Redis"
                />

                <div className="flex flex-wrap gap-2">
                  {sampleTerms.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => submitSearch(term)}
                      className="mono rounded-full border border-emerald-100 bg-white px-3 py-2 text-xs text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      {term}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-emerald-100 pt-2 text-sm text-slate-600">
                  <span>直接查词，不绕路。</span>
                  <span>保留 IPA、中文近似读音和拆解。</span>
                  <span>未收录时支持 AI 自动补全。</span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm">
                  <a
                    href="/terms"
                    className="inline-flex items-center gap-2 font-medium text-emerald-700 transition-colors hover:text-emerald-800"
                  >
                    浏览全部词条
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                  <span className="mono text-xs uppercase tracking-[0.22em] text-slate-400">
                    minimal / searchable / fast
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>

        <HotTermsList
          items={hotTerms}
          loading={loadingHotTerms}
          error={hotTermsError}
          onPick={(term) => {
            setQuery(term);
            submitSearch(term);
          }}
          title="今日热榜"
          description="从近期用户行为中聚合出的高频技术词。"
        />
      </div>
    </>
  );
};
