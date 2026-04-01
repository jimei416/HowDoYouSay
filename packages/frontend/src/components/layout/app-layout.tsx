import { Outlet } from "react-router-dom";
import { SiteHeader } from "@/components/layout/site-header";

export const AppLayout = () => {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-hero-glow" />
      <div className="pointer-events-none absolute inset-y-0 right-[-10rem] w-[22rem] rounded-full bg-amber-200/30 blur-3xl" />
      <div className="pointer-events-none absolute left-[-8rem] top-40 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-10 pt-4 sm:px-6 lg:px-8">
        <SiteHeader />
        <main className="flex-1 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
