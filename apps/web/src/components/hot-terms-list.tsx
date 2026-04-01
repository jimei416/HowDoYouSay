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
  title = "热门词条",
  description = "根据近期搜索、点击和播放行为聚合得出。",
}: HotTermsListProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {loading ? (
          <div className="rounded-2xl bg-secondary p-4 text-sm text-muted-foreground">
            正在加载热门词...
          </div>
        ) : null}

        {!loading && error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {!loading && !error && items.length === 0 ? (
          <div className="rounded-2xl bg-secondary p-4 text-sm text-muted-foreground">
            暂时还没有热门词数据。
          </div>
        ) : null}

        {!loading && !error
          ? items.map((item, index) => (
              <button
                key={item.term}
                type="button"
                onClick={() => onPick(item.term)}
                className="flex w-full items-center justify-between rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-left transition-colors hover:bg-accent"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">
                    #{index + 1}
                  </p>
                  <p className="mt-1 font-semibold">{item.term}</p>
                </div>
                <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                  {item.score.toFixed(2)}
                </span>
              </button>
            ))
          : null}

        <Button variant="outline" className="w-full rounded-2xl" onClick={() => onPick("")}>
          查看全部词条
        </Button>
      </CardContent>
    </Card>
  );
};
