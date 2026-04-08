import { Flame } from "lucide-react";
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
  title = "热榜",
  description = "基于近期搜索、点击与播放热度。",
}: HotTermsListProps) => {
  return (
    <Card className="border-slate-200/80 bg-white/95 shadow-none">
      <CardHeader className="space-y-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Flame className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
            正在加载热门词...
          </div>
        ) : null}

        {!loading && error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {!loading && !error && items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
            暂时还没有热门词数据。
          </div>
        ) : null}

        {!loading && !error
          ? items.map((item, index) => (
              <button
                key={item.term}
                type="button"
                onClick={() => onPick(item.term)}
                className="grid w-full grid-cols-[2.5rem_1fr_auto] items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <span className="text-sm font-medium text-slate-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-slate-800">{item.term}</span>
                <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700">
                  {item.score.toFixed(2)}
                </span>
              </button>
            ))
          : null}

        <Button
          variant="outline"
          className="w-full rounded-2xl border-slate-200 bg-white"
          onClick={() => onPick("")}
        >
          查看全部词条
        </Button>
      </CardContent>
    </Card>
  );
};
