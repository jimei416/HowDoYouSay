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
    <Card className="border-slate-200/80 bg-white/95 shadow-none">
      <CardContent className="grid gap-6 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                {entry.term}
              </h2>
              <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
                {entry.ipa}
              </span>
              {entry.aliases?.length ? (
                <span className="rounded-full border border-stone-200 bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">
                  别名 {entry.aliases.length}
                </span>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
              <div className="text-xs uppercase tracking-[0.24em] text-slate-400">
                中文近似读音
              </div>
              <p className="text-base text-slate-700">{entry.zhApprox}</p>
            </div>

            {entry.notes ? (
              <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
                <div className="text-xs uppercase tracking-[0.24em] text-slate-400">
                  使用备注
                </div>
                <p className="text-sm leading-7 text-slate-600">{entry.notes}</p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="outline"
              className="rounded-2xl border-slate-200 bg-white"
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
          <div className="grid gap-4 rounded-3xl border border-slate-200 bg-slate-50/80 p-5 md:grid-cols-[1.3fr_0.7fr]">
            <div>
              <p className="text-sm font-semibold text-slate-900">发音拆解</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {entry.breakdown.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Volume2 className="h-4 w-4 text-primary" />
                使用建议
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                可以先按中文近似读音建立印象，再结合 IPA 和拆解逐段跟读。
              </p>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
};
