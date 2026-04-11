import { ChevronRight } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "首页" },
  { to: "/terms", label: "词库" },
];

export const SiteHeader = () => {
  return (
    <header className="sticky top-0 z-40 rounded-[2rem] border border-white/80 bg-white/80 px-4 py-4 backdrop-blur-xl panel-glow sm:px-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <NavLink to="/" className="group flex items-start gap-4">
          <BrandMark className="h-12 w-12 shrink-0" />
          <div className="space-y-1">
            <p className="mono text-[11px] uppercase tracking-[0.34em] text-emerald-700/80">
              HowDoYouSay
            </p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-semibold text-slate-900">技术词发音查询</p>
              <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5" />
            </div>
            <p className="text-sm text-slate-600">
              面向工程师的术语发音工具，聚焦查询效率与可读性。
            </p>
          </div>
        </NavLink>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="mono text-xs uppercase tracking-[0.3em] text-slate-500">
            ipa / ai assist / trending
          </div>

          <nav
            aria-label="主导航"
            className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50/70 p-1"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-4 py-2 text-sm font-medium text-slate-600 transition-all hover:text-slate-900",
                    isActive && "bg-emerald-500 text-white hover:text-white",
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
};
