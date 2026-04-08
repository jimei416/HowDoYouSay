import { Outlet } from "react-router-dom";
import { SiteHeader } from "@/components/layout/site-header";

export const AppLayout = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-12 pt-4 sm:px-6 lg:px-8">
        <SiteHeader />
        <main className="flex-1 py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
