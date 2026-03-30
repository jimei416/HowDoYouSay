import { SearchCode } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { HotTermsList } from "@/components/hot-terms-list";
import { PronunciationResultCard } from "@/components/pronunciation-result-card";
import { SearchForm } from "@/components/search-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getHotTerms, getPronunciations, recordHotTermEvent } from "@/lib/api";
import type { HotTermScore, PronunciationEntry } from "@/lib/types";

export function TermsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [queryInput, setQueryInput] = useState(initialQuery);
  const [items, setItems] = useState<PronunciationEntry[]>([]);
  const [hotTerms, setHotTerms] = useState<HotTermScore[]>([]);
  const [loadingResults, setLoadingResults] = useState(true);
  const [loadingHotTerms, setLoadingHotTerms] = useState(true);
  const [resultsError, setResultsError] = useState<string | null>(null);
  const [hotTermsError, setHotTermsError] = useState<string | null>(null);
  const [expandedTerm, setExpandedTerm] = useState<string | null>(null);
  const searchRecordedRef = useRef<string | null>(null);

  const activeQuery = useMemo(() => searchParams.get("q") ?? "", [searchParams]);

  useEffect(() => {
    setQueryInput(activeQuery);
  }, [activeQuery]);

  useEffect(() => {
    let active = true;

    setLoadingResults(true);
    setResultsError(null);

    void (async () => {
      try {
        const response = await getPronunciations(activeQuery);
        if (!active) {
          return;
        }

        setItems(response.data);
        setExpandedTerm(response.data[0]?.term ?? null);

        if (activeQuery.trim() && searchRecordedRef.current !== activeQuery.trim()) {
          searchRecordedRef.current = activeQuery.trim();
          void recordHotTermEvent(activeQuery.trim(), "search").catch(() => undefined);
        }
      } catch (error) {
        if (!active) {
          return;
        }

        setResultsError(error instanceof Error ? error.message : "加载词条失败");
        setItems([]);
        setExpandedTerm(null);
      } finally {
        if (active) {
          setLoadingResults(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [activeQuery]);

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

        setHotTermsError(error instanceof Error ? error.message : "加载热门词失败");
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

  function runSearch(nextQuery: string) {
    const normalized = nextQuery.trim();

    if (!normalized) {
      setSearchParams({});
      return;
    }

    setSearchParams({ q: normalized });
  }

  function handleToggleDetails(term: string) {
    setExpandedTerm((current) => (current === term ? null : term));
    void recordHotTermEvent(term, "click").catch(() => undefined);
  }

  function handlePlay(entry: PronunciationEntry) {
    void recordHotTermEvent(entry.term, "play").catch(() => undefined);

    if (entry.audioUrl) {
      window.open(entry.audioUrl, "_blank", "noopener,noreferrer");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(entry.term);
    utterance.lang = "en-US";
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <CardTitle className="text-3xl">词条查询</CardTitle>
            <CardDescription>
              输入技术词、IPA 或中文近似读音，前端会直接请求后端接口返回匹配结果。
            </CardDescription>
          </div>
          <div className="w-full max-w-xl">
            <SearchForm
              value={queryInput}
              onValueChange={setQueryInput}
              onSubmit={() => runSearch(queryInput)}
              buttonLabel="立即查询"
              busy={loadingResults}
            />
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[1fr_18rem]">
        <div className="grid gap-4">
          <Card>
            <CardContent className="flex flex-wrap items-center justify-between gap-3 p-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <SearchCode className="h-4 w-4 text-primary" />
                {activeQuery.trim() ? (
                  <span>
                    当前查询：<span className="font-semibold text-foreground">{activeQuery}</span>
                  </span>
                ) : (
                  <span>当前展示全部词条</span>
                )}
              </div>
              <span>结果数：{loadingResults ? "..." : items.length}</span>
            </CardContent>
          </Card>

          {loadingResults ? (
            <Card>
              <CardContent className="p-6 text-sm text-muted-foreground">正在加载词条...</CardContent>
            </Card>
          ) : null}

          {!loadingResults && resultsError ? (
            <Card>
              <CardContent className="p-6">
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {resultsError}
                </div>
              </CardContent>
            </Card>
          ) : null}

          {!loadingResults && !resultsError && items.length === 0 ? (
            <Card>
              <CardContent className="space-y-3 p-6">
                <p className="text-lg font-semibold">没有找到匹配词条</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  可以换一个关键词，或者直接从右侧热门词里挑一个继续查。
                </p>
                <Button variant="outline" className="rounded-2xl" onClick={() => runSearch("")}>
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

        <div className="grid gap-4">
          <HotTermsList
            items={hotTerms}
            loading={loadingHotTerms}
            error={hotTermsError}
            onPick={(term) => {
              setQueryInput(term);
              runSearch(term);
            }}
          />

          <Card>
            <CardHeader>
              <CardTitle>查询建议</CardTitle>
              <CardDescription>让用户更快找到发音的一些小提示。</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <div className="rounded-2xl bg-secondary p-4">支持按词条、IPA、中文近似读音和备注内容搜索。</div>
              <div className="rounded-2xl bg-secondary p-4">点击“查看拆解”可以快速展开分段发音提示。</div>
              <div className="rounded-2xl bg-secondary p-4">点击“朗读词条”会优先打开音频链接，否则使用浏览器语音朗读。</div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
