import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SearchFormProps = {
  value: string;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  buttonLabel?: string;
  busy?: boolean;
  className?: string;
};

export const SearchForm = ({
  value,
  onValueChange,
  onSubmit,
  placeholder = "例如：TypeScript / Kubernetes / Redis",
  buttonLabel = "搜索词条",
  busy = false,
  className,
}: SearchFormProps) => {
  return (
    <form
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <Input
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          placeholder={placeholder}
        />
        <Button size="lg" className="rounded-2xl" disabled={busy}>
          <Search className="mr-2 h-4 w-4" />
          {busy ? "搜索中..." : buttonLabel}
        </Button>
      </div>
    </form>
  );
};
