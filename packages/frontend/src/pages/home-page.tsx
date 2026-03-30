import { ArrowRight, Clock3, Volume2, Waves } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { HotTermsList } from "@/components/hot-terms-list";
import { SearchForm } from "@/components/search-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getHotTerms, recordHotTermEvent } from "@/lib/api";
import type { HotTermScore } from "@/lib/types";

const features = [
  {
    title: "查询流程已打通",
    description: "首页搜索可以直接跳到词条页，后面继续补详情和收藏都比较顺。",
    icon: Waves,
  },
  {
    title: "热门词实时接入",
    description: "会读取后端热词接口，把近期被搜得更多的词条展示出来。",
    icon: Clock3,
  },
  {
    title: "发音体验可扩展",
    description: "支持 IPA、中文近似读音和拆解信息，后续接音频资源也很自然。",
    icon: Volume2,
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [hotTerms, setHotTerms] = useState<HotTermScore[]>([]);
  const [loadingHotTerms, setLoadingHotTerms] = useState(true);
  const [hotTermsError, setHotTermsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const response = await getHotTerms(6);
        if (!active) {
          return;
        }

        setHotTerms(response.data);
        setHotTermsError(null);

        response.data.forEach((item) => {
          void recordHotTermEvent(item.term, "expose").catch(() => undefined);
        });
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

  function submitSearch(nextQuery = query) {
    const normalized = nextQuery.trim();
    navigate(`/terms${normalized ? `?q=${encodeURIComponent(normalized)}` : ""}`);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Card className="overflow-hidden">
        <CardHeader className="space-y-4 pb-8">
          <div className="inline-flex w-fit items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-amber-700">
            Pronunciation Search
          </div>
          <CardTitle className="max-w-2xl text-4xl leading-tight sm:text-5xl">
            把技术词发音查询从 demo 补成真正可用的前端入口。
          </CardTitle>
          <CardDescription className="max-w-xl text-base leading-7">
            现在可以从首页直接搜索词条，跳转到结果页查看 IPA、中文近似读音、发音拆解和热词推荐。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <SearchForm value={query} onValueChange={setQuery} onSubmit={() => submitSearch()} />

          <div className="grid gap-4 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-border/70 bg-background/70 p-4"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="font-semibold">{feature.title}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        <HotTermsList
          items={hotTerms}
          loading={loadingHotTerms}
          error={hotTermsError}
          onPick={(term) => {
            setQuery(term);
            submitSearch(term);
          }}
          title="最近热搜"
          description="把近期更常被关注的技术词先展示出来。"
        />

        <Card className="bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle>直接进入词条页</CardTitle>
            <CardDescription className="text-primary-foreground/80">
              如果你想先看完整列表，可以先进入结果页再慢慢筛。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              to="/terms"
              className="inline-flex h-11 items-center justify-center rounded-2xl bg-secondary px-8 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/90"
            >
              打开词条页
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
