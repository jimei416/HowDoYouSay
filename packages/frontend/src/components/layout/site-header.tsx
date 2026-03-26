import { Languages, Sparkles } from "lucide-react";
import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "首页" },
  { to: "/terms", label: "词条页" },
];

export function SiteHeader() {
  return (
    <header className="rounded-3xl border border-white/60 bg-white/70 px-4 py-3 shadow-soft backdrop-blur sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <NavLink to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-amber-500/20">
            <Languages className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-muted-foreground">
              HowDoYouSay
            </p>
            <p className="text-lg font-semibold">技术词发音查询</p>
          </div>
        </NavLink>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <nav className="flex items-center gap-2 rounded-full border border-border/70 bg-background/80 p-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors",
                    isActive && "bg-primary text-primary-foreground",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <Button className="rounded-full">
            <Sparkles className="mr-2 h-4 w-4" />
            开始搭页面
          </Button>
        </div>
      </div>
    </header>
  );
}
