import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { HotTermsList } from "@/components/hot-terms-list";
import { SearchForm } from "@/components/search-form";
import { Card, CardContent } from "@/components/ui/card";
import { getHotTerms } from "@/lib/api";
import type { HotTermScore } from "@/lib/types";

export const HomePage = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [hotTerms, setHotTerms] = useState<HotTermScore[]>([]);
  const [loadingHotTerms, setLoadingHotTerms] = useState(true);
  const [hotTermsError, setHotTermsError] = useState<string | null>(null);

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
    navigate(`/terms${normalized ? `?q=${encodeURIComponent(normalized)}` : ""}`);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_20rem]">
      <div className="grid gap-6">
        <section className="rounded-[2rem] border border-slate-200 bg-white px-6 py-8 shadow-none sm:px-8 sm:py-10">
          <div className="max-w-3xl space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-slate-400">
                HowDoYouSay
              </p>
              <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                技术词发音查询，
                <br />
                只保留最重要的信息。
              </h1>
              <p className="max-w-2xl text-base leading-7 text-slate-600">
                输入词条后直接查看 IPA、中文近似读音、发音拆解与热度趋势。未命中的词条会自动触发 AI 补全。
              </p>
            </div>

            <SearchForm
              value={query}
              onValueChange={setQuery}
              onSubmit={() => submitSearch()}
              buttonLabel="开始查询"
              placeholder="例如：TypeScript / Kubernetes / Redis"
            />
          </div>
        </section>

        <Card className="border-slate-200/80 bg-[#f4f1ea] shadow-none">
          <CardContent className="grid gap-5 p-6 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">搜索</p>
              <p className="text-lg font-semibold text-slate-900">直接查词</p>
              <p className="text-sm leading-6 text-slate-600">
                词条页支持精确查询，也可以查看全部收录结果。
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">详情</p>
              <p className="text-lg font-semibold text-slate-900">重点信息优先</p>
              <p className="text-sm leading-6 text-slate-600">
                保留 IPA、中文近似读音、拆解和备注，不再堆叠说明模块。
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">热榜</p>
              <p className="text-lg font-semibold text-slate-900">高频词更快进入</p>
              <p className="text-sm leading-6 text-slate-600">
                首页即可看到近期更常被搜索和播放的词条。
              </p>
            </div>
          </CardContent>
        </Card>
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
        description="从近期用户行为中聚合出的高频词。"
      />
    </div>
  );
};
