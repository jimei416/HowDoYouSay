import { SearchCode, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { HotTermsList } from "@/components/hot-terms-list";
import { PronunciationResultCard } from "@/components/pronunciation-result-card";
import { PageSeo } from "@/components/seo/page-seo";
import { SearchForm } from "@/components/search-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  getHotTerms,
  getPronunciationByTerm,
  getPronunciations,
  recordHotTermEvent,
  streamPronunciationGeneration,
} from "@/lib/api";
import { getMeaninglessQueryReason } from "@/lib/query-guard";
import { buildTermsStructuredData } from "@/lib/seo";
import type { HotTermScore, PronunciationEntry, PronunciationStreamStatus } from "@/lib/types";

const generationStatusText: Record<PronunciationStreamStatus, string> = {
  generating: "AI 正在生成发音信息",
  saving: "结果已生成，正在写入词库",
};

export const TermsPage = () => {
  const navigate = useNavigate();
  const { term: routeTerm } = useParams();
  const [searchParams] = useSearchParams();
  const legacyQuery = searchParams.get("q") ?? "";
  const [queryInput, setQueryInput] = useState(routeTerm ?? legacyQuery);
  const [items, setItems] = useState<PronunciationEntry[]>([]);
  const [hotTerms, setHotTerms] = useState<HotTermScore[]>([]);
  const [loadingResults, setLoadingResults] = useState(true);
  const [loadingHotTerms, setLoadingHotTerms] = useState(true);
  const [resultsError, setResultsError] = useState<string | null>(null);
  const [hotTermsError, setHotTermsError] = useState<string | null>(null);
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStatus, setGenerationStatus] =
    useState<PronunciationStreamStatus>("generating");
  const [generationPreview, setGenerationPreview] = useState("");
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  const activeQuery = useMemo(() => routeTerm ?? legacyQuery, [legacyQuery, routeTerm]);
  const normalizedQuery = activeQuery.trim();
  const canonicalPath = normalizedQuery ? `/terms/${encodeURIComponent(normalizedQuery)}` : "/terms";

  useEffect(() => {
    setQueryInput(activeQuery);
    setSearchError(null);
  }, [activeQuery]);

  useEffect(() => {
    let active = true;

    setLoadingResults(true);
    setResultsError(null);
    setGenerationError(null);
    setGenerationPreview("");
    setGenerationStatus("generating");
    setIsGenerating(false);

    void (async () => {
      try {
        if (routeTerm) {
          const response = await getPronunciationByTerm(routeTerm);
          if (!active) {
            return;
          }

          if (response.data) {
            setItems([response.data]);
            setExpandedTerm(response.data.term);
            setLoadingResults(false);
            return;
          }
        }

        const response = await getPronunciations(activeQuery);
        if (!active) {
          return;
        }

        if (response.data.length > 0 || !normalizedQuery) {
          setItems(response.data);
          setExpandedTerm(response.data[0]?.term ?? null);
        } else {
          setItems([]);
          setExpandedTerm(null);
          setIsGenerating(true);
          setLoadingResults(false);

          await streamPronunciationGeneration(activeQuery, {
            onEvent(event) {
              if (!active) {
                return;
              }

              switch (event.event) {
                case "status":
                  setGenerationStatus(event.data.step);
                  break;
                case "partial":
                  setGenerationPreview(event.data.text);
                  break;
                case "result":
                  setItems([event.data.entry]);
                  setExpandedTerm(event.data.entry.term);
                  setResultsError(null);
                  if (event.data.source === "db") {
                    setIsGenerating(false);
                  }
                  break;
                case "saved":
                  setIsGenerating(false);
                  navigate(`/terms/${encodeURIComponent(event.data.term)}`, { replace: true });
                  break;
                case "error":
                  setGenerationError(event.data.message);
                  setIsGenerating(false);
                  break;
              }
            },
          });
        }
      } catch (error) {
        if (!active) {
          return;
        }

        setResultsError(error instanceof Error ? error.message : "加载词条失败");
        setItems([]);
        setExpandedTerm(null);
        setIsGenerating(false);
      } finally {
        if (active) {
          setLoadingResults(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [activeQuery, navigate, normalizedQuery, routeTerm]);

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

  const runSearch = (nextQuery: string) => {
    const normalized = nextQuery.trim();
    const meaninglessQueryReason = normalized ? getMeaninglessQueryReason(normalized) : null;

    if (meaninglessQueryReason) {
      setSearchError(meaninglessQueryReason);
      return;
    }

    setSearchError(null);
    navigate(normalized ? `/terms/${encodeURIComponent(normalized)}` : "/terms");
  };

  const handleToggleDetails = (term: string) => {
    setExpandedTerm((current) => (current === term ? null : term));
    void recordHotTermEvent(term, "click").catch(() => undefined);
  };

  const handlePlay = (entry: PronunciationEntry) => {
    void recordHotTermEvent(entry.term, "play").catch(() => undefined);

    if (entry.audioUrl) {
      window.open(entry.audioUrl, "_blank", "noopener,noreferrer");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(entry.term);
    utterance.lang = "en-US";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const pageTitle = normalizedQuery
    ? `${normalizedQuery} 发音查询 | HowDoYouSay`
    : "技术词词库与发音结果 | HowDoYouSay";
  const pageDescription = normalizedQuery
    ? `查看 ${normalizedQuery} 的 IPA、中文近似读音、词义解释、发音拆解、播放方式与相关备注。`
    : "浏览 HowDoYouSay 当前收录的技术术语发音结果，支持热词探索与 AI 自动补全。";

  return (
    <>
      <PageSeo
        title={pageTitle}
        description={pageDescription}
        path={canonicalPath}
        keywords={[
          "技术词发音查询",
          "IPA 发音",
          normalizedQuery,
          "术语发音",
          "HowDoYouSay",
        ].filter(Boolean)}
        structuredData={buildTermsStructuredData(normalizedQuery, items)}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-6">
          <section className="rounded-[2rem] border border-white/80 bg-white/78 px-6 py-8 panel-glow sm:px-8">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-end">
              <div className="space-y-5">
                <div className="space-y-3">
                  <p className="mono text-xs uppercase tracking-[0.34em] text-emerald-700/80">
                    pronunciation index
                  </p>
                  <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                    {normalizedQuery ? (
                      <>
                        查询结果：
                        <span className="text-emerald-700">{normalizedQuery}</span>
                      </>
                    ) : (
                      "浏览当前词库与发音结果"
                    )}
                  </h1>
                  <p className="max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
                    查询结果会优先展示发音本身。未收录词条会自动触发 AI 生成，并在完成后同步写入词库。
                  </p>
                </div>

                <SearchForm
                  value={queryInput}
                  onValueChange={(nextValue) => {
                    setQueryInput(nextValue);
                    if (searchError) {
                      setSearchError(null);
                    }
                  }}
                  onSubmit={() => runSearch(queryInput)}
                  error={searchError}
                  buttonLabel="查询"
                  busy={loadingResults || isGenerating}
                />
              </div>

              <div className="grid gap-3">
                <div className="rounded-[1.35rem] border border-emerald-100 bg-white p-4">
                  <p className="mono text-xs uppercase tracking-[0.22em] text-slate-500">
                    result count
                  </p>
                  <p className="mt-3 text-2xl font-semibold text-slate-900">
                    {loadingResults ? "--" : items.length}
                  </p>
                </div>
                <div className="rounded-[1.35rem] border border-emerald-100 bg-white p-4">
                  <p className="mono text-xs uppercase tracking-[0.22em] text-slate-500">
                    current mode
                  </p>
                  <p className="mt-3 text-base font-semibold text-slate-900">
                    {isGenerating ? "AI 补全中" : normalizedQuery ? "定向查询" : "全部词条"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <Card className="border-white/80 bg-white/80 panel-glow">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <SearchCode className="h-4 w-4 text-emerald-600" />
                {normalizedQuery ? (
                  <span>
                    当前查询：<span className="font-medium text-slate-900">{normalizedQuery}</span>
                  </span>
                ) : (
                  <span>当前展示全部词条</span>
                )}
              </div>
              <span className="mono uppercase tracking-[0.18em]">
                {loadingResults ? "loading" : `${items.length} results`}
              </span>
            </CardContent>
          </Card>

          {loadingResults ? (
            <Card className="border-white/80 bg-white/80 panel-glow">
              <CardContent className="p-6 text-sm text-slate-600">正在加载词条...</CardContent>
            </Card>
          ) : null}

          {!loadingResults && resultsError ? (
            <Card className="border-red-500/30 bg-red-500/10 panel-glow">
              <CardContent className="p-6">
                <div className="rounded-[1.25rem] border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                  {resultsError}
                </div>
              </CardContent>
            </Card>
          ) : null}

          {isGenerating || generationError ? (
            <Card className="border-emerald-200 bg-emerald-50/80 panel-glow">
              <CardContent className="grid gap-4 p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-emerald-600">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900">
                      {generationError ? "AI 自动补全失败" : generationStatusText[generationStatus]}
                    </p>
                    <p className="text-sm text-slate-600">
                      {generationError
                        ? "词库里暂时没有这个词条，可以稍后重试。"
                        : "当前词条未收录，系统正在生成并准备写入词库。"}
                    </p>
                  </div>
                </div>

                {generationPreview ? (
                  <div className="rounded-[1.5rem] border border-white/80 bg-white/90 p-4">
                    <p className="mb-3 text-sm font-semibold text-slate-900">生成预览</p>
                    <pre className="mono max-h-72 overflow-auto whitespace-pre-wrap break-words text-xs leading-6 text-slate-600">
                      {generationPreview}
                    </pre>
                  </div>
                ) : null}

                {generationError ? (
                  <div className="rounded-[1.25rem] border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                    {generationError}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ) : null}

          {!loadingResults && !resultsError && !isGenerating && !generationError && items.length === 0 ? (
            <Card className="border-white/80 bg-white/80 panel-glow">
              <CardContent className="space-y-4 p-6">
                <p className="text-lg font-semibold text-slate-900">没有找到匹配词条</p>
                <p className="text-sm leading-7 text-slate-600">
                  可以换一个关键词，或者从右侧热榜继续进入。如果这是一个较新的技术词，也可以稍后回来查看补全结果。
                </p>
                <Button
                  variant="outline"
                  className="rounded-[1.2rem] border-emerald-100 bg-white text-slate-800 hover:bg-emerald-50"
                  onClick={() => runSearch("")}
                >
                  查看全部词条
                </Button>
              </CardContent>
            </Card>
          ) : null}

          {!loadingResults && !resultsError
            ? items.map((item) => (
                <PronunciationResultCard
                  key={item.term}
                  entry={item}
                  expanded={expandedTerm === item.term}
                  onToggleDetails={handleToggleDetails}
                  onPlay={handlePlay}
                />
              ))
            : null}
        </div>

        <HotTermsList
          items={hotTerms}
          loading={loadingHotTerms}
          error={hotTermsError}
          onPick={(term) => {
            setQueryInput(term);
            runSearch(term);
          }}
          title="热门技术词"
          description="最近被用户频繁搜索和播放的词条，适合继续探索。"
        />
      </div>
    </>
  );
};
