import { Headphones, Sparkles, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PronunciationEntry } from "@/lib/types";

type PronunciationResultCardProps = {
  entry: PronunciationEntry;
  expanded: boolean;
  onToggleDetails: (term: string) => void;
  onPlay: (entry: PronunciationEntry) => void;
};

export const PronunciationResultCard = ({
  entry,
  expanded,
  onToggleDetails,
  onPlay,
}: PronunciationResultCardProps) => {
  return (
    <Card>
      <CardContent className="grid gap-5 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold">{entry.term}</h2>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                {entry.ipa}
              </span>
              {entry.aliases?.length ? (
                <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                  别名 {entry.aliases.length}
                </span>
              ) : null}
            </div>

            <p className="text-sm text-muted-foreground">中文近似读音：{entry.zhApprox}</p>

            {entry.notes ? (
              <p className="text-sm leading-6 text-muted-foreground">{entry.notes}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              className="rounded-2xl"
              onClick={() => onToggleDetails(entry.term)}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              {expanded ? "收起拆解" : "查看拆解"}
            </Button>
            <Button type="button" className="rounded-2xl" onClick={() => onPlay(entry)}>
              <Headphones className="mr-2 h-4 w-4" />
              {entry.audioUrl ? "播放发音" : "朗读词条"}
            </Button>
          </div>
        </div>

        {expanded ? (
          <div className="grid gap-4 rounded-3xl border border-border/70 bg-secondary/70 p-4 md:grid-cols-[1.3fr_0.7fr]">
            <div>
              <p className="text-sm font-semibold">发音拆解</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {entry.breakdown.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-border bg-background px-3 py-2 text-sm"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-background p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Volume2 className="h-4 w-4 text-primary" />
                使用建议
              </p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                可以先按中文近似读音建立印象，再结合 IPA 和拆解逐段跟读。
              </p>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
};
