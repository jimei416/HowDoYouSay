import { CornerDownLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TERM_QUERY_MAX_LENGTH } from "@/lib/constants";
import { cn } from "@/lib/utils";

type SearchFormProps = {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
  error?: string | null;
  placeholder?: string;
  buttonLabel?: string;
  busy?: boolean;
  className?: string;
};

export const SearchForm = ({
  value,
  onValueChange,
  onSubmit,
  error = null,
  placeholder = "例如：TypeScript / Kubernetes / Redis",
  buttonLabel = "搜索词条",
  busy = false,
  className,
}: SearchFormProps) => {
  return (
    <form
      className={cn("grid gap-3", className)}
      role="search"
      aria-label="技术词发音搜索"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <label className="relative block">
          <span className="sr-only">输入技术词条</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={value}
            onChange={(event) => onValueChange(event.target.value)}
            placeholder={placeholder}
            autoComplete="off"
            maxLength={TERM_QUERY_MAX_LENGTH}
            className="h-14 rounded-[1.25rem] border-emerald-100 bg-white/90 pl-11 pr-4 text-base text-slate-900 placeholder:text-slate-400"
          />
        </label>

        <Button
          size="lg"
          className="h-14 rounded-[1.25rem] bg-emerald-500 px-6 text-white hover:bg-emerald-600"
          disabled={busy}
        >
          <Search className="mr-2 h-4 w-4" />
          {busy ? "处理中..." : buttonLabel}
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <p className={error ? "text-red-600" : undefined}>
          {error ?? `支持英文术语、产品名与常见缩写，最多 ${TERM_QUERY_MAX_LENGTH} 个字符。`}
        </p>
        <p className="mono inline-flex items-center gap-2 uppercase tracking-[0.2em]">
          <CornerDownLeft className="h-3.5 w-3.5" />
          Press Enter
        </p>
      </div>
    </form>
  );
};
