import { Headphones, Sparkles, Volume2, Waves } from "lucide-react";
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
    <article itemScope itemType="https://schema.org/DefinedTerm">
      <Card className="overflow-hidden border-white/80 bg-white/80 panel-glow">
        <CardContent className="grid gap-6 p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <h2
                  className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
                  itemProp="name"
                >
                  {entry.term}
                </h2>
                <span className="mono rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  IPA {entry.ipa}
                </span>
                {entry.aliases?.length ? (
                  <span className="mono rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
                    别名 {entry.aliases.length}
                  </span>
                ) : null}
              </div>

              <div className="grid gap-4 lg:grid-cols-[12rem_1fr]">
                <div className="mono text-xs uppercase tracking-[0.28em] text-slate-500">
                  zh approx
                </div>
                <p className="text-lg text-slate-900" itemProp="description">
                  {entry.zhApprox}
                </p>
              </div>

              {entry.meaning ? (
                <div className="grid gap-4 lg:grid-cols-[12rem_1fr]">
                  <div className="mono text-xs uppercase tracking-[0.28em] text-slate-500">
                    meaning
                  </div>
                  <p className="max-w-3xl text-sm leading-7 text-slate-700">{entry.meaning}</p>
                </div>
              ) : null}

              {entry.notes ? (
                <div className="grid gap-4 lg:grid-cols-[12rem_1fr]">
                  <div className="mono text-xs uppercase tracking-[0.28em] text-slate-500">
                    usage note
                  </div>
                  <p className="max-w-3xl text-sm leading-7 text-slate-600">{entry.notes}</p>
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                className="rounded-[1.15rem] border-emerald-100 bg-white text-slate-800 hover:bg-emerald-50"
                onClick={() => onToggleDetails(entry.term)}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {expanded ? "收起拆解" : "查看拆解"}
              </Button>
              <Button
                type="button"
                className="rounded-[1.15rem] bg-emerald-500 text-white hover:bg-emerald-600"
                onClick={() => onPlay(entry)}
              >
                <Headphones className="mr-2 h-4 w-4" />
                {entry.audioUrl ? "播放发音" : "朗读词条"}
              </Button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[1.35rem] border border-emerald-100 bg-white p-4">
              <p className="mono text-xs uppercase tracking-[0.22em] text-slate-500">ipa</p>
              <p className="mt-3 text-xl font-semibold text-slate-900">{entry.ipa}</p>
            </div>
            <div className="rounded-[1.35rem] border border-emerald-100 bg-white p-4">
              <p className="mono text-xs uppercase tracking-[0.22em] text-slate-500">syllables</p>
              <p className="mt-3 text-xl font-semibold text-slate-900">{entry.breakdown.length}</p>
            </div>
            <div className="rounded-[1.35rem] border border-emerald-100 bg-white p-4">
              <p className="mono text-xs uppercase tracking-[0.22em] text-slate-500">audio</p>
              <p className="mt-3 inline-flex items-center gap-2 text-base font-semibold text-slate-900">
                <Waves className="h-4 w-4 text-emerald-600" />
                {entry.audioUrl ? "可播放音频" : "浏览器朗读"}
              </p>
            </div>
          </div>

          {expanded ? (
            <div className="grid gap-4 rounded-[1.75rem] border border-emerald-100 bg-emerald-50/60 p-5 lg:grid-cols-[1.35fr_0.65fr]">
              <div>
                <p className="text-sm font-semibold text-slate-900">发音拆解</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {entry.breakdown.map((item) => (
                    <span
                      key={item}
                      className="mono rounded-full border border-emerald-200 bg-white px-3 py-2 text-sm text-emerald-700"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[1.35rem] border border-white/80 bg-white/90 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <Volume2 className="h-4 w-4 text-emerald-600" />
                  跟读建议
                </p>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  先记住中文近似读音，再结合 IPA 和拆解节奏逐段跟读，通常会更容易稳定下来。
                </p>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </article>
  );
};
