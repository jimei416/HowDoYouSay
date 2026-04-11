import { Flame, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { HotTermScore } from "@/lib/types";

type HotTermsListProps = {
  items: HotTermScore[];
  loading?: boolean;
  error?: string | null;
  onPick: (term: string) => void;
  title?: string;
  description?: string;
};

export const HotTermsList = ({
  items,
  loading = false,
  error = null,
  onPick,
  title = "实时热榜",
  description = "基于近期搜索、点击与播放热度生成。",
}: HotTermsListProps) => {
  return (
    <aside>
      <Card className="border-white/80 bg-white/80 panel-glow">
        <CardHeader className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2 text-lg text-slate-900">
              <Flame className="h-5 w-5 text-emerald-600" />
              {title}
            </CardTitle>
            <span className="mono rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] uppercase tracking-[0.24em] text-emerald-700">
              live
            </span>
          </div>
          <CardDescription className="leading-6 text-slate-600">{description}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {loading ? (
            <div className="rounded-[1.25rem] border border-emerald-100 bg-emerald-50/70 p-4 text-sm text-slate-600">
              正在同步热门词条...
            </div>
          ) : null}

          {!loading && error ? (
            <div className="rounded-[1.25rem] border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
              {error}
            </div>
          ) : null}

          {!loading && !error && items.length === 0 ? (
            <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              暂时还没有热门词数据。
            </div>
          ) : null}

          {!loading && !error
            ? items.map((item, index) => (
                <button
                  key={item.term}
                  type="button"
                  onClick={() => onPick(item.term)}
                  className="group grid w-full grid-cols-[2.75rem_1fr_auto] items-center gap-3 rounded-[1.35rem] border border-emerald-100 bg-white px-4 py-3 text-left transition-all hover:border-emerald-300 hover:bg-emerald-50/70"
                >
                  <span className="mono text-sm font-medium text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="block font-medium text-slate-900">{item.term}</span>
                    <span className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <TrendingUp className="h-3.5 w-3.5" />
                      搜索热度正在提升
                    </span>
                  </span>
                  <span className="mono rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    {item.score.toFixed(2)}
                  </span>
                </button>
              ))
            : null}

          <Button
            variant="outline"
            className="w-full rounded-[1.25rem] border-emerald-100 bg-white text-slate-800 hover:bg-emerald-50"
            onClick={() => onPick("")}
          >
            查看全部词条
          </Button>
        </CardContent>
      </Card>
    </aside>
  );
};
