import { Languages } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "首页" },
  { to: "/terms", label: "词条页" },
];

export const SiteHeader = () => {
  return (
    <header className="border-b border-slate-200/80 pb-5 pt-2">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <NavLink to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
            <Languages className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-slate-400">
              HowDoYouSay
            </p>
            <p className="text-lg font-semibold text-slate-900">技术词发音查询</p>
          </div>
        </NavLink>

        <nav className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  "rounded-full px-4 py-2 text-sm font-medium text-slate-500 transition-colors",
                  isActive && "bg-slate-900 text-white",
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
};
