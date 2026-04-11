import { Outlet } from "react-router-dom";
import { SiteHeader } from "@/components/layout/site-header";

export const AppLayout = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        跳转到主要内容
      </a>

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="tech-grid absolute inset-0 opacity-20" />
        <div className="absolute left-1/2 top-[-18rem] h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-emerald-300/25 blur-3xl" />
        <div className="absolute bottom-[-12rem] left-[-10rem] h-[28rem] w-[28rem] rounded-full bg-sky-200/30 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <SiteHeader />
        <main id="main-content" className="flex-1 py-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
