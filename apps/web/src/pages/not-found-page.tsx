import { Link } from "react-router-dom";
import { PageSeo } from "@/components/seo/page-seo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const NotFoundPage = () => {
  return (
    <>
      <PageSeo
        title="页面未找到 | HowDoYouSay"
        description="你访问的页面不存在，返回 HowDoYouSay 首页继续查询技术词发音。"
        path="/404"
      />

      <Card className="mx-auto max-w-2xl border-white/80 bg-white/80 panel-glow">
        <CardHeader className="space-y-3">
          <p className="mono text-xs uppercase tracking-[0.3em] text-slate-500">404 / not found</p>
          <CardTitle className="text-4xl text-slate-900">页面不存在</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-slate-600">这个地址还没有实现，或者链接已经失效。</p>
          <Button asChild className="bg-emerald-500 text-white hover:bg-emerald-600">
            <Link to="/">返回首页</Link>
          </Button>
        </CardContent>
      </Card>
    </>
  );
};
